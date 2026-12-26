import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Award, CheckCircle2, Clock, GraduationCap } from "lucide-react";
import OutcomeCarousel from "@/components/outcome-carousel";
import ScrollReveal from "@/components/scroll-reveal";
import ScrollStagger from "@/components/scroll-stagger";
import { createStaticClient } from "@/lib/supabase/server-static";
import { getProgramContent } from "@/lib/program-content";
import type { Program } from "@/lib/program-data";

const display = { fontFamily: "var(--font-display)" };
const eyebrowClass = "text-xs font-semibold uppercase tracking-[0.3em] text-brass";

export default async function ProgramDetailPage({
  eyebrow: defaultRecognition,
  program: defaultProgram,
  requirementGroups: defaultGroups,
  trackSlug,
  trackHref,
  trackTitle,
}: {
  eyebrow: string;
  program: Program;
  requirementGroups: { label: string; items: string[] }[];
  trackSlug: string;
  trackHref: string;
  trackTitle: string;
}) {
  const {
    program,
    recognition: eyebrow,
    requirementGroups,
    outcomePhotos,
    trainingTitle,
    trainingPhotos,
  } = await getProgramContent(defaultProgram, defaultRecognition, defaultGroups);
  const supabase = await createStaticClient();
  const [{ data: programImage }, { data: facilities }] = await Promise.all([
    supabase
      .from("program_images")
      .select("image_url")
      .eq("program_code", program.code)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("facilities")
      .select("title, slug, cover_image")
      .eq("is_published", true)
      .not("cover_image", "is", null)
      .order("display_order", { ascending: true })
      .limit(3),
  ]);

  const heroImage = programImage?.image_url || "/bg.png";
  // The program's own training photos, or published facility photos until some are added.
  const training: { src: string; title: string | null; href: string | null }[] =
    trainingPhotos.length > 0
      ? trainingPhotos.map((src) => ({ src, title: null, href: null }))
      : (facilities ?? []).map((f) => ({
          src: f.cover_image as string,
          title: f.title as string,
          href: `/facilities/${f.slug}`,
        }));
  const enrollHref = `/enroll?program=${encodeURIComponent(program.code)}&name=${encodeURIComponent(program.name)}&track=${encodeURIComponent(trackSlug)}`;
  // Placeholder "TODO" lines are never shown to visitors.
  const curriculum = program.curriculum.filter((item) => !item.startsWith("TODO"));

  const facts = [
    { icon: Clock, label: "Duration", value: program.duration },
    { icon: GraduationCap, label: "Program Code", value: program.code },
    { icon: Award, label: "Recognition", value: eyebrow },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[520px] items-end overflow-hidden bg-ink lg:min-h-[720px]">
        {/* Phones and tablets: photo fills the header. Desktop: a portrait frame on the
            right, so faces aren't cropped by the wide screen. */}
        <div className="absolute inset-0 lg:left-auto lg:right-[max(0px,calc(50%-34rem))] lg:top-[80px] lg:aspect-[3/4] lg:[mask-image:linear-gradient(to_right,transparent,black_22%,black_78%,transparent)]">
          <Image
            src={heroImage}
            alt={program.name}
            fill
            sizes="(min-width: 1024px) 520px, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover object-top"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30 lg:via-transparent lg:to-transparent" />
        <div className="relative mx-auto w-full max-w-5xl px-6 pt-32 pb-24">
          <Link
            href="/programs"
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-parchment/70 transition hover:text-parchment"
          >
            <ArrowLeft size={14} />
            All Programs
          </Link>
          <h1 className="max-w-3xl text-4xl leading-tight text-parchment sm:text-5xl lg:max-w-[34rem]" style={display}>
            {program.name}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-parchment/85">{program.description}</p>
          <Link
            href={enrollHref}
            className="mt-7 inline-flex bg-brass px-7 py-3.5 text-xs font-semibold uppercase tracking-wide text-ink transition hover:bg-parchment"
          >
            Pre-Enroll Now
          </Link>
        </div>
      </section>

      {/* Quick facts, overlapping the hero */}
      <div className="relative z-10 mx-auto -mt-10 max-w-5xl px-6">
        <dl className="grid border border-ink/10 bg-paper shadow-lg sm:grid-cols-3">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 border-ink/10 p-5 not-last:border-b sm:not-last:border-b-0 sm:not-last:border-r">
              <Icon size={20} className="mt-0.5 shrink-0 text-brass" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal/50">{label}</dt>
                <dd className="mt-1 text-sm leading-6 text-ink">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      {/* Careers, image beside text */}
      <section className="mx-auto grid max-w-5xl items-center gap-12 px-6 py-20 md:grid-cols-2">
        <ScrollReveal x={-40} y={0}>
          <OutcomeCarousel
            photos={outcomePhotos.length > 0 ? outcomePhotos : ["/bg.png"]}
            alt={`${program.name} photo`}
          />
        </ScrollReveal>
        <ScrollReveal x={40} y={0}>
          <div>
            <p className={eyebrowClass} style={display}>Your Future</p>
            <h2 className="mt-2 text-3xl text-ink" style={display}>Career Outcomes</h2>
            <ul className="mt-6 space-y-3">
              {program.outcomes.map((item) => (
                <li key={item} className="flex items-start gap-3 border-b border-ink/10 pb-3 text-sm leading-6 text-charcoal/80">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-brass" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </section>

      {curriculum.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 pb-20">
          <p className={eyebrowClass} style={display}>What You’ll Study</p>
          <h2 className="mt-2 text-3xl text-ink" style={display}>Curriculum Highlights</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {curriculum.map((item) => (
              <li key={item} className="border border-ink/10 bg-paper p-4 text-sm text-charcoal/80">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Hands-on training photos */}
      {training.length > 0 && (
        <section className="bg-ink">
          <div className="mx-auto max-w-5xl px-6 py-16">
            <p className={eyebrowClass} style={display}>Hands-On Training</p>
            <h2 className="mt-2 text-3xl text-parchment" style={display}>{trainingTitle}</h2>
            <ScrollStagger className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {training.map((item, i) => {
                const picture = (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.src}
                      alt={item.title ?? `${program.name} training photo ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    {item.title && (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12 text-sm text-parchment" style={display}>
                        {item.title}
                      </span>
                    )}
                  </>
                );
                const frame = "group relative block aspect-[4/3] overflow-hidden";
                return item.href ? (
                  <Link key={item.src} href={item.href} className={frame}>{picture}</Link>
                ) : (
                  <div key={item.src} className={frame}>{picture}</div>
                );
              })}
            </ScrollStagger>
          </div>
        </section>
      )}

      {/* Admissions */}
      <section className="bg-paper">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className={eyebrowClass} style={display}>Admissions</p>
          <h2 className="mt-2 text-3xl text-ink" style={display}>Requirements</h2>

          <ScrollStagger className="mt-8 grid gap-6 sm:grid-cols-2">
            {requirementGroups.map((group) => (
              <div key={group.label} className="border border-ink/15 border-t-4 border-t-brass bg-parchment/30 p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">{group.label}</h3>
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

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link
              href={enrollHref}
              className="bg-ink px-7 py-3.5 text-sm font-medium text-parchment transition hover:bg-brass hover:text-ink"
            >
              Pre-Enroll Now
            </Link>
            <Link
              href="/contact"
              className="border border-ink px-7 py-3.5 text-sm font-medium text-ink transition hover:bg-ink hover:text-parchment"
            >
              Ask About Enrollment
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
