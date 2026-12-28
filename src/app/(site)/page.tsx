import Image from "next/image";
import Link from "next/link";
import { createStaticClient } from "@/lib/supabase/server-static";
import HeroSection from "@/components/hero-section";
import HomeAdmissions from "@/components/home-admissions";
import ScrollReveal from "@/components/scroll-reveal";
import ScrollStagger from "@/components/scroll-stagger";
import NewsCard from "@/components/news-card";
import NewsCoverflow from "@/components/news-coverflow";
import FeaturedProgramCarousel from "@/components/featured-program-carousel";
import { sortByPriority } from "@/lib/news-priority";

export const revalidate = 60; // re-check for new published posts every 60s

export default async function HomePage() {
  // Public data only, so use the cookie-free client: it lets this page be cached.
  const supabase = await createStaticClient();

  // Run all queries at the same time instead of one after another.
  const [
    // Pinned/featured posts — shown in the coverflow at the top of the section.
    { data: highlightedPosts },
    // Everything else — shown in the bento grid below the coverflow.
    { data: normalPosts },
    { data: aboutImage },
    { data: heroImage },
    // "What We Offer" homepage cards — admin-managed via /admin/what-we-offer.
    // The featured program (if any) is fetched separately, with its gallery,
    // to power the big carousel above the list.
    { data: featuredProgramData },
    // The rest of the cards — the featured one is excluded so it doesn't
    // appear twice.
    { data: featuredProgramsData },
  ] = await Promise.all([
    supabase
      .from("news_posts")
      .select("id, title, slug, body, created_at, image_url, location, priority")
      .eq("published", true)
      .in("priority", ["pinned", "featured"])
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("news_posts")
      .select("id, title, slug, body, created_at, image_url, location, priority")
      .eq("published", true)
      .eq("priority", "normal")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("about_image").select("image_url").maybeSingle(),
    supabase.from("hero_image").select("image_url").maybeSingle(),
    supabase
      .from("homepage_programs")
      .select(
        "code, track, name, description, image_url, link_href, homepage_program_images(image_url, sort_order)"
      )
      .eq("is_featured", true)
      .maybeSingle(),
    supabase
      .from("homepage_programs")
      .select("id, code, track, name, description, image_url, link_href")
      .eq("is_featured", false)
      .order("sort_order", { ascending: true }),
  ]);

  const highlighted = highlightedPosts ? sortByPriority(highlightedPosts) : [];
  const normal = normalPosts ?? [];

  const featuredProgram = featuredProgramData
    ? {
        ...featuredProgramData,
        galleryImages: (featuredProgramData.homepage_program_images ?? [])
          .slice()
          .sort((a, b) => a.sort_order - b.sort_order),
      }
    : null;

  const featuredPrograms = featuredProgramsData ?? [];

  return (
    <div>
      {/* Hero */}
      <HeroSection imageUrl={heroImage?.image_url} />

      {/* About preview */}
      <section className="border-y border-ink/10 bg-paper" aria-labelledby="about-heading">
        <div className="mx-auto grid max-w-5xl gap-12 px-6 py-20 sm:grid-cols-2 sm:items-center sm:gap-16">
          <ScrollReveal x={-60} y={0}>
            <div className="relative">
              {/* Corner brackets — an instrument-panel framing device that nods
                  to the aviation subject without leaning on a stock icon. */}
              <span className="pointer-events-none absolute -left-3 -top-3 h-8 w-8 border-l-2 border-t-2 border-brass sm:-left-4 sm:-top-4" />
              <span className="pointer-events-none absolute -bottom-3 -right-3 h-8 w-8 border-b-2 border-r-2 border-brass sm:-bottom-4 sm:-right-4" />

              {aboutImage ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink/5">
                  <Image
                    src={aboutImage.image_url}
                    alt="FDSA campus near Mactan-Cebu International Airport"
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.02]"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 border border-dashed border-ink/25 bg-ink/5 text-center">
                  <span className="text-xs uppercase tracking-widest text-charcoal/40">
                    Student photo placeholder
                  </span>
                  <span className="text-[11px] text-charcoal/30">
                    Add one from /admin/about
                  </span>
                </div>
              )}

              {/* Founding-year badge — a stamped ID-tag treatment echoing the
                  brass/ink crest elsewhere on the site. Now a meaningful story anchor. */}
              <div
                className="absolute -bottom-6 -right-2 flex h-28 w-28 rotate-[-6deg] flex-col items-center justify-center rounded-full border-2 border-brass bg-ink text-center shadow-xl sm:-right-6"
                aria-label="Established 1988 — aviation education for more than three decades"
              >
                <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-brass">
                  Est.
                </span>
                <span
                  className="text-2xl leading-none text-parchment"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  1988
                </span>
                <span className="text-[9px] font-medium uppercase tracking-[0.1em] text-brass/70">
                  Established
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal x={60} y={0} delay={0.15}>
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.3em] text-brass"
                style={{ fontFamily: "var(--font-display)" }}
              >
                About FDSA
              </p>
              <h3 id="about-heading"
                className="mt-2 text-4xl leading-tight text-ink sm:text-5xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                An aviation legacy
                <br />
                <span className="text-brass">that began in 1988.</span>
              </h3>
              <p className="mt-5 text-sm leading-8 text-charcoal/80">
                Before today&apos;s aviation professionals stepped into the industry,
                many first stepped into a classroom, a hangar, or a training environment
                where their journey began.
              </p>
              <p className="mt-4 text-sm leading-8 text-charcoal/80">
                Founded in 1988, FDSA began with a vision to prepare Filipinos for
                meaningful careers in aviation. From its early beginnings in Manila
                to its campus near Mactan-Cebu International Airport, that mission has
                continued to evolve with the industry.
              </p>
              <p className="mt-4 text-sm leading-8 text-charcoal/80">
                Today, FDSA brings together education, discipline, technical training,
                and an understanding of the aviation environment to help students take
                their first confident steps toward the industry.
              </p>

              <Link
                href="/about"
                className="group mt-8 inline-flex items-center gap-2 border border-ink px-6 py-3.5 text-sm font-medium text-ink transition hover:bg-ink hover:text-parchment"
              >
                Discover Our Story
                <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* What we offer */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <ScrollReveal>
          <div className="border-b border-ink/20 pb-3">
            <p
              className="text-xs font-semibold uppercase tracking-[0.3em] text-brass"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Academics
            </p>
            <h3
              className="mt-1 text-2xl text-ink"
              style={{ fontFamily: "var(--font-display)" }}
            >
              What We Offer
            </h3>
          </div>
        </ScrollReveal>

        {featuredProgram && (
          <div className="mt-10">
            <FeaturedProgramCarousel
              program={featuredProgram}
              galleryImages={featuredProgram.galleryImages}
            />
          </div>
        )}

        {featuredPrograms.length === 0 && !featuredProgram ? (
          <p className="mt-8 text-sm text-charcoal/60">
            No programs added yet. Add one from /admin/what-we-offer.
          </p>
        ) : (
          <ScrollStagger className="divide-y divide-ink/10">
            {featuredPrograms.map((program) => (
              <Link
                key={program.id}
                href={program.link_href || "/programs"}
                className="group -mx-4 grid grid-cols-1 gap-4 px-4 py-9 transition hover:bg-ink/[0.03] sm:grid-cols-12 sm:items-center sm:gap-6"
              >
                <div className="sm:col-span-3">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink/5">
                    {program.image_url ? (
                      <Image
                        src={program.image_url}
                        alt={program.name}
                        fill
                        sizes="(min-width: 640px) 240px, 100vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 border border-dashed border-ink/25 text-center">
                        <span className="text-[10px] uppercase tracking-widest text-charcoal/40">
                          Photo placeholder
                        </span>
                        <span className="text-[9px] text-charcoal/30">{program.code}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-brass">
                    {program.track}
                  </p>
                  <p
                    className="mt-1 text-3xl leading-none text-ink transition-colors group-hover:text-brass sm:text-4xl"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {program.code}
                  </p>
                </div>

                <div className="sm:col-span-4">
                  <h4
                    className="text-lg leading-snug text-ink"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {program.name}
                  </h4>
                  <p className="mt-1.5 text-sm leading-6 text-charcoal/70">
                    {program.description}
                  </p>
                </div>

                <div className="sm:col-span-2 sm:text-right">
                  <span className="inline-flex items-center gap-1.5 text-sm text-ink transition-all group-hover:gap-2.5 group-hover:text-brass">
                    Learn more
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            ))}
          </ScrollStagger>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/programs"
            className="group inline-flex items-center gap-2 border border-ink px-6 py-3 text-sm font-medium text-ink transition hover:bg-ink hover:text-parchment"
          >
            View More Programs
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </section>

      <HomeAdmissions />

      {/* Latest news — coverflow for pinned/featured, bento grid for the rest */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <ScrollReveal>
          <div className="flex items-baseline justify-between border-b border-ink/20 pb-3">
            <h3
              className="text-2xl text-ink"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Latest News
            </h3>
            <Link href="/news" className="text-sm text-brass hover:underline">
              View all &rarr;
            </Link>
          </div>
        </ScrollReveal>

        {highlighted.length === 0 && normal.length === 0 && (
          <p className="mt-8 text-sm text-charcoal/60">
            No news posted yet. Check back soon.
          </p>
        )}

        {highlighted.length > 0 && (
          <div className="mt-8">
            <NewsCoverflow
              slides={highlighted.map((post) => ({
                slug: post.slug,
                title: post.title,
                imageUrl: post.image_url,
              }))}
            />
          </div>
        )}

        {normal.length > 0 && (
          <ScrollStagger className="mt-10 grid grid-cols-1 gap-4 sm:grid-flow-row-dense sm:grid-cols-3 sm:auto-rows-[220px]">
            {normal.map((post) => (
              <NewsCard
                key={post.id}
                slug={post.slug}
                title={post.title}
                body={post.body}
                createdAt={post.created_at}
                imageUrl={post.image_url}
                location={post.location}
                featured={false}
              />
            ))}
          </ScrollStagger>
        )}
      </section>

      {/* Find us */}
      <section className="border-t border-ink/10 bg-paper">
        <ScrollReveal className="mx-auto max-w-5xl px-6 py-16" y={50}>
          <div className="flex items-baseline justify-between border-b border-ink/20 pb-3">
            <h3
              className="text-2xl text-ink"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Find Us
            </h3>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=10.2903054,123.9651446"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-brass hover:underline"
            >
              Get directions &rarr;
            </a>
          </div>

          <div className="mt-6 grid gap-8 sm:grid-cols-5">
            <div className="overflow-hidden border border-ink/15 sm:col-span-3">
              <iframe
                title="FDSA campus location"
                src="https://www.google.com/maps/embed?pb=!4v1785888596261!6m8!1m7!1sbQ3j0vlAK09sSCKzu0dtXw!2m2!1d10.29024304800096!2d123.965358500781!3f299.6511160914959!4f-1.0900429119214152!5f0.7820865974627469"
                width="100%"
                height="360"
                style={{ border: 0, display: "block" }}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; gyroscope; magnetometer"
                allowFullScreen
              />
            </div>

            <div className="sm:col-span-2">
              <p
                className="text-xs font-semibold uppercase tracking-wide text-brass"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Campus Address
              </p>
              <p className="mt-1 text-sm leading-6 text-charcoal/80">
                The Runway Building, Pak-Pakan Rd
                <br />
                Lapu-Lapu City, Cebu, Philippines
              </p>

              <p
                className="mt-6 text-xs font-semibold uppercase tracking-wide text-brass"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Phone
              </p>
              <p className="mt-1 text-sm text-charcoal/80">(032) 507 9887</p>

              <p
                className="mt-6 text-xs font-semibold uppercase tracking-wide text-brass"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Office Hours
              </p>
              <p className="mt-1 text-sm leading-6 text-charcoal/80">
                Monday &ndash; Friday, 8:00 AM &ndash; 5:00 PM
                <br />
                Closed Saturday &amp; Sunday
              </p>

              <a
                href="https://www.google.com/maps/dir/?api=1&destination=10.2903054,123.9651446"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-block border border-ink px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-ink hover:text-parchment"
              >
                Get directions
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}