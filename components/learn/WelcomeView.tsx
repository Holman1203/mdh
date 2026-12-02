"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, BadgeCheck } from "lucide-react";
import Section from "@/components/Section";
import Button from "@/components/Button";
import { pillars } from "@/lib/site-data";
import type { Profile } from "@/lib/learn";
import { useLearn } from "./LearnProvider";

const field =
  "mt-2 min-h-[48px] w-full rounded-card border border-black/30 bg-white px-4 py-3 text-black placeholder:text-black/60 transition-colors focus:border-brand";

const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo",
  "Ekiti", "Enugu", "FCT (Abuja)", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
  "Outside Nigeria",
];
const AGES = ["Under 18", "18–24", "25–34", "35–44", "45 and over"];
const STATUSES = ["Secondary school student", "University or college student", "Graduate looking for work", "Employed", "Self-employed / business owner", "Other"];
const GENDERS = ["Female", "Male", "Prefer not to say"];
const HEARD = ["Social media", "A friend or family member", "School or university", "An event or hackathon", "Search engine", "Other"];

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
  const { ready, user, profile, profileComplete, saveProfile } = useLearn();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [interests, setInterests] = useState<string[]>([]);

  useEffect(() => {
    if (profile?.interests) setInterests(profile.interests);
  }, [profile]);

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

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const p: Profile = {
      full_name: get("full_name"),
      phone: get("phone"),
      state: get("state"),
      city: get("city"),
      gender: get("gender"),
      age_range: get("age_range"),
      status: get("status"),
      interests,
      heard_from: get("heard_from"),
      consent: f.get("consent") === "on",
    };
    if (p.full_name.length < 2) return setError("Please enter your full name as it should appear on your certificates.");
    if (p.phone && !/^[+\d][\d\s-]{6,}$/.test(p.phone)) return setError("Please enter a valid phone number, or leave it empty.");
    if (!p.state) return setError("Please choose your state.");
    if (!p.age_range) return setError("Please choose your age range.");
    if (!p.status) return setError("Please tell us what you currently do.");
    if (!p.consent) return setError("Please agree to how we use your details to continue.");
    setBusy(true);
    const r = await saveProfile(p);
    setBusy(false);
    if (r.error) return setError(r.error);
    window.location.replace(safeNext());
  }

  const toggle = (id: string) => setInterests((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));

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

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
          <div>
            <label htmlFor="wf-name" className="font-semibold text-brand">Full name <span className="font-normal text-black/60">(shown on your certificates)</span></label>
            <input id="wf-name" name="full_name" required autoComplete="name" defaultValue={profile?.full_name || user.name} className={field} />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="wf-phone" className="font-semibold text-brand">Phone or WhatsApp <span className="font-normal text-black/60">(optional)</span></label>
              <input id="wf-phone" name="phone" type="tel" autoComplete="tel" placeholder="+234…" defaultValue={profile?.phone} className={field} />
            </div>
            <div>
              <label htmlFor="wf-gender" className="font-semibold text-brand">Gender <span className="font-normal text-black/60">(optional)</span></label>
              <select id="wf-gender" name="gender" defaultValue={profile?.gender ?? ""} className={field}>
                <option value="">Choose…</option>
                {GENDERS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="wf-state" className="font-semibold text-brand">State</label>
              <select id="wf-state" name="state" required defaultValue={profile?.state ?? ""} className={field}>
                <option value="">Choose…</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="wf-city" className="font-semibold text-brand">City or town <span className="font-normal text-black/60">(optional)</span></label>
              <input id="wf-city" name="city" autoComplete="address-level2" defaultValue={profile?.city} className={field} />
            </div>
            <div>
              <label htmlFor="wf-age" className="font-semibold text-brand">Age range</label>
              <select id="wf-age" name="age_range" required defaultValue={profile?.age_range ?? ""} className={field}>
                <option value="">Choose…</option>
                {AGES.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="wf-status" className="font-semibold text-brand">What do you currently do?</label>
              <select id="wf-status" name="status" required defaultValue={profile?.status ?? ""} className={field}>
                <option value="">Choose…</option>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="font-semibold text-brand">What would you like to learn? <span className="font-normal text-black/60">(choose any)</span></legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {pillars.map((p) => {
                const on = interests.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(p.id)}
                    className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-semibold transition-colors ${
                      on ? "border-accent bg-accent text-navy" : "border-brand/30 text-brand hover:border-accent"
                    }`}
                  >
                    {p.short === "AI" ? "AI" : p.short}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="wf-heard" className="font-semibold text-brand">How did you hear about us? <span className="font-normal text-black/60">(optional)</span></label>
            <select id="wf-heard" name="heard_from" defaultValue={profile?.heard_from ?? ""} className={field}>
              <option value="">Choose…</option>
              {HEARD.map((h) => <option key={h}>{h}</option>)}
            </select>
          </div>

          <label className="flex items-start gap-3 rounded-card border border-black/15 p-4">
            <input type="checkbox" name="consent" defaultChecked={profile?.consent} className="mt-1 h-5 w-5 shrink-0 accent-[#FF7A00]" />
            <span className="text-sm text-black/80">
              I agree that Mamrex Digital Hub may store these details to run my learning account, issue certificates and contact me about
              my courses. My details will not be sold or shared with third parties for marketing, and I can ask for them to be deleted at
              any time by contacting the team.
            </span>
          </label>

          <div aria-live="polite">
            {error && (
              <p className="flex items-start gap-2 rounded-card border border-black/30 p-3 text-sm font-medium">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-card border-2 border-accent bg-accent px-8 text-base font-bold text-navy shadow-soft transition-all hover:bg-accent/90 hover:shadow-lift active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? "Saving…" : "Finish registration and start learning"}
          </button>
          <p className="text-center text-sm text-black/60">
            Signed in as {user.email}. <Link href="/learn/" className="underline">Browse courses</Link>
          </p>
        </form>
      </div>
    </Section>
  );
}
