import Link from "next/link";
import {
  Newspaper,
  GalleryHorizontal,
  Image as ImageIcon,
  Images,
  GraduationCap,
  Clock,
  Compass,
  Gem,
  Building2,
  Construction,
  Mail,
  MessageCircle,
  ClipboardCheck,
  Plus,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminPageHeader, AdminCard } from "@/components/admin/admin-ui";

const display = { fontFamily: "var(--font-display)" };
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass";

// Every editing tool, grouped by the part of the website it changes.
const sections = [
  {
    title: "Homepage",
    tools: [
      { label: "Hero Picture", hint: "Change the big homepage banner", href: "/admin/hero", icon: GalleryHorizontal },
      { label: "What We Offer", hint: "Edit the program cards", href: "/admin/what-we-offer", icon: GraduationCap },
      { label: "News & Events", hint: "Write and publish posts", href: "/admin/news", icon: Newspaper },
    ],
  },
  {
    title: "Programs & Campus",
    tools: [
      { label: "Program Content", hint: "Descriptions, careers, requirements", href: "/admin/program-content", icon: GraduationCap },
      { label: "Program Images", hint: "Photos for each program", href: "/admin/programs", icon: Images },
      { label: "Facilities", hint: "Campus facilities and galleries", href: "/admin/facilities", icon: Building2 },
    ],
  },
  {
    title: "About Page",
    tools: [
      { label: "About Image", hint: "Change the campus photo", href: "/admin/about", icon: ImageIcon },
      { label: "Timeline", hint: "School history entries", href: "/admin/about/timeline", icon: Clock },
      { label: "Vision & Mission", hint: "Edit both statements", href: "/admin/about/vision-mission", icon: Compass },
      { label: "Core Values", hint: "Edit the values list", href: "/admin/about/values", icon: Gem },
    ],
  },
  {
    title: "Site Settings",
    tools: [
      { label: "Development Notice", hint: "Turn the visitor popup on or off", href: "/admin/dev-notice", icon: Construction },
    ],
  },
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: newApplications },
    { count: unreadMessages },
    { count: unreadChats },
    { data: enrollments },
    { data: messages },
    { data: posts },
  ] = await Promise.all([
    supabase.from("enrollment_submissions").select("*", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("contact_messages").select("*", { count: "exact", head: true }).eq("read", false),
    supabase.from("chat_conversations").select("*", { count: "exact", head: true }).gt("unread_count", 0),
    supabase
      .from("enrollment_submissions")
      .select("id, program_name, data, submitted_at")
      .order("submitted_at", { ascending: false })
      .limit(5),
    supabase
      .from("contact_messages")
      .select("id, name, message, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("news_posts")
      .select("id, title, published, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const inbox = [
    { label: "New applications", count: newApplications ?? 0, href: "/admin/enrollment", icon: ClipboardCheck },
    { label: "Unread messages", count: unreadMessages ?? 0, href: "/admin/messages", icon: Mail },
    { label: "Unread chats", count: unreadChats ?? 0, href: "/admin/live-chat", icon: MessageCircle },
  ];

  const activity = [
    ...(enrollments ?? []).map((e) => ({
      key: `e-${e.id}`,
      title: "Enrollment application",
      detail: `${e.data?.full_name || e.data?.name || "New applicant"} — ${e.program_name ?? "General"}`,
      date: e.submitted_at as string,
      href: `/admin/enrollment/${e.id}`,
      icon: ClipboardCheck,
    })),
    ...(messages ?? []).map((m) => ({
      key: `m-${m.id}`,
      title: "Contact message",
      detail: `${m.name} — ${m.message}`,
      date: m.created_at as string,
      href: "/admin/messages",
      icon: Mail,
    })),
    ...(posts ?? []).map((p) => ({
      key: `p-${p.id}`,
      title: p.published ? "News post" : "News draft",
      detail: p.title as string,
      date: p.created_at as string,
      href: `/admin/news/${p.id}`,
      icon: Newspaper,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-10">
      <AdminPageHeader
        title="Dashboard"
        description="Check what needs a reply, then choose what to update."
        action={
          <Link href="/admin/news/new" className={`inline-flex items-center gap-2 bg-ink px-5 py-3 text-sm font-medium text-parchment hover:bg-brass hover:text-ink ${focusRing}`}>
            <Plus size={16} />
            New Post
          </Link>
        }
      />

      <section aria-labelledby="attention">
        <h2 id="attention" className="mb-4 text-xl text-ink" style={display}>Needs Your Attention</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {inbox.map(({ label, count, href, icon: Icon }) => (
            <Link key={href} href={href} className={focusRing}>
              <AdminCard className={`flex h-full items-center gap-4 border-l-4 p-5 hover:bg-ink/5 ${count > 0 ? "border-l-brass" : "border-l-ink/10"}`}>
                <Icon size={24} className="shrink-0 text-brass" aria-hidden />
                <div>
                  <p className="text-3xl leading-none text-ink" style={display}>{count}</p>
                  <p className="mt-1 text-sm text-charcoal/70">{label}</p>
                </div>
              </AdminCard>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="manage">
        <h2 id="manage" className="mb-4 text-xl text-ink" style={display}>Manage Your Website</h2>
        <div className="space-y-6">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-charcoal/70">{section.title}</h3>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {section.tools.map(({ label, hint, href, icon: Icon }) => (
                  <Link key={href} href={href} className={`group ${focusRing}`}>
                    <AdminCard className="flex h-full items-start gap-3 p-4 group-hover:border-brass group-hover:bg-ink/5">
                      <Icon size={20} className="mt-0.5 shrink-0 text-brass" aria-hidden />
                      <div>
                        <p className="text-sm font-semibold text-ink">{label}</p>
                        <p className="mt-1 text-xs leading-5 text-charcoal/70">{hint}</p>
                      </div>
                    </AdminCard>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent">
        <h2 id="recent" className="mb-4 text-xl text-ink" style={display}>Recent Activity</h2>
        <AdminCard className="divide-y divide-ink/10">
          {activity.length === 0 && <p className="p-5 text-sm text-charcoal/70">Nothing yet.</p>}
          {activity.map(({ key, title, detail, date, href, icon: Icon }) => (
            <Link key={key} href={href} className={`group flex items-center gap-4 p-4 hover:bg-ink/5 ${focusRing}`}>
              <Icon size={18} className="shrink-0 text-brass" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="truncate text-sm text-charcoal/70">{detail}</p>
              </div>
              <span className="shrink-0 text-xs text-charcoal/70">{formatDate(date)}</span>
              <ArrowRight size={15} className="shrink-0 text-charcoal/40" aria-hidden />
            </Link>
          ))}
        </AdminCard>
      </section>
    </div>
  );
}
