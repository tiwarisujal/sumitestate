// Supabase Edge Functions execute server-side. This file uses JavaScript syntax;
// the .ts extension is Supabase's default entry point. No TypeScript types.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const response = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers });
const safeCustomer = (user) => ({
  id: user.id,
  name: user.user_metadata?.name || "",
  email: user.email || "",
  phone: user.phone ? "+" + user.phone.replace(/^\+/, "") : "",
  emailVerified: Boolean(user.email_confirmed_at),
  phoneVerified: Boolean(user.phone_confirmed_at),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST")
    return response({ error: "Method not allowed" }, 405);
  try {
    const key =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
      JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
    const url = Deno.env.get("SUPABASE_URL");
    const token = req.headers.get("Authorization")?.replace(/^Bearer /i, "");
    if (!key || !url || !token) return response({ error: "Unauthorized" }, 401);
    const server = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user },
      error: authError,
    } = await server.auth.getUser(token);
    if (authError || !user) return response({ error: "Unauthorized" }, 401);
    const { data: admin, error: roleError } = await server
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (roleError || !admin) return response({ error: "Forbidden" }, 403);

    const { action, id, name, email, phone, password } = await req.json();
    const { data: admins, error: adminError } = await server
      .from("admins")
      .select("user_id");
    if (adminError) throw adminError;
    const protectedIds = new Set(admins.map((row) => row.user_id));

    if (action === "list") {
      const customers = [];
      for (let page = 1; ; page++) {
        const { data, error } = await server.auth.admin.listUsers({
          page,
          perPage: 100,
        });
        if (error) throw error;
        customers.push(
          ...data.users
            .filter((customer) => !protectedIds.has(customer.id))
            .map(safeCustomer),
        );
        if (data.users.length < 100) break;
      }
      return response({ customers });
    }
    if (typeof id !== "string" || protectedIds.has(id))
      return response({ error: "Protected account or invalid customer" }, 403);

    if (action === "delete") {
      const { error } = await server.auth.admin.deleteUser(id);
      if (error) throw error;
    } else if (action === "reset") {
      if (
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 128
      )
        return response({ error: "Password must have 8–128 characters." }, 400);
      const { error } = await server.auth.admin.updateUserById(id, {
        password,
      });
      if (error) throw error;
    } else if (action === "update") {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof email !== "string" ||
        !email.includes("@")
      )
        return response({ error: "Name and email are required." }, 400);
      if (phone && !/^\+[1-9][0-9]{6,14}$/.test(phone.replace(/\s/g, "")))
        return response(
          { error: "Use international phone format, such as +91..." },
          400,
        );
      const {
        data: { user: existing },
        error: existingError,
      } = await server.auth.admin.getUserById(id);
      if (existingError || !existing)
        return response({ error: "Customer not found." }, 404);
      const attrs = {
        user_metadata: { ...existing.user_metadata, name: name.trim() },
      };
      if (email.trim().toLowerCase() !== existing.email)
        attrs.email = email.trim().toLowerCase();
      if (
        (phone || "").replace(/\D/g, "") !==
        (existing.phone || "").replace(/\D/g, "")
      )
        attrs.phone = phone ? phone.replace(/\s/g, "") : "";
      const { error } = await server.auth.admin.updateUserById(id, attrs);
      if (error) throw error;
    } else return response({ error: "Unknown action" }, 400);
    return response({ success: true });
  } catch (error) {
    // Do not log request bodies or passwords.
    return response(
      { error: error.message || "Unable to complete request" },
      400,
    );
  }
});
