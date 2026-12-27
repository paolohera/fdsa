"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { AdminButton, AdminCard, AdminEmptyState } from "@/components/admin/admin-ui";
import ConfirmModal from "@/components/admin/confirm-modal";
import { useAdminToast } from "@/components/admin/admin-toast";
import PhotoInput from "../../program-content/photo-input";
import { uploadAboutImage, deleteAboutImage } from "../actions";
import { saveTimelineEntry, deleteTimelineEntry, moveTimelineEntry } from "./actions";

export type Entry = { id: string; year: string; title: string; body: string; image_url: string | null };
type AboutImage = { id: string; image_url: string } | null;

const display = { fontFamily: "var(--font-display)" };
const inputClass = "mt-1.5 w-full border border-ink/20 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brass";
const MAX_BYTES = 4 * 1024 * 1024;

export default function AboutManager({ image, entries }: { image: AboutImage; entries: Entry[] }) {
  const { showToast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  // null = popup closed, "new" = adding, otherwise the entry being edited.
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [formError, setFormError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const entry = editing === "new" ? null : editing;

  useEffect(() => {
    if (editing) dialog.current?.showModal();
    else dialog.current?.close();
  }, [editing]);

  async function run(task: () => Promise<{ error?: string }>, success: string) {
    try {
      const { error } = await task();
      showToast(error ?? success, error ? "error" : "success");
      return error;
    } catch {
      showToast("Something went wrong. Please try again.", "error");
      return "Something went wrong. Please try again.";
    }
  }

  function tooLarge(formData: FormData) {
    const file = formData.get("image");
    return file instanceof File && file.size > MAX_BYTES;
  }

  function open(target: Entry | "new") {
    setFormError("");
    setEditing(target);
  }

  function saveEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (tooLarge(formData)) return setFormError("The photo must be under 4MB.");
    startTransition(async () => {
      const error = await run(() => saveTimelineEntry(formData), entry ? "Entry updated" : "Entry added");
      if (error) setFormError(error);
      else setEditing(null);
    });
  }

  function savePhoto(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    if (tooLarge(formData)) {
      showToast("The photo must be under 4MB.", "error");
      return;
    }
    startTransition(async () => {
      if (!(await run(() => uploadAboutImage(formData), "About photo saved"))) form.reset();
    });
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-xl text-ink" style={display}>About Photo</h2>
        <AdminCard className="grid gap-6 p-5 sm:grid-cols-2">
          <div>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.image_url} alt="Current About photo" className="aspect-[4/3] w-full max-w-md object-cover" />
            ) : (
              <p className="text-sm text-charcoal/70">No photo uploaded yet.</p>
            )}
          </div>
          <div className="space-y-4">
            <form onSubmit={savePhoto}>
              <label className="block text-sm font-medium text-ink">
                {image ? "Replace photo" : "Add photo"}
                <PhotoInput key={image?.image_url ?? "empty"} name="image" className={inputClass} />
              </label>
              <AdminButton type="submit" disabled={pending} className="mt-4">
                {pending && <Loader2 size={14} className="animate-spin" />}
                Save photo
              </AdminButton>
            </form>
            {image && (
              <ConfirmModal
                title="Delete the About photo?"
                description="It will be removed from the website. This can’t be undone."
                confirmLabel="Delete"
                onConfirm={async () => {
                  await run(() => deleteAboutImage(image.id), "About photo deleted");
                }}
                trigger={<AdminButton type="button" variant="danger"><Trash2 size={15} /> Delete photo</AdminButton>}
              />
            )}
          </div>
        </AdminCard>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl text-ink" style={display}>Timeline</h2>
          <AdminButton type="button" onClick={() => open("new")}>
            <Plus size={16} /> New entry
          </AdminButton>
        </div>

        {entries.length === 0 ? (
          <AdminEmptyState>No timeline entries yet.</AdminEmptyState>
        ) : (
          <AdminCard className="divide-y divide-ink/10">
            {entries.map((item, i) => (
              <div key={item.id} className="flex items-start gap-4 p-4">
                <div className="flex flex-col gap-1">
                  {(["up", "down"] as const).map((direction) => (
                    <AdminButton
                      key={direction}
                      type="button"
                      variant="secondary"
                      className="!p-1"
                      aria-label={`Move ${item.title} ${direction}`}
                      disabled={pending || i === (direction === "up" ? 0 : entries.length - 1)}
                      onClick={() => startTransition(async () => {
                        await run(() => moveTimelineEntry(item.id, direction), "Order updated");
                      })}
                    >
                      {direction === "up" ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </AdminButton>
                  ))}
                </div>
                {item.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_url} alt="" className="hidden h-16 w-24 shrink-0 object-cover sm:block" />
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-brass">{item.year}</span>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-charcoal/70">{item.body}</p>
                </div>
                <AdminButton type="button" variant="secondary" aria-label={`Edit ${item.title}`} onClick={() => open(item)}>
                  <Pencil size={15} />
                </AdminButton>
                <ConfirmModal
                  title={`Delete “${item.title}”?`}
                  description="This removes the entry and its photo. This can’t be undone."
                  confirmLabel="Delete"
                  onConfirm={async () => {
                    await run(() => deleteTimelineEntry(item.id), "Entry deleted");
                  }}
                  trigger={<AdminButton type="button" variant="danger" aria-label={`Delete ${item.title}`}><Trash2 size={15} /></AdminButton>}
                />
              </div>
            ))}
          </AdminCard>
        )}
      </section>

      <dialog
        ref={dialog}
        onClose={() => setEditing(null)}
        aria-labelledby="entry-dialog-title"
        className="m-auto w-[calc(100%-2rem)] max-w-lg bg-paper p-6 shadow-2xl backdrop:bg-ink/60"
      >
        {editing && (
          <form key={entry?.id ?? "new"} onSubmit={saveEntry} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="entry-dialog-title" className="text-xl text-ink" style={display}>
                {entry ? "Edit entry" : "New entry"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="p-1 text-charcoal/60 hover:text-ink">
                <X size={18} />
              </button>
            </div>
            {formError && <p role="alert" className="bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
            <input type="hidden" name="id" value={entry?.id ?? ""} />
            <label className="block text-sm font-medium text-ink">
              Year (or label)
              <input name="year" required defaultValue={entry?.year} className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-ink">
              Title
              <input name="title" required defaultValue={entry?.title} className={inputClass} />
            </label>
            <label className="block text-sm font-medium text-ink">
              Description
              <textarea name="body" required rows={4} defaultValue={entry?.body} className={inputClass} />
            </label>
            {entry?.image_url && (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={entry.image_url} alt="Current photo" className="h-28 object-cover" />
                <label className="mt-1 flex items-center gap-2 text-sm text-ink">
                  <input type="checkbox" name="removeImage" /> Delete this photo
                </label>
              </div>
            )}
            <label className="block text-sm font-medium text-ink">
              {entry?.image_url ? "Replace photo" : "Photo (optional)"}
              <PhotoInput name="image" className={inputClass} />
            </label>
            <div className="flex justify-end gap-2">
              <AdminButton type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</AdminButton>
              <AdminButton type="submit" disabled={pending}>
                {pending && <Loader2 size={14} className="animate-spin" />}
                Save
              </AdminButton>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
