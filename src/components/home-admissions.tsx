import Link from "next/link";
import ScrollStagger from "@/components/scroll-stagger";

const display = { fontFamily: "var(--font-display)" };
const eyebrow = "text-xs font-semibold uppercase tracking-[0.3em] text-brass";

const reasons = [
  { title: "Government Approved", text: "Programs approved by CHED, CAAP or DepEd." },
  { title: "Since 1988", text: "Preparing Filipinos for careers in aviation for more than three decades." },
  { title: "Near the Airport", text: "A campus near Mactan-Cebu International Airport." },
  { title: "Hands-On Training", text: "Hangar and laboratory learning alongside classroom study." },
];

const steps = [
  { title: "Pre-enroll online", text: "Choose a program and send your details." },
  { title: "Wait for our reply", text: "Our admissions team will reach out." },
  { title: "Visit the campus", text: "Bring your requirements and complete your enrollment in person." },
];

export default function HomeAdmissions() {
  return (
    <>
      <section className="mx-auto max-w-5xl px-6 py-16" aria-labelledby="why-heading">
        <p className={eyebrow} style={display}>Why FDSA</p>
        <h2 id="why-heading" className="mt-1 text-2xl text-ink" style={display}>Built for Aviation Careers</h2>
        <ScrollStagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => (
            <div key={reason.title} className="border border-ink/10 border-t-4 border-t-brass bg-paper p-5">
              <h3 className="text-base text-ink" style={display}>{reason.title}</h3>
              <p className="mt-2 text-sm leading-6 text-charcoal/75">{reason.text}</p>
            </div>
          ))}
        </ScrollStagger>
      </section>

      <section id="admissions" className="scroll-mt-24 bg-ink" aria-labelledby="admissions-heading">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <p className={eyebrow} style={display}>Admissions</p>
          <h2 id="admissions-heading" className="mt-1 text-2xl text-parchment" style={display}>How to Enroll</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-parchment/20 pt-4">
                <span className="text-3xl text-brass" style={display}>{i + 1}</span>
                <h3 className="mt-2 text-sm font-semibold uppercase tracking-wide text-parchment">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-parchment/75">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm leading-6 text-parchment/75">
            Requirements are listed on each program’s page. For tuition and payment questions,{" "}
            <Link href="/contact" className="text-brass underline">contact us</Link> or visit the{" "}
            <Link href="/help-centre" className="text-brass underline">Help Centre</Link>.
          </p>
          <Link href="/programs" className="mt-6 inline-flex bg-brass px-7 py-3.5 text-xs font-semibold uppercase tracking-wide text-ink transition hover:bg-parchment">
            Choose a Program
          </Link>
        </div>
      </section>
    </>
  );
}
