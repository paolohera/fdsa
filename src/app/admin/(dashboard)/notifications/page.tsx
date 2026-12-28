import { createClient } from "@/lib/supabase/server";
import { AdminPageHeader, AdminButton } from "@/components/admin/admin-ui";
import { saveRecipients } from "./actions";

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { error, saved } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("notification_settings")
    .select("recipients")
    .eq("id", 1)
    .maybeSingle();

  return (
    <div>
      <AdminPageHeader
        title="Email Alerts"
        description="Who gets an email for new messages and pre-enrollments."
      />

      {error && (
        <p className="mb-4 max-w-lg rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      {saved && (
        <p className="mb-4 max-w-lg rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">Saved.</p>
      )}

      <form action={saveRecipients} className="max-w-lg space-y-3">
        <label htmlFor="recipients" className="block text-sm font-semibold text-ink">
          Recipient emails
        </label>
        <textarea
          id="recipients"
          name="recipients"
          rows={4}
          key={data?.recipients}
          defaultValue={data?.recipients.split(",").join("\n") ?? ""}
          placeholder="name@gmail.com"
          className="w-full border border-ink/20 px-3 py-2 text-sm outline-none focus:border-brass"
        />
        <p className="text-xs text-charcoal/60">
          One per line, up to 5. These people will receive applicants’ details. Leave empty to use the
          default address set on the server.
        </p>
        <AdminButton type="submit">Save</AdminButton>
      </form>
    </div>
  );
}
