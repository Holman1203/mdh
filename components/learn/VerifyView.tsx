"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, SearchCheck, XCircle } from "lucide-react";
import Section from "@/components/Section";
import { verifyCertificate, type Certificate } from "@/lib/learn";

const field =
  "min-h-[52px] w-full rounded-card border border-black/30 bg-white px-4 py-3 font-mono text-lg uppercase tracking-wider text-black placeholder:normal-case placeholder:tracking-normal placeholder:text-black/50 focus:border-brand";

/** Public page: anyone can check a Mamrex Learn certificate number. Shows only the name, course and date. */
export default function VerifyView() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ cert?: Certificate; checked: string; error?: string } | null>(null);

  async function check(value: string) {
    const v = value.trim().toUpperCase();
    if (!v) return;
    setBusy(true);
    const r = await verifyCertificate(v);
    setBusy(false);
    setResult({ cert: r.cert, checked: v, error: r.error });
  }

  useEffect(() => {
    try {
      const c = new URLSearchParams(window.location.search).get("code");
      if (c) {
        setCode(c.toUpperCase());
        check(c);
      }
    } catch {
      /* ignore */
    }
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    check(code);
  }

  return (
    <Section>
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-navy">
            <SearchCheck className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-4xl font-semibold text-brand sm:text-5xl">Verify a certificate</h1>
          <p className="mt-3 text-black/70">
            Enter the certificate number printed on a Mamrex Learn certificate (for example MDH-AB12-CD34), or scan its QR code.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="vf-code" className="sr-only">Certificate number</label>
          <input
            id="vf-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Certificate number"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            className={field}
          />
          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-card border-2 border-accent bg-accent px-8 font-bold text-navy shadow-soft transition-colors hover:bg-accent/90 disabled:opacity-60"
          >
            {busy ? "Checking…" : "Verify"}
          </button>
        </form>

        <div className="mt-8" aria-live="polite">
          {result?.cert && (
            <div className="rounded-tile border-2 border-accent bg-white p-6 shadow-soft sm:p-8">
              <p className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-sm font-bold text-brand">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Genuine certificate
              </p>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ["Awarded to", result.cert.full_name],
                  ["Course", result.cert.course_title ?? ""],
                  ["Date of issue", new Date(result.cert.issued_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })],
                  ["Certificate number", result.cert.code],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs font-bold uppercase tracking-wider text-black/60">{k}</dt>
                    <dd className="mt-1 text-lg font-semibold text-brand">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm text-black/70">
                Issued by Mamrex Digital Hub Ltd through Mamrex Learn. This confirms the holder completed every lesson and assessment in
                the course. It is not an accredited qualification.
              </p>
            </div>
          )}
          {result && !result.cert && (
            <div className="rounded-tile border-2 border-black/30 bg-white p-6 shadow-soft">
              <p className="flex items-center gap-2 font-bold text-black">
                <XCircle className="h-5 w-5" aria-hidden="true" /> No certificate found
              </p>
              <p className="mt-2 text-black/70">
                {result.error
                  ? "We could not check this right now. Please try again in a moment."
                  : `There is no Mamrex Learn certificate with the number ${result.checked}. Check the number for typing mistakes, or contact us if you believe this is an error.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
