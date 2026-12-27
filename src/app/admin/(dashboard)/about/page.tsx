import { createClient } from "@/lib/supabase/server";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import AboutManager from "./timeline/timeline-form";

export default async function AdminAboutPage() {
  const supabase = await createClient();
  const [{ data: image }, { data: entries, error }] = await Promise.all([
    supabase.from("about_image").select("id, image_url").maybeSingle(),
    supabase
      .from("timeline_entries")
      .select("id, year, title, body, image_url")
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <div>
      <AdminPageHeader title="About page" description="The About photo and the History & Heritage timeline." />
      {error && <p className="mb-4 bg-red-50 px-3 py-2 text-sm text-red-700">{error.message}</p>}
      <AboutManager image={image} entries={entries ?? []} />
    </div>
  );
}
