"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";

const PAGE = "/admin/notifications";
const MAX_RECIPIENTS = 5;

export async function saveRecipients(formData: FormData) {
  const { supabase, userId } = await requireAdmin();

  function fail(message: string): never {
    redirect(`${PAGE}?error=${encodeURIComponent(message)}`);
  }

  // Changing this redirects applicants' details, so only admins may do it.
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).single();
  if (profile?.role !== "admin" && profile?.role !== "super_admin") {
    fail("Only an admin can change the recipients.");
  }

  const emails = String(formData.get("recipients") ?? "")
    .split(/[\s,;]+/)
    .filter(Boolean);

  if (emails.length > MAX_RECIPIENTS) fail(`You can add up to ${MAX_RECIPIENTS} emails.`);
  const invalid = emails.find((email) => !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email));
  if (invalid) fail(`"${invalid}" is not a valid email address.`);

  const { error } = await supabase
    .from("notification_settings")
    .upsert({ id: 1, recipients: emails.join(","), updated_at: new Date().toISOString() });
  if (error) {
    console.error("Saving notification recipients failed:", error.message);
    fail("Could not save. Check that the notification_settings migration has been run.");
  }

  revalidatePath(PAGE);
  redirect(`${PAGE}?saved=1`);
}
