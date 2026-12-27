import Link from "next/link";
import { notFound } from "next/navigation";
import ScrollReveal from "@/components/scroll-reveal";
import { createClient } from "@/lib/supabase/server";
import { createStaticClient } from "@/lib/supabase/server-static";
import { GalleryViewer } from "@/components/facility-gallery-viewer";

export async function generateStaticParams() {
  const supabase = await createStaticClient();
  const { data: facilities } = await supabase
    .from("facilities")
    .select("slug")
    .eq("is_published", true);
  return (facilities ?? []).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: facility } = await supabase
    .from("facilities")
    .select("title, short_description")
    .eq("slug", slug)
    .single();
  if (!facility) return {};
  return {
    title: `${facility.title} | FDSA Facilities`,
    description: facility.short_description || `Explore ${facility.title} at FDSA's Mactan-Cebu campus`,
  };
}

export default async function FacilityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: facility } = await supabase
    .from("facilities")
    .select(`
      id,
      title,
      slug,
      short_description,
      full_description,
      cover_image,
      facility_images (
        id,
        image_url,
        alt_text,
        is_cover,
        display_order
      )
    `)
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!facility) {
    notFound();
  }

  const galleryOnlyImages = (facility.facility_images ?? [])
    .sort((a, b) => a.display_order - b.display_order)
    .map((img) => ({
      id: img.id,
      image_url: img.image_url,
      alt_text: img.alt_text,
    }));

  const coverImage = facility.cover_image || galleryOnlyImages[0]?.image_url;

  // One unified image list: cover first, then the rest, no duplicates.
  const allImages = coverImage
    ? [
        {
          id: `cover-${facility.id}`,
          image_url: coverImage,
          alt_text: facility.title,
        },
        ...galleryOnlyImages.filter((img) => img.image_url !== coverImage),
      ]
    : galleryOnlyImages;

  // Intro (hero) uses the short blurb; if there isn't one, fall back to
  // full_description — but then the About section below should NOT repeat it.
  const introText = facility.short_description || facility.full_description;
  const aboutText = facility.full_description;
  const showAboutSection = Boolean(aboutText) && aboutText !== introText;

  // A long description with no line breaks is split into short paragraphs so it reads easily.
  let paragraphs: string[] = (aboutText ?? "").split(/\n+/).filter((p: string) => p.trim());
  if (paragraphs.length === 1 && paragraphs[0].length > 500) {
    const sentences = paragraphs[0].split(/(?<=[.!?])\s+(?=[A-Z])/);
    paragraphs = [];
    for (let i = 0; i < sentences.length; i += 3) {
      paragraphs.push(sentences.slice(i, i + 3).join(" "));
    }
  }

  return (
    <div>
      <section className="bg-ink">
        <div className="mx-auto max-w-[1500px] px-6 pt-28 pb-12 sm:pt-32 lg:px-10 lg:pt-44 lg:pb-16">
          <Link
            href="/facilities"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-parchment/70 transition hover:text-parchment"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            All Facilities
          </Link>

          <ScrollReveal className="mt-6 grid items-end gap-6 lg:grid-cols-2 lg:gap-16">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.3em] text-brass"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Campus
              </p>
              <h1
                className="mt-2 text-4xl leading-tight text-parchment lg:text-5xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {facility.title}
              </h1>
            </div>
            {introText && (
              <p className="border-l-2 border-brass pl-5 text-base leading-8 text-parchment/80">
                {introText}
              </p>
            )}
          </ScrollReveal>
        </div>
      </section>

      <section
        className={`mx-auto grid items-start gap-10 px-6 py-12 lg:px-10 lg:py-16 ${
          showAboutSection ? "max-w-[1500px] lg:grid-cols-[3fr_2fr]" : "max-w-5xl"
        }`}
      >
        <ScrollReveal className="min-w-0">
          <GalleryViewer images={allImages} facilityTitle={facility.title} />
        </ScrollReveal>

        {showAboutSection && (
          <ScrollReveal delay={0.1}>
            <div className="border border-ink/10 border-t-4 border-t-brass bg-paper p-6 sm:p-8">
              <h2 className="text-2xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
                About This Facility
              </h2>
              <div className="mt-5 space-y-4">
                {paragraphs.map((text, i) => (
                  <p key={i} className="text-sm leading-7 text-charcoal/85">{text}</p>
                ))}
              </div>
              <Link
                href="/programs"
                className="mt-7 inline-flex bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-wide text-parchment transition hover:bg-brass hover:text-ink"
              >
                Explore Programs
              </Link>
            </div>
          </ScrollReveal>
        )}
      </section>
    </div>
  );
}