import { createClient } from "@/lib/supabase/server";
import { updateProgramImage, removeProgramImage, createCustomProgramCard, deleteCustomProgramCard, setProgramCardHidden } from "./actions";
import { programDefaults } from "@/lib/program-content";
import { AdminPageHeader, AdminCard } from "@/components/admin/admin-ui";
import ProgramImageForm from "./program-image-form";
import RemoveProgramImageButton from "./remove-program-image-button";
import AddCustomCardForm from "./add-custom-card-form";
import CardVisibilityButton from "./card-visibility-button";
import DeleteCustomCardButton from "./delete-custom-card-button";

// The built-in cards are exactly the programs that have their own page.
const FIXED_PROGRAM_ORDER = programDefaults.map((d) => d.program.code);
const PROGRAM_LABELS: Record<string, string> = Object.fromEntries(
  programDefaults.map((d) => [d.program.code, d.program.name])
);
const MAX_TOTAL_CARDS = 10;

export default async function ProgramImagesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data: images } = await supabase.from("program_images").select("*");

  const byCode = new Map((images ?? []).map((img) => [img.program_code, img]));
  const customCards = (images ?? []).filter((img) => img.is_custom);
  const totalCards = FIXED_PROGRAM_ORDER.length + customCards.length;
  const remainingSlots = Math.max(0, MAX_TOTAL_CARDS - totalCards);

  return (
    <div>
      <AdminPageHeader
        title="Program images"
        description="Photos shown on the /programs page for each individual program."
      />

      {error && (
        <p className="mb-4 max-w-lg rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {FIXED_PROGRAM_ORDER.filter((code) => !byCode.get(code)?.hidden).map((code) => {
          const img = byCode.get(code);
          const updateWithCode = updateProgramImage.bind(null, code);
          const removeWithCode = removeProgramImage.bind(null, code, img?.storage_path ?? null);

          return (
            <AdminCard key={code} className="p-5">
              <ProgramImageForm
                key={img?.image_url ?? "empty"}
                action={updateWithCode}
                currentImageUrl={img?.image_url}
                code={code}
              />

              <p className="mt-3 text-sm font-semibold text-ink">{code}</p>
              <p className="mt-0.5 text-xs leading-4 text-charcoal/50">{PROGRAM_LABELS[code]}</p>

              {img?.image_url && (
                <div className="mt-3">
                  <RemoveProgramImageButton code={code} removeAction={removeWithCode} />
                </div>
              )}

              <div className="mt-2">
                <CardVisibilityButton
                  code={code}
                  hidden={false}
                  action={setProgramCardHidden.bind(null, code, true)}
                />
              </div>
            </AdminCard>
          );
        })}

        {customCards.map((img) => {
          const updateWithCode = updateProgramImage.bind(null, img.program_code);
          const removeWithCode = removeProgramImage.bind(null, img.program_code, img.storage_path);
          const deleteWithCode = deleteCustomProgramCard.bind(null, img.program_code, img.storage_path);

          return (
            <AdminCard key={img.program_code} className="border-brass/30 p-5">
              <ProgramImageForm
                key={img.image_url ?? "empty"}
                action={updateWithCode}
                currentImageUrl={img.image_url}
                code={img.program_code}
              />

              <p className="mt-3 text-sm font-semibold text-ink">{img.program_code}</p>
              <p className="mt-0.5 text-xs leading-4 text-charcoal/50">{img.label}</p>

              <div className="mt-3 space-y-2">
                {img.image_url && <RemoveProgramImageButton code={img.program_code} removeAction={removeWithCode} />}
                <DeleteCustomCardButton code={img.program_code} deleteAction={deleteWithCode} />
              </div>
            </AdminCard>
          );
        })}

        <AddCustomCardForm action={createCustomProgramCard} remainingSlots={remainingSlots} />
      </div>

      {FIXED_PROGRAM_ORDER.some((code) => byCode.get(code)?.hidden) && (
        <details className="mt-8 max-w-xl border border-ink/10 bg-paper p-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink">Deleted cards</summary>
          <ul className="mt-3 divide-y divide-ink/10">
            {FIXED_PROGRAM_ORDER.filter((code) => byCode.get(code)?.hidden).map((code) => (
              <li key={code} className="flex items-center justify-between gap-4 py-3">
                <span className="text-sm text-ink">
                  <strong>{code}</strong> — {PROGRAM_LABELS[code]}
                </span>
                <span className="w-32 shrink-0">
                  <CardVisibilityButton code={code} hidden action={setProgramCardHidden.bind(null, code, false)} />
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}