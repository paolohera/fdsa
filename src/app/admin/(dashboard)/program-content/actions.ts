"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, sanitizeError } from "@/lib/admin-auth";
import { programDefaults } from "@/lib/program-content";

const PAGE = "/admin/program-content";
const MAX_PHOTOS = 6;

export async function saveProgramContent(formData: FormData) {
  const { supabase, userId } = await requireAdmin();
  const code = String(formData.get("code") ?? "");

  function fail(message: string): never {
    redirect(`${PAGE}?code=${encodeURIComponent(code)}&error=${encodeURIComponent(message)}`);
  }

  if (!programDefaults.some((d) => d.program.code === code)) fail("Unknown program.");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).single();
  if (profile?.role !== "admin" && profile?.role !== "super_admin") {
    fail("You don't have permission to edit programs.");
  }

  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const lines = (key: string) =>
    text(key).split("\n").map((line) => line.trim()).filter(Boolean);

  const name = text("name");
  const duration = text("duration");
  const description = text("description");
  const recognition = text("recognition");
  if (!name || !duration || !description || !recognition) {
    fail("Name, duration, description and recognition are required.");
  }

  const requirements = [0, 1]
    .map((i) => ({ label: text(`label${i}`), items: lines(`items${i}`) }))
    .filter((group) => group.label && group.items.length > 0);

  // Read what is saved now, so photos can be kept, added to or removed.
  const { data: current, error: readError } = await supabase
    .from("program_content")
    .select("feature_image, outcome_photos, training_photos")
    .eq("code", code)
    .maybeSingle();
  if (readError) fail("Could not read this program. Run all the program_content SQL migrations first.");

  const savedOutcome: string[] = current?.outcome_photos?.length
    ? current.outcome_photos
    : current?.feature_image
      ? [current.feature_image]
      : [];
  const savedTraining: string[] = current?.training_photos ?? [];

  const isFile = (value: FormDataEntryValue): value is File => value instanceof File && value.size > 0;
  function plan(saved: string[], fileField: string, removeField: string, label: string) {
    const removed = formData.getAll(removeField).map(String);
    const files = formData.getAll(fileField).filter(isFile);
    const kept = saved.filter((url) => !removed.includes(url));
    if (kept.length + files.length > MAX_PHOTOS) fail(`${label} can have up to ${MAX_PHOTOS} photos.`);
    return { files, kept, removed: saved.filter((url) => removed.includes(url)) };
  }

  const outcome = plan(savedOutcome, "outcomePhotos", "removeOutcome", "Career Outcomes");
  const training = plan(savedTraining, "trainingPhotos", "removeTraining", "Hands-On Training");

  const allFiles = [...outcome.files, ...training.files];
  if (allFiles.some((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type))) {
    fail("Photos must be JPG, PNG or WebP.");
  }
  if (allFiles.reduce((total, f) => total + f.size, 0) > 4 * 1024 * 1024) {
    fail("The new photos must total under 4MB per save. Add them a few at a time.");
  }

  const bucket = supabase.storage.from("program-images");
  async function upload(files: File[]) {
    const urls: string[] = [];
    for (const file of files) {
      const path = `content/${code}-${crypto.randomUUID()}.${file.type.split("/")[1]}`;
      const { error: uploadError } = await bucket.upload(path, file);
      if (uploadError) fail(sanitizeError(uploadError));
      urls.push(bucket.getPublicUrl(path).data.publicUrl);
    }
    return urls;
  }

  const { error } = await supabase.from("program_content").upsert({
    code,
    name,
    duration,
    description,
    recognition,
    curriculum: lines("curriculum"),
    outcomes: lines("outcomes"),
    requirements,
    feature_image: null,
    outcome_photos: [...outcome.kept, ...(await upload(outcome.files))],
    training_title: text("trainingTitle") || null,
    training_photos: [...training.kept, ...(await upload(training.files))],
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error("Program content save failed:", error.message);
    fail("Could not save. Run all the program_content SQL migrations first.");
  }

  // Delete removed files only after the save has succeeded.
  const obsolete = [...outcome.removed, ...training.removed]
    .map((url) => url.split("/program-images/")[1])
    .filter((path): path is string => !!path && path.startsWith("content/"));
  if (obsolete.length > 0) await bucket.remove(obsolete);

  revalidatePath("/programs", "layout");
  redirect(`${PAGE}?code=${encodeURIComponent(code)}&saved=1`);
}
