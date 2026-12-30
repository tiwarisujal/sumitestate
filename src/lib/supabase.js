import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const configured = Boolean(url && key);
let client;

// The website has exactly ONE persistent authentication session.
// Whether it belongs to a customer or admin is checked using public.is_admin().
export function getSupabase() {
  if (!configured) {
    throw new Error("Connect the website to Supabase using .env.local first.");
  }

  if (!client) {
    const prefix = "sumit-" + new URL(url).hostname;
    client = createClient(url, key, {
      auth: {
        storageKey: prefix + "-single-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

// Validate newly submitted credentials and their role before replacing
// the active session. A rejected login must not replace a valid account.
// No temporary session is persisted in the browser.
export function createLoginClient() {
  if (!configured) {
    throw new Error("Connect the website to Supabase using .env.local first.");
  }
  return createClient(url, key, {
    auth: {
      storageKey: "sumit-login-check-" + crypto.randomUUID(),
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      flowType: "implicit",
    },
  });
}

export function checked(result) {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export const errorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";
