"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";

type Result = { error?: string };

function refresh() {
  revalidatePath("/admin/about");
  revalidatePath("/about");
  revalidatePath("/");
}

// Adds the image if none exists yet, or replaces the existing one —
// this table only ever holds a single row.
export async function uploadAboutImage(formData: FormData): Promise<Result> {
  const { supabase } = await requireAdmin();
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose an image file." };

  const { data: existing } = await supabase.from("about_image").select("id, storage_path").maybeSingle();

  const path = `${crypto.randomUUID()}.${file.name.split(".").pop() || "jpg"}`;
  const bucket = supabase.storage.from("about-images");
  const { error: uploadError } = await bucket.upload(path, file);
  if (uploadError) return { error: uploadError.message };

  const values = { image_url: bucket.getPublicUrl(path).data.publicUrl, storage_path: path };
  const { error } = existing
    ? await supabase.from("about_image").update(values).eq("id", existing.id)
    : await supabase.from("about_image").insert(values);
  if (error) return { error: error.message };

  if (existing?.storage_path) await bucket.remove([existing.storage_path]);
  refresh();
  return {};
}

export async function deleteAboutImage(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("about_image")
    .delete()
    .eq("id", id)
    .select("storage_path")
    .maybeSingle();
  if (error || !data) return { error: error?.message ?? "Could not delete the photo." };

  if (data.storage_path) await supabase.storage.from("about-images").remove([data.storage_path]);
  refresh();
  return {};
}
