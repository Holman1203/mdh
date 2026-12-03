"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import Section from "@/components/Section";
import Button from "@/components/Button";
import { updatePassword } from "@/lib/learn";
import { useLearn } from "./LearnProvider";

const field =
  "mt-2 min-h-[48px] w-full rounded-card border border-black/30 bg-white px-4 py-3 text-black placeholder:text-black/60 transition-colors focus:border-brand";

/** Where the reset email link lands: the learner is signed in by the link and chooses a new password. */
export default function ResetPasswordView() {
  const { ready, user } = useLearn();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const pw = String(f.get("password") ?? "");
    const again = String(f.get("confirm") ?? "");
    if (pw.length < 8) return setError("Choose a password of at least 8 characters.");
    if (pw !== again) return setError("The two passwords do not match.");
    setBusy(true);
    const r = await updatePassword(pw);
    setBusy(false);
    if (r.error) return setError(r.error);
    setDone(true);
  }

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-tile border border-black/10 bg-white p-6 shadow-soft sm:p-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-navy">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </span>

        {!ready ? (
          <p className="mt-5 text-black/70" role="status">Checking your reset link…</p>
        ) : !user ? (
          <>
            <h1 className="mt-5 text-4xl font-semibold text-brand">This link has expired</h1>
            <p className="mt-2 text-black/70">Reset links work once and for a limited time. Request a new one and open it straight away.</p>
            <div className="mt-6">
              <Button href="/learn/forgot-password/">Send a new reset link</Button>
            </div>
          </>
        ) : done ? (
          <>
            <h1 className="mt-5 text-4xl font-semibold text-brand">Password updated</h1>
            <p className="mt-3 flex items-start gap-2 text-black/80">
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              Your new password is saved and you are signed in. Use it next time you sign in.
            </p>
            <div className="mt-6">
              <Button href="/learn/dashboard/">Go to my learning</Button>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-5 text-4xl font-semibold text-brand">Choose a new password</h1>
            <p className="mt-2 text-black/70">For {user.email}</p>
            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="rp-pw" className="font-semibold text-brand">New password</label>
                <input id="rp-pw" name="password" type="password" autoComplete="new-password" minLength={8} required className={field} />
                <p className="mt-1 text-sm text-black/70">At least 8 characters.</p>
              </div>
              <div>
                <label htmlFor="rp-pw2" className="font-semibold text-brand">Confirm new password</label>
                <input id="rp-pw2" name="confirm" type="password" autoComplete="new-password" minLength={8} required className={field} />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-card border-2 border-accent bg-accent px-8 py-3 text-base font-bold text-navy shadow-soft transition-all hover:bg-accent/90 active:scale-[0.98] disabled:opacity-60"
              >
                {busy ? "Saving…" : "Save new password"}
              </button>
              <div aria-live="polite">
                {error && (
                  <p className="flex items-start gap-2 rounded-card border border-black/30 p-3 text-sm font-medium">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
                  </p>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </Section>
  );
}
