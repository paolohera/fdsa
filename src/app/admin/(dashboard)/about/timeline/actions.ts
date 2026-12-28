"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";

type Result = { error?: string };

const BUCKET = "timeline-images";

function refresh() {
  revalidatePath("/admin/about");
  revalidatePath("/about");
}

/** Adds a new entry (no id) or updates an existing one. */
export async function saveTimelineEntry(formData: FormData): Promise<Result> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const year = String(formData.get("year") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!year || !title || !body) return { error: "Year, title and description are required." };

  const file = formData.get("image");
  const hasFile = file instanceof File && file.size > 0;
  const removePhoto = formData.get("removeImage") === "on";

  let oldPath: string | null = null;
  if (id && (hasFile || removePhoto)) {
    const { data } = await supabase.from("timeline_entries").select("storage_path").eq("id", id).maybeSingle();
    oldPath = data?.storage_path ?? null;
  }

  const values: Record<string, unknown> = { year, title, body };
  if (removePhoto) {
    values.image_url = null;
    values.storage_path = null;
  }
  if (hasFile) {
    const path = `${crypto.randomUUID()}.${file.name.split(".").pop() || "jpg"}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file);
    if (error) return { error: error.message };
    values.image_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    values.storage_path = path;
  }

  if (id) {
    const { error } = await supabase.from("timeline_entries").update(values).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data: last } = await supabase
      .from("timeline_entries")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error } = await supabase
      .from("timeline_entries")
      .insert({ ...values, sort_order: (last?.sort_order ?? 0) + 1 });
    if (error) return { error: error.message };
  }

  if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);
  refresh();
  return {};
}

export async function deleteTimelineEntry(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("timeline_entries")
    .delete()
    .eq("id", id)
    .select("storage_path")
    .maybeSingle();
  if (error || !data) return { error: error?.message ?? "Could not delete the entry." };

  if (data.storage_path) await supabase.storage.from(BUCKET).remove([data.storage_path]);
  refresh();
  return {};
}

// Swaps sort_order with the neighboring entry in the given direction.
export async function moveTimelineEntry(id: string, direction: "up" | "down"): Promise<Result> {
  const { supabase } = await requireAdmin();
  const { data: entries } = await supabase
    .from("timeline_entries")
    .select("id, sort_order")
    .order("sort_order", { ascending: true });
  if (!entries) return { error: "Could not read the timeline." };

  const index = entries.findIndex((e) => e.id === id);
  const other = entries[direction === "up" ? index - 1 : index + 1];
  if (index === -1 || !other) return {};

  const first = await supabase.from("timeline_entries").update({ sort_order: other.sort_order }).eq("id", id);
  const second = await supabase
    .from("timeline_entries")
    .update({ sort_order: entries[index].sort_order })
    .eq("id", other.id);
  refresh();
  const error = first.error ?? second.error;
  return error ? { error: error.message } : {};
}
