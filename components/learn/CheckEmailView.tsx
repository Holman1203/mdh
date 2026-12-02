"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, MailCheck } from "lucide-react";
import Section from "@/components/Section";
import { resendConfirmation } from "@/lib/learn";
import { PENDING_EMAIL_KEY } from "./AuthForm";

/** Shown right after registering: explains the confirmation email and lets the learner send it again. */
export default function CheckEmailView() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    try {
      setEmail(window.sessionStorage.getItem(PENDING_EMAIL_KEY) ?? "");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function resend() {
    if (!email) return;
    setBusy(true);
    const r = await resendConfirmation(email);
    setBusy(false);
    setMsg(r.error ? r.error : "A new confirmation link has been sent.");
    if (!r.error) setCooldown(60);
  }

  return (
    <Section>
      <div className="mx-auto max-w-lg rounded-tile border border-black/10 bg-white p-8 text-center shadow-soft">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-navy">
          <MailCheck className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-4xl font-semibold text-brand">Check your email</h1>
        <p className="mt-3 text-black/70">
          We sent a confirmation link to {email ? <strong className="text-black">{email}</strong> : "your email address"}. Open it to
          verify your email. You will come straight back here to finish your registration and start learning.
        </p>
        <ul className="mt-6 space-y-2 text-left text-sm text-black/70">
          {[
            "The email comes from Supabase Auth on behalf of Mamrex Learn.",
            "It can take a few minutes. Check your spam or promotions folder too.",
            "Open the link on the same phone or computer if you can.",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-8 space-y-3" aria-live="polite">
          {email && (
            <button
              type="button"
              onClick={resend}
              disabled={busy || cooldown > 0}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-card border-2 border-accent bg-accent px-6 font-bold text-navy shadow-soft transition-colors hover:bg-accent/90 disabled:opacity-60"
            >
              {busy ? "Sending…" : cooldown > 0 ? `Send again in ${cooldown}s` : "Send the link again"}
            </button>
          )}
          {msg && <p className="text-sm font-medium text-brand">{msg}</p>}
          <p className="text-sm text-black/70">
            Already confirmed?{" "}
            <Link href="/learn/sign-in/" className="font-bold text-brand underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </Section>
  );
}
