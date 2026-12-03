"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import Section from "@/components/Section";
import { sendPasswordReset } from "@/lib/learn";

const field =
  "mt-2 min-h-[48px] w-full rounded-card border border-black/30 bg-white px-4 py-3 text-black placeholder:text-black/60 transition-colors focus:border-brand";

/** Asks for the account email and sends a password reset link to it. */
export default function ForgotPasswordView() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    setBusy(true);
    const r = await sendPasswordReset(email);
    setBusy(false);
    if (r.error) return setError(r.error);
    setSent(true);
  }

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-tile border border-black/10 bg-white p-6 shadow-soft sm:p-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-navy">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-4xl font-semibold text-brand">Forgot your password?</h1>

        {sent ? (
          <div aria-live="polite">
            <p className="mt-4 flex items-start gap-2 rounded-card border border-brand bg-brand/5 p-3 text-sm font-medium text-brand">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              If an account exists for that email, a reset link is on its way. Open it to choose a new password. Check your spam folder too.
            </p>
            <p className="mt-6 text-sm text-black/70">
              <Link href="/learn/sign-in/" className="font-bold text-brand underline">Back to sign in</Link>
            </p>
          </div>
        ) : (
          <>
            <p className="mt-2 text-black/70">Enter the email you registered with and we will send you a link to set a new password.</p>
            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="fp-email" className="font-semibold text-brand">Email address</label>
                <input id="fp-email" name="email" type="email" autoComplete="email" required className={field} />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-card border-2 border-accent bg-accent px-8 py-3 text-base font-bold text-navy shadow-soft transition-all hover:bg-accent/90 active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send reset link"}
              </button>
              <div aria-live="polite">
                {error && (
                  <p className="flex items-start gap-2 rounded-card border border-black/30 p-3 text-sm font-medium">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
                  </p>
                )}
              </div>
            </form>
            <p className="mt-6 text-sm text-black/70">
              Remembered it? <Link href="/learn/sign-in/" className="font-bold text-brand underline">Sign in</Link>
            </p>
          </>
        )}
      </div>
    </Section>
  );
}
