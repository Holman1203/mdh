"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Printer, ShieldCheck } from "lucide-react";
import Section from "@/components/Section";
import Button from "@/components/Button";
import { leadership } from "@/lib/site-data";
import { issueCertificate, type Certificate } from "@/lib/learn";
import type { Course } from "@/lib/courses";
import { useLearn } from "./LearnProvider";

const W = 1000; // certificate drawn at A4 landscape proportions (1000 x 707) and scaled to fit the screen
const H = 707;
const NAVY = "#0A1F44";
const ORANGE = "#FF7A00";

export default function CertificateView({ course }: { course: Course }) {
  const { ready, user, profile, courseComplete } = useLearn();
  const [cert, setCert] = useState<Certificate | null>(null);
  const [error, setError] = useState("");
  const [qr, setQr] = useState("");
  const [scale, setScale] = useState(1);
  const boxRef = useRef<HTMLDivElement>(null);
  const done = !!user && courseComplete(course.slug);

  // issue (or fetch) the certificate record with its verification code
  useEffect(() => {
    if (!ready || !user || !done) return;
    issueCertificate(course.slug, { userId: user.id, name: profile?.full_name || user.name, courseTitle: course.title }).then((r) => {
      if (r.cert) setCert(r.cert);
      else setError(r.error ?? "Could not load your certificate.");
    });
  }, [ready, user, done, course.slug, course.title, profile?.full_name]);

  const verifyUrl = cert ? `${typeof window !== "undefined" ? window.location.origin : ""}/learn/verify/?code=${cert.code}` : "";

  useEffect(() => {
    if (!verifyUrl) return;
    QRCode.toDataURL(verifyUrl, { margin: 0, width: 220, color: { dark: NAVY, light: "#FFFFFF" }, errorCorrectionLevel: "M" })
      .then(setQr)
      .catch(() => setQr(""));
  }, [verifyUrl]);

  // fit the fixed-size certificate to the available width
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cert]);

  if (!ready) {
    return (
      <Section>
        <p className="text-center text-black/70" role="status">Loading…</p>
      </Section>
    );
  }

  if (!user || !done) {
    return (
      <Section>
        <div className="mx-auto max-w-lg rounded-tile border border-black/10 bg-white p-8 text-center shadow-soft">
          <h1 className="text-4xl font-semibold text-brand">Certificate not ready yet</h1>
          <p className="mt-3 text-black/70">
            {user ? "Complete every lesson in this course to unlock your certificate." : "Sign in to view your certificate."}
          </p>
          <div className="mt-6">
            <Button href={user ? `/learn/${course.slug}/` : "/learn/sign-in/"}>{user ? "Back to the course" : "Sign in"}</Button>
          </div>
        </div>
      </Section>
    );
  }

  if (!cert) {
    return (
      <Section>
        <p className="text-center text-black/70" role="status" aria-live="polite">
          {error || "Preparing your certificate…"}
        </p>
      </Section>
    );
  }

  const date = new Date(cert.issued_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const founder = leadership.founder;

  return (
    <Section>
      <div className="mx-auto max-w-5xl">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-4xl font-semibold text-brand">Your certificate</h1>
            <p className="mt-1 text-sm text-black/70">
              Certificate number <strong className="text-black">{cert.code}</strong>. Anyone can check it on{" "}
              <a href={verifyUrl} className="font-semibold text-brand underline">the verification page</a>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-card border-2 border-accent bg-accent px-6 py-3 font-bold text-navy shadow-soft hover:bg-accent/90"
          >
            <Printer className="h-5 w-5" aria-hidden="true" /> Print or save as PDF
          </button>
        </div>

        <div ref={boxRef} className="certificate-fit w-full" style={{ height: H * scale }}>
          <div
            className="certificate-page relative overflow-hidden shadow-lift"
            style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left", background: "#FFFFFF", color: "#1a1a1a" }}
          >
            {/* background, frames and ornaments */}
            <svg className="absolute inset-0" width={W} height={H} aria-hidden="true">
              <defs>
                <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill={NAVY} opacity="0.05" />
                </pattern>
                <linearGradient id="band" x1="0" x2="1">
                  <stop offset="0" stopColor={NAVY} />
                  <stop offset="1" stopColor="#163a75" />
                </linearGradient>
              </defs>
              <rect width={W} height={H} fill="url(#dots)" />
              <rect x="0" y="0" width="34" height={H} fill="url(#band)" />
              <rect x="34" y="0" width="5" height={H} fill={ORANGE} />
              <rect x="58" y="22" width={W - 80} height={H - 44} fill="none" stroke={NAVY} strokeWidth="2" />
              <rect x="66" y="30" width={W - 96} height={H - 60} fill="none" stroke={ORANGE} strokeWidth="1" />
              {[
                [66, 30, 1, 1],
                [W - 30, 30, -1, 1],
                [66, H - 30, 1, -1],
                [W - 30, H - 30, -1, -1],
              ].map(([x, y, sx, sy], i) => (
                <path key={i} d={`M ${x} ${y + 34 * sy} L ${x} ${y} L ${x + 34 * sx} ${y}`} stroke={ORANGE} strokeWidth="4" fill="none" />
              ))}
              <g stroke={ORANGE} strokeOpacity="0.18" strokeWidth="1" fill={ORANGE} fillOpacity="0.25">
                <line x1="830" y1="70" x2="880" y2="110" />
                <line x1="880" y1="110" x2="930" y2="90" />
                <line x1="880" y1="110" x2="900" y2="160" />
                <line x1="930" y1="90" x2="950" y2="140" />
                <circle cx="830" cy="70" r="3" />
                <circle cx="880" cy="110" r="3" />
                <circle cx="930" cy="90" r="3" />
                <circle cx="900" cy="160" r="3" />
                <circle cx="950" cy="140" r="3" />
              </g>
            </svg>

            {/* header */}
            <div className="absolute flex items-center justify-between" style={{ left: 100, right: 70, top: 58 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-full.png" alt="Mamrex Digital Hub" style={{ height: 54, width: "auto" }} />
              <div style={{ textAlign: "right", fontSize: 12, letterSpacing: "0.12em", color: "#555" }}>
                <div style={{ textTransform: "uppercase" }}>Certificate No.</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: NAVY, letterSpacing: "0.08em" }}>{cert.code}</div>
              </div>
            </div>

            {/* body */}
            <div className="absolute" style={{ left: 100, right: 70, top: 138, textAlign: "center" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
                <span style={{ height: 1, width: 90, background: ORANGE }} />
                <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.38em", color: NAVY }}>CERTIFICATE OF COMPLETION</span>
                <span style={{ height: 1, width: 90, background: ORANGE }} />
              </div>
              <div style={{ marginTop: 26, fontSize: 17, color: "#555" }}>This is to certify that</div>
              <div className="font-heading" style={{ marginTop: 6, fontSize: 64, lineHeight: 1.05, fontStyle: "italic", color: NAVY }}>
                {cert.full_name}
              </div>
              <div style={{ margin: "10px auto 0", height: 3, width: 260, background: ORANGE, borderRadius: 2 }} />
              <div style={{ marginTop: 20, fontSize: 17, color: "#555" }}>has successfully completed the self-paced online course</div>
              <div className="font-heading" style={{ marginTop: 8, fontSize: 34, fontWeight: 600, color: NAVY }}>{course.title}</div>
              <div style={{ marginTop: 8, fontSize: 14, color: "#666" }}>
                {course.pillar} · {course.lessons.length} lessons with assessments · Mamrex Learn
              </div>
            </div>

            {/* signature, seal, date */}
            <div className="absolute flex items-end justify-between" style={{ left: 110, right: 80, top: 452 }}>
              <div style={{ width: 270, textAlign: "center" }}>
                <div className="font-heading" style={{ fontSize: 26, fontStyle: "italic", color: NAVY, lineHeight: 1, whiteSpace: "nowrap" }}>{founder.name}</div>
                <div style={{ marginTop: 6, height: 1, background: "#999" }} />
                <div style={{ marginTop: 6, fontSize: 13, fontWeight: 700, color: NAVY }}>{founder.name}</div>
                <div style={{ fontSize: 12, color: "#666" }}>{founder.role}, Mamrex Digital Hub Ltd</div>
              </div>

              <svg width="112" height="112" viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <path id="sealText" d="M 60 60 m -42 0 a 42 42 0 1 1 84 0 a 42 42 0 1 1 -84 0" />
                </defs>
                <circle cx="60" cy="60" r="58" fill={ORANGE} />
                <circle cx="60" cy="60" r="52" fill={NAVY} />
                <circle cx="60" cy="60" r="31" fill="none" stroke={ORANGE} strokeWidth="1.5" />
                <text fontSize="9.5" fontWeight="700" letterSpacing="2.6" fill="#FFFFFF">
                  <textPath href="#sealText">MAMREX HUB · VERIFIED · BUILD ON STRENGTH ·</textPath>
                </text>
                <path d="M 47 61 L 56 70 L 74 51" stroke={ORANGE} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>

              <div style={{ width: 270, textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: NAVY, lineHeight: 1 }}>{date}</div>
                <div style={{ marginTop: 13, height: 1, background: "#999" }} />
                <div style={{ marginTop: 6, fontSize: 13, fontWeight: 700, color: NAVY }}>Date of issue</div>
                <div style={{ fontSize: 12, color: "#666" }}>Maiduguri, Nigeria</div>
              </div>
            </div>

            {/* verification footer */}
            <div className="absolute flex items-center gap-4" style={{ left: 100, right: 70, bottom: 44 }}>
              {qr && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt={`QR code to verify certificate ${cert.code}`} width={66} height={66} style={{ width: 66, height: 66 }} />
              )}
              <div style={{ fontSize: 11.5, lineHeight: 1.5, color: "#555" }}>
                <div style={{ fontWeight: 700, color: NAVY }}>Verify this certificate</div>
                Scan the code or visit <span style={{ color: NAVY, fontWeight: 600 }}>mamrexng.com.ng/learn/verify</span> and enter{" "}
                <span style={{ color: NAVY, fontWeight: 700 }}>{cert.code}</span>.
                <br />
                Issued digitally by Mamrex Digital Hub Ltd (RC 9921354). Confirms completion of the course lessons and assessments; not an
                accredited qualification.
              </div>
            </div>
          </div>
        </div>

        <p className="no-print mt-6 flex items-start gap-2 text-sm text-black/70">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          Share your certificate number with employers or schools. They can confirm it is genuine on our verification page.
        </p>
      </div>
    </Section>
  );
}
