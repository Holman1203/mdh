"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BadgeCheck } from "lucide-react";
import Section from "@/components/Section";
import Button from "@/components/Button";
import { useLearn } from "./LearnProvider";
import ProfileForm from "./ProfileForm";

function safeNext(): string {
  try {
    const n = new URLSearchParams(window.location.search).get("next");
    if (n && n.startsWith("/learn/") && !n.startsWith("//") && !n.startsWith("/learn/welcome")) return n;
  } catch {
    /* ignore */
  }
  return "/learn/dashboard/";
}

/**
 * Where the email confirmation link lands. The learner's email is now verified; they complete their details here,
 * which unlocks the courses. Details are saved to the "profiles" table in Supabase.
 */
export default function WelcomeView() {
  const { ready, user, profileComplete } = useLearn();

  useEffect(() => {
    if (ready && user && profileComplete) window.location.replace(safeNext());
  }, [ready, user, profileComplete]);

  if (!ready) {
    return (
      <Section>
        <p className="text-center text-black/70" role="status">Confirming your account…</p>
      </Section>
    );
  }

  if (!user) {
    return (
      <Section>
        <div className="mx-auto max-w-lg rounded-tile border border-black/10 bg-white p-8 text-center shadow-soft">
          <h1 className="text-4xl font-semibold text-brand">Sign in to finish registering</h1>
          <p className="mt-3 text-black/70">
            If you just confirmed your email, sign in with the email and password you registered with to complete your details.
            If the link has expired, sign in and we will offer to send a new one.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/learn/sign-in/">Sign in</Button>
            <Button href="/learn/register/" variant="secondary">Register free</Button>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="mx-auto max-w-2xl rounded-tile border border-black/10 bg-white p-6 shadow-soft sm:p-10">
        <p className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold text-brand">
          <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Email verified
        </p>
        <h1 className="mt-4 text-4xl font-semibold text-brand sm:text-5xl">Complete your registration</h1>
        <p className="mt-3 text-black/70">
          Welcome to Mamrex Learn. A few details help us support you and plan new courses. It takes about a minute.
        </p>
        <div className="mt-8">
          <ProfileForm submitLabel="Finish registration and start learning" onSaved={() => window.location.replace(safeNext())} />
        </div>
        <p className="mt-6 text-center text-sm text-black/60">
          Signed in as {user.email}. <Link href="/learn/" className="underline">Browse courses</Link>
        </p>
      </div>
    </Section>
  );
}
