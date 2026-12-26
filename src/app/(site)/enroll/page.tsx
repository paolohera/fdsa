import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import EnrollmentForm from "./enrollment-form";
import ScrollReveal from "@/components/scroll-reveal";

export const metadata: Metadata = {
  title: "Pre-Enrollment",
  description: "Pre-enroll online at Flight Dynamics School of Aeronautics, then complete your enrollment on campus.",
  alternates: { canonical: "/enroll" },
};

export default async function EnrollPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string; name?: string; track?: string }>;
}) {
  const { program, name, track } = await searchParams;
  const supabase = await createClient();

  const { data: fields } = await supabase
    .from("enrollment_fields")
    .select("id, label, field_key, field_type, options, required")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <section className="relative overflow-hidden bg-ink">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/programs-hero.jpg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/90 via-ink/80 to-ink/95" />

        <ScrollReveal className="relative mx-auto max-w-3xl px-6 pt-28 pb-16 text-center sm:pt-32 sm:pb-20 lg:pt-40">
          <p
            className="text-xs font-semibold uppercase tracking-[0.3em] text-brass"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Admissions
          </p>
          <h1
            className="mt-2 text-4xl text-parchment"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Pre-Enrollment
          </h1>
          {name && (
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-parchment/70">
              Pre-enrolling for <span className="font-semibold text-brass">{name}</span>
            </p>
          )}
        </ScrollReveal>
      </section>

      <section className="mx-auto grid max-w-5xl items-start gap-8 px-6 py-16 lg:grid-cols-[2fr_3fr]">
        <aside className="border border-ink/15 border-t-4 border-t-brass bg-paper p-6 sm:p-8">
          <h2 className="text-2xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
            How It Works
          </h2>
          <p className="mt-3 text-sm leading-6 text-charcoal/80">
            This form is a pre-enrollment only. It does not enroll you yet.
          </p>
          <ol className="mt-5 space-y-4">
            {[
              ["Pre-enroll online", "Fill in and submit this form."],
              ["Wait for our reply", "Our admissions team will reach out."],
              ["Visit the campus", "Bring your requirements and complete your enrollment in person."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-ink text-xs font-semibold text-parchment">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{title}</p>
                  <p className="text-sm leading-6 text-charcoal/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 border-t border-ink/10 pt-4 text-sm leading-6 text-charcoal/80">
            The Runway Building, Pak-Pakan Rd, Lapu-Lapu City, Cebu
          </p>
        </aside>
        <EnrollmentForm
          fields={fields ?? []}
          programCode={program ?? null}
          programName={name ?? null}
          track={track ?? null}
        />
      </section>
    </div>
  );
}