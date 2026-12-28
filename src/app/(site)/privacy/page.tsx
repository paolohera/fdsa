import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Flight Dynamics School of Aeronautics handles information sent through this website.",
};

// DRAFT: have the school's data protection officer review this before it goes live.
const sections = [
  { title: "Who we are", text: "Flight Dynamics School of Aeronautics, Inc. (FDSA) runs this website. This policy explains how we handle personal information collected through it." },
  { title: "What you give us", text: "Contact form: your name, email address and message. Pre-enrollment form: the details requested on the form, and your chosen program. Live chat: the name you enter and the messages you send." },
  { title: "What is collected automatically", text: "We use your IP address to limit repeated requests and to check that forms are sent by a person. The live chat saves a random visitor ID, your chat name and a conversation ID in your browser, so your chat can continue when you return." },
  { title: "Why we use it", text: "To answer your questions, process your pre-enrollment, contact you about your application, and protect the website from spam and abuse." },
  { title: "Who processes it", text: "Our service providers process information for us, including Supabase (database and storage), Upstash (request limiting), Cloudflare Turnstile (spam protection), Google Gmail (email notifications to our staff) and our website host. The map on our home page is provided by Google, which may collect information when it loads. Some of these providers may process information outside the Philippines." },
  { title: "Students under 18", text: "If you are under 18, please ask a parent or guardian before sending us your information." },
  { title: "Your rights", text: "Under the Data Privacy Act of 2012 (Republic Act No. 10173), you have rights including to be informed, to access and correct your personal information, to object to its processing, to ask for it to be erased or blocked, to data portability, and to claim damages. You may also file a complaint with the National Privacy Commission." },
  { title: "Changes to this policy", text: "We may update this policy. The date at the top shows the latest version." },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 pb-20 pt-36 lg:pt-48">
      <h1 className="text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>Privacy Policy</h1>
      <p className="mt-2 text-xs text-charcoal/60">Last updated: December 27, 2026</p>
      {sections.map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-lg text-ink" style={{ fontFamily: "var(--font-display)" }}>{section.title}</h2>
          <p className="mt-2 text-sm leading-7 text-charcoal/80">{section.text}</p>
        </section>
      ))}
      <section className="mt-8">
        <h2 className="text-lg text-ink" style={{ fontFamily: "var(--font-display)" }}>Contact us</h2>
        <p className="mt-2 text-sm leading-7 text-charcoal/80">
          Send privacy requests to <a href="mailto:flightdynamicsjdc@gmail.com" className="text-brass underline">flightdynamicsjdc@gmail.com</a>, call (032) 507 9887, or use our <Link href="/contact" className="text-brass underline">contact page</Link>.
        </p>
      </section>
    </div>
  );
}
