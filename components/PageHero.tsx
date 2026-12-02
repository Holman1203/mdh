import Image from "next/image";
import type { ReactNode } from "react";
import HeroNetwork from "./HeroNetwork";

/**
 * Inner-page landing hero: a photo of people at work with technology, slowly zooming, under a navy veil,
 * with the drifting orange tech network on top. One H1 per page.
 * Pick the photo with `image` (see the list below); anything else falls back to the default photo.
 */
const photos: Record<string, { src: string; pos: string }> = {
  about: { src: "/hero/page-about.webp", pos: "60% 35%" },
  services: { src: "/hero/page-services.webp", pos: "60% 40%" },
  partner: { src: "/hero/page-partner.webp", pos: "55% 50%" },
  leadership: { src: "/hero/page-leadership.webp", pos: "65% 30%" },
  roadmap: { src: "/hero/hero-children.webp", pos: "60% 40%" },
  contact: { src: "/hero/page-contact.webp", pos: "65% 40%" },
  donate: { src: "/hero/hero-woman.webp", pos: "65% 35%" },
  learn: { src: "/hero/page-learn.webp", pos: "60% 35%" },
  default: { src: "/hero/hero-headphones.webp", pos: "65% 35%" },
};

export default function PageHero({
  eyebrow,
  title,
  intro,
  image = "default",
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  image?: string;
  children?: ReactNode;
}) {
  const photo = photos[image] ?? photos.default;
  return (
    <div className="on-navy relative isolate flex min-h-[62svh] items-center overflow-hidden bg-navy sm:min-h-[70svh]">
      {/* background photo (decorative), zooming in slowly */}
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        <Image
          src={photo.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="animate-zoom-in object-cover"
          style={{ objectPosition: photo.pos, animationDuration: "24s" }}
        />
      </div>
      {/* navy veil keeps the text readable */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/70 to-navy/10" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/70 via-transparent to-navy/30" aria-hidden="true" />
      <HeroNetwork />

      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.02] text-snow sm:text-6xl lg:text-7xl">{title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-snow/90 sm:text-xl">{intro}</p>
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  );
}
