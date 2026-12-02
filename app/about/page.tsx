import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import SectionHeading from "@/components/SectionHeading";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import FeatureTile from "@/components/FeatureTile";
import Icon from "@/components/Icon";
import PartnerCtaBand from "@/components/PartnerCtaBand";
import { about, aboutAudiences, aboutExplore, heroSlides } from "@/lib/site-data";

const photo = heroSlides.find((s) => s.src.includes("couple")) ?? heroSlides[0];

export const metadata: Metadata = {
  title: about.meta.title,
  description: about.meta.description,
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero {...about.hero} image="about" />

      <Section>
        <SectionHeading title={about.summaryTitle} />
        <div className="mt-6 max-w-3xl space-y-5 text-lg leading-relaxed text-black/80">
          {about.summary.map((p) => (
            <p key={p.slice(0, 30)}>{p}</p>
          ))}
        </div>
      </Section>

      <Section tone="tint">
        <SectionHeading eyebrow="Who we serve" title="Built for the people who build the future" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {aboutAudiences.map((a) => (
            <div
              key={a.title}
              className="group relative h-full overflow-hidden rounded-tile border border-black/10 bg-white p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent/10 transition-transform duration-500 group-hover:scale-150" aria-hidden="true" />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-card bg-navy text-snow transition-colors duration-300 group-hover:bg-accent group-hover:text-navy">
                <Icon name={a.icon} />
              </span>
              <h3 className="relative mt-6 text-2xl font-semibold text-brand">{a.title}</h3>
              <p className="relative mt-2 leading-relaxed text-black/70">{a.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title={about.backgroundTitle} />
            <div className="mt-6 space-y-5 leading-relaxed text-black/80">
              {about.background.map((p) => (
                <p key={p.slice(0, 30)}>{p}</p>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -bottom-4 -right-4 h-full w-full rounded-tile border-2 border-accent" aria-hidden="true" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-tile shadow-lift">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" style={{ objectPosition: photo.pos }} />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-5 bottom-5 rounded-card bg-navy/85 p-4 text-snow backdrop-blur">
                <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-accent">
                  <MapPin className="h-4 w-4" aria-hidden="true" /> Maiduguri, Borno State
                </p>
                <p className="mt-1 font-heading text-2xl">Serving Nigeria, expanding across Africa</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="dark">
        <div className="grid gap-6 md:grid-cols-2">
          {[about.vision, about.mission].map((x) => (
            <div key={x.label} className="rounded-tile bg-snow/10 p-8">
              <p className="text-sm font-semibold uppercase tracking-wider text-snow">
                <span className="mr-2 inline-block h-1.5 w-6 rounded-full bg-accent align-middle" aria-hidden="true" />
                {x.label}
              </p>
              <p className="mt-4 font-heading text-3xl leading-snug text-snow sm:text-4xl">{x.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Values" title={about.valuesTitle} intro={about.valuesIntro} />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {about.values.map((v) => (
            <FeatureTile key={v.title} {...v} />
          ))}
        </div>
      </Section>

      <Section tone="tint">
        <SectionHeading eyebrow="Explore" title="Get to know MAMREX HUB" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {aboutExplore.map((x) => (
            <Link
              key={x.href}
              href={x.href}
              className="group flex h-full flex-col rounded-tile bg-navy p-7 text-snow shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-card bg-accent text-navy">
                <Icon name={x.icon} />
              </span>
              <h3 className="mt-6 text-2xl font-semibold text-snow">{x.title}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-snow/80">{x.text}</p>
              <span className="mt-5 inline-flex items-center gap-2 font-semibold text-accent">
                {x.cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <PartnerCtaBand />
    </>
  );
}
