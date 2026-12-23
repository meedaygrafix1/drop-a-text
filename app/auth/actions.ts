"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; sent?: string } | undefined;

async function origin() {
  const h = await headers();
  return h.get("origin") || `${h.get("x-forwarded-proto") || "http"}://${h.get("host")}`;
}

const field = (f: FormData, k: string) => String(f.get(k) || "").trim();

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const email = field(form, "email").toLowerCase();
  const password = String(form.get("password") || "");
  if (!email.includes("@")) return { error: "That email doesn't look right." };
  if (password.length < 8) return { error: "Use at least 8 characters for your password." };

  const supabase = await userClient();
  // Email confirmation is off in Supabase, so sign-up signs them in straight away.
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.code === "user_already_exists" ? "You already have an account. Sign in instead." : error.message };
  if (!data.session) return { error: "Your account was made, but we couldn't sign you in. Try signing in." };
  redirect("/onboarding");
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await userClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: field(form, "email").toLowerCase(),
    password: String(form.get("password") || ""),
  });
  if (error) {
    return { error: "Wrong email or password." };
  }
  redirect("/inbox");
}

export async function sendReset(_: AuthState, form: FormData): Promise<AuthState> {
  const email = field(form, "email").toLowerCase();
  if (!email.includes("@")) return { error: "That email doesn't look right." };
  const supabase = await userClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${await origin()}/auth/callback?next=/reset` });
  // Same answer whether or not the account exists, so nobody can probe for emails.
  return { sent: email };
}

export async function setPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const password = String(form.get("password") || "");
  if (password.length < 8) return { error: "Use at least 8 characters." };
  const supabase = await userClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "That reset link expired. Request a new one." };
  redirect("/inbox");
}

export async function signOut() {
  const supabase = await userClient();
  await supabase.auth.signOut();
  redirect("/");
}
