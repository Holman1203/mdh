"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, Award, BookOpen, CheckCircle2, GraduationCap, KeyRound, LogOut, Mail, MapPin, UserRound } from "lucide-react";
import Section from "@/components/Section";
import Button from "@/components/Button";
import { courses } from "@/lib/courses";
import { pillars } from "@/lib/site-data";
import { updatePassword } from "@/lib/learn";
import { useLearn } from "./LearnProvider";
import ProfileForm, { field } from "./ProfileForm";

/** The learner's own account page: summary, editable details, password and sign-out. */
export default function ProfileView() {
  const { ready, user, profile, enrolments, results, courseComplete, signOut, preview } = useLearn();
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!ready) {
    return (
      <Section>
        <p className="text-center text-black/70" role="status">Loading your profile…</p>
      </Section>
    );
  }

  if (!user) {
    return (
      <Section>
        <div className="mx-auto max-w-lg rounded-tile border border-black/10 bg-white p-8 text-center shadow-soft">
          <h1 className="text-4xl font-semibold text-brand">Sign in to see your profile</h1>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/learn/sign-in/?next=/learn/profile/">Sign in</Button>
            <Button href="/learn/register/" variant="secondary">Register free</Button>
          </div>
        </div>
      </Section>
    );
  }

  const name = profile?.full_name || user.name;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const mine = courses.filter((c) => enrolments.some((e) => e.course === c.slug));
  const certs = mine.filter((c) => courseComplete(c.slug));
  const interestNames = (profile?.interests ?? []).map((id) => pillars.find((p) => p.id === id)?.short ?? id);

  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPwMsg(null);
    const form = e.currentTarget;
    const f = new FormData(form);
    const pw = String(f.get("password") ?? "");
    if (pw.length < 8) return setPwMsg({ ok: false, text: "Choose a password of at least 8 characters." });
    if (pw !== String(f.get("confirm") ?? "")) return setPwMsg({ ok: false, text: "The two passwords do not match." });
    setPwBusy(true);
    const r = await updatePassword(pw);
    setPwBusy(false);
    if (r.error) return setPwMsg({ ok: false, text: r.error });
    form.reset();
    setPwMsg({ ok: true, text: "Your password has been changed." });
  }

  return (
    <>
      {/* account header */}
      <div className="on-navy relative isolate overflow-hidden bg-navy">
        <div className="grid-bg absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 sm:py-16 lg:px-8">
          <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-4xl text-navy shadow-lift">
            {initials || <UserRound className="h-10 w-10" aria-hidden="true" />}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">My profile</p>
            <h1 className="mt-2 break-words text-4xl font-semibold text-snow sm:text-5xl">{name}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-snow/80">
              <span className="inline-flex items-center gap-1.5"><Mail className="h-4 w-4" aria-hidden="true" /> {user.email}</span>
              {profile?.state && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" aria-hidden="true" /> {profile.city ? `${profile.city}, ` : ""}{profile.state}
                </span>
              )}
              {profile?.status && (
                <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-4 w-4" aria-hidden="true" /> {profile.status}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <Section>
        {/* summary */}
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: BookOpen, label: "Courses enrolled", value: mine.length },
            { icon: CheckCircle2, label: "Lessons completed", value: results.length },
            { icon: Award, label: "Certificates earned", value: certs.length },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-4 rounded-tile border border-black/10 bg-white p-5 shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-card bg-navy text-snow">
                <s.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <dt className="text-sm text-black/70">{s.label}</dt>
                <dd className="font-heading text-4xl text-brand">{s.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          {/* editable details */}
          <section aria-labelledby="details-h" className="rounded-tile border border-black/10 bg-white p-6 shadow-soft sm:p-8">
            <h2 id="details-h" className="text-3xl font-semibold text-brand">Personal details</h2>
            <p className="mt-1 text-black/70">Keep your details up to date. Your name here is the one printed on your certificates.</p>
            <div className="mt-6">
              <ProfileForm submitLabel="Save changes" />
            </div>
          </section>

          <div className="space-y-6">
            {/* learning */}
            <section aria-labelledby="learning-h" className="rounded-tile border border-black/10 bg-white p-6 shadow-soft">
              <h2 id="learning-h" className="text-2xl font-semibold text-brand">My learning</h2>
              {mine.length ? (
                <ul className="mt-4 space-y-3">
                  {mine.map((c) => (
                    <li key={c.slug} className="flex items-center justify-between gap-3">
                      <Link href={`/learn/${c.slug}/`} className="font-semibold text-brand underline">{c.title}</Link>
                      {courseComplete(c.slug) ? (
                        <Link href={`/learn/${c.slug}/certificate/`} className="shrink-0 text-sm font-semibold text-accent">Certificate</Link>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-black/70">You have not enrolled in a course yet.</p>
              )}
              {interestNames.length > 0 && (
                <p className="mt-4 text-sm text-black/70"><strong>Interests:</strong> {interestNames.join(", ")}</p>
              )}
              <div className="mt-5">
                <Button href="/learn/dashboard/" variant="secondary">Go to my dashboard</Button>
              </div>
            </section>

            {/* password */}
            <section aria-labelledby="pw-h" className="rounded-tile border border-black/10 bg-white p-6 shadow-soft">
              <h2 id="pw-h" className="flex items-center gap-2 text-2xl font-semibold text-brand">
                <KeyRound className="h-5 w-5" aria-hidden="true" /> Change password
              </h2>
              {preview ? (
                <p className="mt-3 text-sm text-black/70">Available once the platform is connected.</p>
              ) : (
                <form onSubmit={changePassword} noValidate className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="pf-pw" className="font-semibold text-brand">New password</label>
                    <input id="pf-pw" name="password" type="password" autoComplete="new-password" minLength={8} className={field} />
                  </div>
                  <div>
                    <label htmlFor="pf-pw2" className="font-semibold text-brand">Confirm new password</label>
                    <input id="pf-pw2" name="confirm" type="password" autoComplete="new-password" minLength={8} className={field} />
                  </div>
                  <button
                    type="submit"
                    disabled={pwBusy}
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-card border-2 border-brand px-6 font-semibold text-brand transition-colors hover:bg-brand/10 disabled:opacity-60"
                  >
                    {pwBusy ? "Saving…" : "Update password"}
                  </button>
                  <div aria-live="polite">
                    {pwMsg && (
                      <p className={`flex items-start gap-2 rounded-card border p-3 text-sm font-medium ${pwMsg.ok ? "border-brand bg-brand/5 text-brand" : "border-black/30"}`}>
                        {pwMsg.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                        {pwMsg.text}
                      </p>
                    )}
                  </div>
                </form>
              )}
            </section>

            <button
              type="button"
              onClick={() => signOut().then(() => window.location.assign("/learn/"))}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-card border-2 border-black/20 font-semibold text-black/80 transition-colors hover:bg-black/5"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      </Section>
    </>
  );
}
