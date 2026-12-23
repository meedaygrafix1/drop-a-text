import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name}. Copy .env.example to .env.local and fill it in.`);
  return v;
}

/**
 * Acts as the signed-in person. Database rules (RLS) limit it to their own
 * profile and notes. Use this for anything the owner reads or changes.
 */
export async function userClient() {
  const store = await cookies();
  return createServerClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The middleware refreshes them.
        }
      },
    },
  });
}

/**
 * Full access, server only. Used for the few things a visitor needs without an
 * account: reading a public page and delivering a note. Never send its results
 * to the browser without picking safe fields first.
 */
export function adminClient() {
  return createPlainClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function currentUser() {
  const supabase = await userClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}
