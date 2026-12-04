"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  cloudMode,
  enrolInCourse,
  getCurrentLearner,
  getProfile,
  loadLearnerData,
  onLearnerChange,
  saveLessonResult,
  saveProfile as doSaveProfile,
  signIn as doSignIn,
  signOut as doSignOut,
  signUp as doSignUp,
  type AuthResult,
  type Enrolment,
  type Learner,
  type LessonResult,
  type Profile,
} from "@/lib/learn";
import { courses, getCourse } from "@/lib/courses";

type Ctx = {
  ready: boolean;
  user: Learner | null;
  profile: Profile | null;
  profileComplete: boolean;
  enrolments: Enrolment[];
  results: LessonResult[];
  preview: boolean;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  saveProfile: (p: Profile) => Promise<{ error?: string }>;
  enrol: (course: string) => Promise<void>;
  complete: (course: string, lesson: string, score: number, total: number) => Promise<void>;
  isEnrolled: (course: string) => boolean;
  doneLessons: (course: string) => string[];
  courseComplete: (course: string) => boolean;
};

const LearnContext = createContext<Ctx | null>(null);

export function useLearn(): Ctx {
  const c = useContext(LearnContext);
  if (!c) throw new Error("useLearn must be used inside LearnProvider");
  return c;
}

/** Pages a signed-in learner may see before finishing their registration details. */
const OPEN_PATHS = ["/learn/welcome", "/learn/sign-in", "/learn/register", "/learn/check-email", "/learn/admin", "/learn/forgot-password", "/learn/reset-password", "/learn/verify"];

export default function LearnProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<Learner | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [enrolments, setEnrolments] = useState<Enrolment[]>([]);
  const [results, setResults] = useState<LessonResult[]>([]);
  const currentId = useRef<string | null>(null);
  const loading = useRef<Promise<void>>(Promise.resolve());

  /**
   * Loads the learner's data. If the same learner is already loading (sign-in and the session listener often fire
   * together), wait for that load instead of returning early: otherwise the page could decide "no profile yet"
   * before the saved profile arrives, and bounce between the dashboard and the registration page.
   */
  const hydrate = useCallback((u: Learner | null): Promise<void> => {
    if (u && currentId.current === u.id) return loading.current;
    currentId.current = u?.id ?? null;
    loading.current = (async () => {
      if (u) {
        const [d, p] = await Promise.all([loadLearnerData(u.id), getProfile(u.id)]);
        if (currentId.current !== u.id) return; // a newer sign-in/out happened meanwhile
        setProfile(p);
        setEnrolments(d.enrolments);
        setResults(d.results);
        setUser(u);
      } else {
        setUser(null);
        setEnrolments([]);
        setResults([]);
        setProfile(null);
      }
    })();
    return loading.current;
  }, []);

  useEffect(() => {
    let alive = true;
    getCurrentLearner()
      .then((u) => (alive ? hydrate(u) : undefined))
      .catch(() => undefined)
      .finally(() => alive && setReady(true));
    // picks up the session created when the learner opens the confirmation link
    const off = onLearnerChange((u) => {
      hydrate(u).finally(() => alive && setReady(true));
    });
    return () => {
      alive = false;
      off();
    };
  }, [hydrate]);

  const profileComplete = !!profile && !!profile.full_name && profile.consent;

  // Signed in but registration not finished: send them to complete it before learning.
  useEffect(() => {
    if (!ready || !user || profileComplete) return;
    if (OPEN_PATHS.some((p) => pathname.startsWith(p))) return;
    if (pathname === "/learn" || pathname === "/learn/") return; // catalogue stays browsable
    window.location.replace(`/learn/welcome/?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, profileComplete, pathname]);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      user,
      profile,
      profileComplete,
      enrolments,
      results,
      preview: !cloudMode,
      signUp: async (name, email, password) => {
        const r = await doSignUp(name, email, password);
        if (r.user) await hydrate(r.user);
        return r;
      },
      signIn: async (email, password) => {
        const r = await doSignIn(email, password);
        if (r.user) await hydrate(r.user);
        return r;
      },
      signOut: async () => {
        await doSignOut();
        await hydrate(null);
      },
      saveProfile: async (p) => {
        if (!user) return { error: "Please sign in again." };
        const r = await doSaveProfile(user.id, p);
        if (!r.error) {
          setProfile(p);
          setUser({ ...user, name: p.full_name });
        }
        return r;
      },
      enrol: async (course) => {
        if (!user) return;
        await enrolInCourse(user.id, course);
        setEnrolments((e) => (e.some((x) => x.course === course) ? e : [...e, { course, at: new Date().toISOString() }]));
      },
      complete: async (course, lesson, score, total) => {
        if (!user) return;
        await saveLessonResult(user.id, course, lesson, score, total);
        setResults((r) => [
          ...r.filter((x) => !(x.course === course && x.lesson === lesson)),
          { course, lesson, score, total, at: new Date().toISOString() },
        ]);
      },
      isEnrolled: (course) => enrolments.some((e) => e.course === course),
      doneLessons: (course) => results.filter((r) => r.course === course).map((r) => r.lesson),
      courseComplete: (course) => {
        const c = getCourse(course);
        if (!c) return false;
        const done = new Set(results.filter((r) => r.course === course).map((r) => r.lesson));
        return c.lessons.every((l) => done.has(l.slug));
      },
    }),
    [ready, user, profile, profileComplete, enrolments, results, hydrate]
  );

  return <LearnContext.Provider value={value}>{children}</LearnContext.Provider>;
}

export { courses };
