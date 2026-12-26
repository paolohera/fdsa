"use client";

import { useEffect, useState } from "react";

/** A file input that shows what was picked before the form is saved. */
export default function PhotoInput({
  name,
  multiple,
  className,
}: {
  name: string;
  multiple?: boolean;
  className?: string;
}) {
  const [files, setFiles] = useState<{ name: string; size: number; url: string }[]>([]);

  // Free the temporary preview addresses when the selection changes or the page closes.
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  const totalMb = files.reduce((sum, f) => sum + f.size, 0) / (1024 * 1024);

  return (
    <>
      <input
        type="file"
        name={name}
        multiple={multiple}
        accept="image/jpeg,image/png,image/webp"
        className={className}
        onChange={(event) =>
          setFiles(
            Array.from(event.target.files ?? []).map((file) => ({
              name: file.name,
              size: file.size,
              url: URL.createObjectURL(file),
            }))
          )
        }
      />
      {files.length > 0 && (
        <span className="mt-3 block normal-case tracking-normal" aria-live="polite">
          <span className="grid gap-3 sm:grid-cols-3">
            {files.map((f) => (
              <span key={f.url} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt={`Preview of ${f.name}`} className="aspect-[4/3] w-full bg-ink/5 object-contain" />
                <span className="mt-1 block truncate text-xs font-normal text-charcoal/70">{f.name}</span>
              </span>
            ))}
          </span>
          <span className={`mt-2 block text-sm ${totalMb > 4 ? "text-red-700" : "font-normal text-charcoal/70"}`}>
            {totalMb > 4
              ? `${totalMb.toFixed(1)}MB is over the 4MB limit. Choose smaller photos.`
              : "Not saved yet. Press Save to upload."}
          </span>
        </span>
      )}
    </>
  );
}
