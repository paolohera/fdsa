"use client";

import ConfirmModal from "@/components/admin/confirm-modal";
import { useAdminToast } from "@/components/admin/admin-toast";

export default function CardVisibilityButton({
  code,
  hidden,
  action,
}: {
  code: string;
  hidden: boolean;
  action: () => Promise<{ ok: boolean }>;
}) {
  const { showToast } = useAdminToast();

  async function handleConfirm() {
    const { ok } = await action();
    if (ok) {
      showToast(`${code} card ${hidden ? "restored" : "deleted"}`, "success");
    } else {
      showToast(`Couldn’t update the ${code} card`, "error");
    }
  }

  return (
    <ConfirmModal
      title={`${hidden ? "Restore" : "Delete"} ${code} card?`}
      description={
        hidden
          ? "The card will show on the Programs page again."
          : "The card will be removed from the Programs page. You can restore it later."
      }
      confirmLabel={hidden ? "Restore" : "Delete"}
      variant={hidden ? "primary" : "danger"}
      onConfirm={handleConfirm}
      trigger={
        <button
          type="button"
          className={`w-full border px-3 py-1.5 text-xs font-medium ${
            hidden ? "border-ink/20 text-ink hover:bg-ink/5" : "border-red-200 text-red-600 hover:bg-red-50"
          }`}
        >
          {hidden ? "Restore card" : "Delete card"}
        </button>
      }
    />
  );
}
