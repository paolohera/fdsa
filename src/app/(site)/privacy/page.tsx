import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "How Flight Dynamics School of Aeronautics handles information sent through this website.",
};

// DRAFT: have the school's data protection officer review this before it goes live.
const sections = [
  { title: "What we collect", text: "The details you send through our forms and chat, such as your name, email address, phone number, chosen program and message." },
  { title: "Why we collect it", text: "To answer your questions and to process your pre-enrollment." },
  { title: "Services we use", text: "This website uses outside service providers to store submissions, host the site and block automated abuse. They process information on our behalf." },
  { title: "Your rights", text: "Under the Data Privacy Act of 2012 (Republic Act No. 10173), you may ask to see, correct or delete your personal information, or object to how it is used." },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 pb-20 pt-36 lg:pt-48">
      <h1 className="text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>Privacy Notice</h1>
      {sections.map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-lg text-ink" style={{ fontFamily: "var(--font-display)" }}>{section.title}</h2>
          <p className="mt-2 text-sm leading-7 text-charcoal/80">{section.text}</p>
        </section>
      ))}
      <section className="mt-8">
        <h2 className="text-lg text-ink" style={{ fontFamily: "var(--font-display)" }}>Contact us</h2>
        <p className="mt-2 text-sm leading-7 text-charcoal/80">
          Send privacy requests through our <Link href="/contact" className="text-brass underline">contact page</Link>.
        </p>
      </section>
    </div>
  );
}
