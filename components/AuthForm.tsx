"use client";
import Link from "next/link";
import { useActionState } from "react";
import { sendReset, setPassword, signIn, signUp, type AuthState } from "@/app/auth/actions";
import { Sticker } from "./Sticker";

type Mode = "signup" | "login" | "forgot" | "reset";

const COPY: Record<Mode, { title: string; sub: string; cta: string }> = {
  signup: { title: "Get your own link.", sub: "Friends drop you notes. You find out who really knows you.", cta: "Create my page" },
  login: { title: "Welcome back.", sub: "Your notes are waiting.", cta: "Sign in" },
  forgot: { title: "Forgot it? No wahala.", sub: "We'll email you a link to set a new password.", cta: "Send reset link" },
  reset: { title: "Set a new password.", sub: "Make it one you'll remember this time. 😄", cta: "Save password" },
};

const ACTIONS = { signup: signUp, login: signIn, forgot: sendReset, reset: setPassword };

export function AuthForm({ mode, notice }: { mode: Mode; notice?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(ACTIONS[mode], undefined);
  const c = COPY[mode];

  if (state?.sent) {
    return (
      <div className="auth-card">
        <div className="auth-stickers">
          <Sticker id="holo" size={64} />
        </div>
        <h1>Check your email.</h1>
        <p>
          We sent a link to <b>{state.sent}</b>.{" "}
          {mode === "signup" ? "Click it to confirm your account and set up your page." : "Click it to set a new password."}
        </p>
        <p className="auth-small">Not there? Check spam, or give it a minute.</p>
      </div>
    );
  }

  return (
    <form className="auth-card" action={action}>
      <div className="auth-stickers">
        <Sticker id="heart" size={56} />
        <Sticker id="code" size={56} />
      </div>
      <h1>{c.title}</h1>
      <p>{c.sub}</p>

      {notice && <div className="auth-notice">{notice}</div>}

      {mode !== "reset" && (
        <label className="label">
          Email
          <input className="field" type="email" name="email" autoComplete="email" required autoFocus />
        </label>
      )}
      {mode !== "forgot" && (
        <label className="label">
          <span className="label-row">
            {mode === "reset" ? "New password" : "Password"}
            {mode === "login" && (
              <Link href="/forgot" className="text-link">
                Forgot?
              </Link>
            )}
          </span>
          <input
            className="field"
            type="password"
            name="password"
            minLength={mode === "login" ? undefined : 8}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            autoFocus={mode === "reset"}
          />
        </label>
      )}

      {state?.error && (
        <div className="error-text" role="alert">
          {state.error}
        </div>
      )}

      <button className="btn btn-lg" style={{ width: "100%" }} disabled={pending}>
        {pending ? "One sec…" : c.cta}
      </button>

      <div className="auth-switch">
        {mode === "signup" && (
          <>
            Already have a page? <Link href="/login">Sign in</Link>
          </>
        )}
        {mode === "login" && (
          <>
            New here? <Link href="/signup">Get your link</Link>
          </>
        )}
        {(mode === "forgot" || mode === "reset") && <Link href="/login">Back to sign in</Link>}
      </div>
    </form>
  );
}
