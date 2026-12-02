import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";

// Option values are sent to the API as-is (English); labels come from careDialogs.intervention.types.*
const INTERVENTION_TYPE_OPTIONS = [
  "Medication",
  "Education",
  "Referral",
  "Monitoring",
  "Lifestyle",
  "Other",
];

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15";
const labelCls = "text-sm font-medium text-slate-700";

export interface AddInterventionPayload {
  interventionText: string;
  interventionType: string | null;
}

interface AddInterventionDialogProps {
  open: boolean;
  /** Optional goal text shown as the dialog subtitle */
  goalText?: string | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: AddInterventionPayload) => void | Promise<void>;
}

const EMPTY_FORM = {
  interventionText: "",
  interventionType: INTERVENTION_TYPE_OPTIONS[0],
};

export default function AddInterventionDialog({
  open,
  goalText,
  isSubmitting,
  onClose,
  onSubmit,
}: AddInterventionDialogProps) {
  const t = useT("opd");
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  // Reset form every time the dialog opens
  useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM);
      setError("");
    }
  }, [open]);

  const set =
    (field: keyof typeof EMPTY_FORM) =>
      (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
      ) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.interventionText.trim()) {
      setError(t("careDialogs.intervention.required"));
      return;
    }
    setError("");

    const payload: AddInterventionPayload = {
      interventionText: form.interventionText.trim(),
      interventionType: form.interventionType || null,
    };

    await onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-lg p-6">
        <DialogHeader className={""}>
          <DialogTitle className={""}>{t("careDialogs.intervention.title")}</DialogTitle>
          {goalText && (
            <DialogDescription className={""}>{goalText}</DialogDescription>
          )}
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          {/* Intervention text */}
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("careDialogs.intervention.label")}</label>
            <textarea
              placeholder={t("careDialogs.intervention.placeholder")}
              value={form.interventionText}
              onChange={set("interventionText")}
              rows={4}
              className={inputCls}
            />
          </div>

          {/* Type */}
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("careDialogs.intervention.type")}</label>
            <select
              value={form.interventionType}
              onChange={set("interventionType")}
              className={inputCls}
            >
              {INTERVENTION_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {t(`careDialogs.intervention.types.${keySlug(opt)}`, {
                    defaultValue: opt,
                  })}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting
              ? t("careDialogs.adding")
              : t("careDialogs.intervention.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
