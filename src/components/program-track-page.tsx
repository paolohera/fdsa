import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import ScrollReveal from "@/components/scroll-reveal";
import ScrollStagger from "@/components/scroll-stagger";
import ProgramCard from "@/components/program-card";
import { getProgramContent } from "@/lib/program-content";
import type { Program } from "@/lib/program-data";

export default async function ProgramTrackPage({
  eyebrow,
  title,
  intro,
  programs: defaultPrograms,
  requirementGroups: defaultGroups,
  trackSlug,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  programs: Program[];
  requirementGroups: { label: string; items: string[] }[];
  trackSlug: string;
}) {
  const content = await Promise.all(
    defaultPrograms.map((p) => getProgramContent(p, eyebrow, defaultGroups))
  );
  const programs = content.map((c) => c.program);
  // The track's requirement list follows its first program.
  const requirementGroups = content[0]?.requirementGroups ?? defaultGroups;

  return (
    <div>
      <section className="relative overflow-hidden bg-ink">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/programs-hero.jpg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/90 via-ink/80 to-ink/95" />

        <ScrollReveal className="relative mx-auto max-w-3xl px-6 pt-28 pb-16 text-center sm:pt-32 sm:pb-20 lg:pt-40">
          <Link
            href="/programs"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-parchment/60 transition hover:text-parchment"
          >
            <ArrowLeft size={14} />
            All Programs
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brass" style={{ fontFamily: "var(--font-display)" }}>
            {eyebrow}
          </p>
          <h1 className="mt-2 text-4xl text-parchment" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-parchment/70">{intro}</p>
        </ScrollReveal>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="space-y-16">
          {programs.map((program) => (
            <ScrollReveal key={program.code}>
              <div className="space-y-3">
                <ProgramCard program={program} trackSlug={trackSlug} />
                <div className="text-right">
                  <Link
                    href={`/programs/${trackSlug}/${program.code.toLowerCase()}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-brass hover:underline"
                  >
                    View {program.code} dedicated page →
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="border-t border-ink/10 bg-paper">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <ScrollReveal>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brass" style={{ fontFamily: "var(--font-display)" }}>
              Admissions
            </p>
            <h2 className="mt-2 text-2xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
              Requirements
            </h2>
          </ScrollReveal>

          <ScrollStagger className="mt-8 grid gap-6 sm:grid-cols-2">
            {requirementGroups.map((group) => (
              <div key={group.label} className="border border-ink/15 bg-parchment/30 p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">
                  {group.label}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm leading-6 text-charcoal/75">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-brass" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </ScrollStagger>

          <div className="mt-10 text-center">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 border border-ink px-6 py-3 text-sm font-medium text-ink transition hover:bg-ink hover:text-parchment"
            >
              Ask About Enrollment
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}