"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { seed } from "../data/sampleData";
import { navigate } from "../lib/navigation";
import {
  configured,
  getSupabase,
  createLoginClient,
  checked,
  errorMessage,
} from "../lib/supabase";
import {
  getProjects,
  getEnquiries,
  saveProject,
  deleteProject,
  saveAdminEnquiry,
  deleteEnquiry,
} from "../lib/database";

const signedOut = {
  user: null,
  admin: false,
  leads: [],
  adminLeads: [],
};

export function useWebsiteData() {
  // One atomic state: customer OR admin OR signed out, never both.
  const [identity, setIdentity] = useState(signedOut);
  const [authReady, setAuthReady] = useState(!configured);
  const [all, setAll] = useState(seed);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const requests = useRef({ identity: 0, projects: 0 });
  const activeId = useRef(null);

  const clearIdentity = useCallback(() => {
    ++requests.current.identity;
    activeId.current = null;
    setIdentity(signedOut);
  }, []);

  const refreshIdentity = useCallback(async () => {
    if (!configured) return;
    const request = ++requests.current.identity;
    const currentRequest = () => request === requests.current.identity;
    try {
      const client = getSupabase();
      const { session } = checked(await client.auth.getSession());
      const current = session?.user || null;
      if (!currentRequest()) return;
      if (!current) {
        clearIdentity();
        setAuthReady(true);
        return;
      }

      // Determine privilege from Supabase, not user-controlled metadata.
      const isAdmin = Boolean(checked(await client.rpc("is_admin")));
      if (!currentRequest()) return;

      const rows = await getEnquiries();
      if (!currentRequest()) return;
      activeId.current = current.id;
      setIdentity(
        isAdmin
          ? { user: null, admin: true, leads: [], adminLeads: rows }
          : { user: current, admin: false, leads: rows, adminLeads: [] },
      );
      setAuthReady(true);
    } catch (error) {
      if (currentRequest()) {
        clearIdentity();
        setNotice(errorMessage(error));
        setAuthReady(true);
      }
    }
  }, [clearIdentity]);

  const refreshProjects = useCallback(async () => {
    const request = ++requests.current.projects;
    try {
      const projects = await getProjects();
      if (request === requests.current.projects) setAll(projects);
    } catch (error) {
      if (request === requests.current.projects) setNotice(errorMessage(error));
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!configured) return;
    await Promise.all([refreshIdentity(), refreshProjects()]);
  }, [refreshIdentity, refreshProjects]);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    const timers = new Set();
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        event === "SIGNED_OUT" ||
        (event === "SIGNED_IN" && session?.user?.id !== activeId.current)
      ) {
        clearIdentity();
      }
      // Avoid async Supabase calls inside the auth callback itself.
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (active) refreshIdentity();
      }, 0);
      timers.add(timer);
    });
    refresh();
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 30000);
    return () => {
      active = false;
      subscription.unsubscribe();
      timers.forEach(clearTimeout);
      window.removeEventListener("focus", refresh);
      clearInterval(timer);
      ++requests.current.identity;
      ++requests.current.projects;
    };
  }, [clearIdentity, refresh, refreshIdentity]);

  async function authenticate(kind, values) {
    const requestedAdmin = kind === "admin";
    const candidate = createLoginClient();
    const email = values.email.trim().toLowerCase();
    const password = values.password;
    let candidateSession = null;
    let transferred = false;

    try {
      const data =
        kind === "signup"
          ? checked(
              await candidate.auth.signUp({
                email,
                password,
                options: {
                  data: { name: values.name.trim() },
                  emailRedirectTo: location.origin + "/",
                },
              }),
            )
          : checked(
              await candidate.auth.signInWithPassword({ email, password }),
            );

      candidateSession = data.session;
      if (!candidateSession) {
        return {
          signedIn: false,
          message: "Check your email to confirm your account, then sign in.",
        };
      }

      // Reject the wrong credentials before touching the existing account.
      const isAdmin = Boolean(checked(await candidate.rpc("is_admin")));
      if (isAdmin !== requestedAdmin) {
        throw new Error(
          requestedAdmin
            ? "This account does not have administrator access."
            : "This is an administrator account. Please use Admin Login.",
        );
      }

      const client = getSupabase();
      const previous = checked(await client.auth.getSession()).session;
      clearIdentity();
      if (previous) {
        // Switch only the current website session; do not sign out
        // all of the person's sessions on other devices.
        checked(await client.auth.signOut({ scope: "local" }));
      }

      checked(
        await client.auth.setSession({
          access_token: candidateSession.access_token,
          refresh_token: candidateSession.refresh_token,
        }),
      );
      transferred = true;

      await refresh();
      return { signedIn: true };
    } finally {
      // Do not revoke the new active session after a successful transfer.
      // Wrong-role and failed candidates must instead be discarded.
      if (candidateSession && !transferred) {
        await candidate.auth.signOut({ scope: "local" }).catch(() => {});
      }
    }
  }

  async function logout(destination = "/") {
    clearIdentity();
    try {
      checked(await getSupabase().auth.signOut({ scope: "local" }));
    } catch (error) {
      setNotice(errorMessage(error));
    }
    clearIdentity();
    navigate(destination, true);
  }

  async function mutate(current, change, save, remove) {
    if (busy) return false;
    setBusy(true);
    try {
      const next = typeof change === "function" ? change(current) : change;
      for (const old of current) {
        if (!next.some((item) => item.id === old.id)) await remove(old.id);
      }
      for (const item of next) {
        const old = current.find((row) => row.id === item.id);
        if (!old) {
          const { id, ...fresh } = item;
          await save(fresh);
        } else if (
          old !== item &&
          JSON.stringify(old) !== JSON.stringify(item)
        ) {
          await save(item);
        }
      }
      setNotice("");
      await refresh();
      return true;
    } catch (error) {
      setNotice(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    ...identity,
    authReady,
    all,
    notice,
    busy,
    refresh,
    authenticate,
    logout: () => logout("/"),
    logoutAdmin: () => logout("/adminlogin"),
    A: (change) => mutate(all, change, saveProject, deleteProject),
    L: (change) =>
      mutate(identity.adminLeads, change, saveAdminEnquiry, deleteEnquiry),
  };
}
