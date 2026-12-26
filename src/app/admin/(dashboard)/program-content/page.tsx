import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProgramContent, programDefaults } from "@/lib/program-content";
import PhotoInput from "./photo-input";
import { saveProgramContent } from "./actions";

const inputClass = "mt-1 w-full border border-ink/20 bg-white p-2.5 text-sm text-ink";
const labelClass = "block text-xs font-semibold uppercase tracking-wide text-ink";

export default async function ProgramContentPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; saved?: string; error?: string }>;
}) {
  const { code, saved, error } = await searchParams;
  const selected = programDefaults.find((d) => d.program.code === code) ?? programDefaults[0];
  const content = await getProgramContent(
    selected.program,
    selected.recognition,
    selected.requirementGroups
  );
  const { program } = content;

  // Stop here if the table can't be read, so nobody edits over text that failed to load.
  const supabase = await createClient();
  const { error: tableError } = await supabase.from("program_content").select("code").limit(1);

  const curriculum = program.curriculum.filter((item) => !item.startsWith("TODO"));

  return (
    <div>
      <h1 className="text-2xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
        Program Content
      </h1>
      <p className="mt-1 text-sm text-charcoal/70">
        Pick a program, edit its text, then save. Header photos are under Program Images.
      </p>

      <nav className="mt-5 flex flex-wrap gap-2">
        {programDefaults.map((d) => (
          <Link
            key={d.program.code}
            href={`/admin/program-content?code=${d.program.code}`}
            className={`border px-4 py-2 text-xs font-semibold ${
              d.program.code === program.code ? "border-ink bg-ink text-parchment" : "border-ink/20 text-ink"
            }`}
          >
            {d.program.code}
          </Link>
        ))}
      </nav>

      {saved && <p className="mt-4 bg-green-100 p-3 text-sm text-green-900">Saved.</p>}
      {error && <p className="mt-4 bg-red-100 p-3 text-sm text-red-900">{error}</p>}

      {tableError ? (
        <p className="mt-6 bg-red-100 p-3 text-sm text-red-900">
          Couldn’t read the program_content table. Run its SQL migration in Supabase first.
        </p>
      ) : (
        <form
          key={[program.code, error, saved, ...content.outcomePhotos, ...content.trainingPhotos].join("|")}
          action={saveProgramContent}
          // Two columns on wide screens; each field or box stays whole.
          className="mt-6 gap-8 *:mb-5 *:break-inside-avoid xl:columns-2"
        >
          <input type="hidden" name="code" value={program.code} />

          <label className={labelClass}>
            Program name
            <input name="name" required defaultValue={program.name} className={inputClass} />
          </label>
          <label className={labelClass}>
            Duration
            <input name="duration" required defaultValue={program.duration} className={inputClass} />
          </label>
          <label className={labelClass}>
            Recognition line
            <input name="recognition" required defaultValue={content.recognition} className={inputClass} />
          </label>
          <label className={labelClass}>
            Description
            <textarea name="description" required rows={3} defaultValue={program.description} className={inputClass} />
          </label>
          <label className={labelClass}>
            Career outcomes (one per line)
            <textarea name="outcomes" rows={5} defaultValue={program.outcomes.join("\n")} className={inputClass} />
          </label>

          <fieldset className="space-y-3 border border-ink/15 p-4">
            <legend className={labelClass}>Career Outcomes carousel</legend>
            {content.outcomePhotos.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {content.outcomePhotos.map((url, i) => (
                  <div key={url}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Carousel photo ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                    <label className="mt-1 flex items-center gap-2 text-sm text-ink">
                      <input type="checkbox" name="removeOutcome" value={url} /> Delete
                    </label>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-charcoal/70">No photos yet, so the default campus photo is shown.</p>
            )}
            <label className={labelClass}>
              Add photos (up to 6 in total, under 4MB per save)
              <PhotoInput name="outcomePhotos" multiple className={inputClass} />
            </label>
          </fieldset>

          <fieldset className="space-y-3 border border-ink/15 p-4">
            <legend className={labelClass}>Hands-On Training</legend>
            <label className={labelClass}>
              Section title
              <input name="trainingTitle" defaultValue={content.trainingTitle} className={inputClass} />
            </label>
            {content.trainingPhotos.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {content.trainingPhotos.map((url, i) => (
                  <div key={url}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Training photo ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                    <label className="mt-1 flex items-center gap-2 text-sm text-ink">
                      <input type="checkbox" name="removeTraining" value={url} /> Delete
                    </label>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-charcoal/70">No photos yet, so published facility photos are shown.</p>
            )}
            <label className={labelClass}>
              Add photos (up to 6 in total, under 4MB per save)
              <PhotoInput name="trainingPhotos" multiple className={inputClass} />
            </label>
          </fieldset>

          <label className={labelClass}>
            Curriculum highlights (one per line, leave empty to hide)
            <textarea name="curriculum" rows={5} defaultValue={curriculum.join("\n")} className={inputClass} />
          </label>

          {[0, 1].map((i) => (
            <fieldset key={i} className="space-y-3 border border-ink/15 p-4">
              <label className={labelClass}>
                Requirement group {i + 1} title
                <input name={`label${i}`} defaultValue={content.requirementGroups[i]?.label ?? ""} className={inputClass} />
              </label>
              <label className={labelClass}>
                Requirements (one per line)
                <textarea name={`items${i}`} rows={6} defaultValue={content.requirementGroups[i]?.items.join("\n") ?? ""} className={inputClass} />
              </label>
            </fieldset>
          ))}

          <button type="submit" className="bg-ink px-6 py-3 text-sm font-medium text-parchment hover:bg-brass hover:text-ink">
            Save {program.code}
          </button>
        </form>
      )}
    </div>
  );
}
