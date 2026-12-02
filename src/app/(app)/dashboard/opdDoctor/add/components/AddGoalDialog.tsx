import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15";
const labelCls = "text-sm font-medium text-slate-700";

export interface AddGoalPayload {
  goalText: string;
  measure: string | null;
  targetDate: string | null;
}

interface AddGoalDialogProps {
  open: boolean;
  /** Optional problem name shown as the dialog subtitle */
  problemName?: string | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: AddGoalPayload) => void | Promise<void>;
}

const EMPTY_FORM = {
  goalText: "",
  measure: "",
  targetDate: "",
};

export default function AddGoalDialog({
  open,
  problemName,
  isSubmitting,
  onClose,
  onSubmit,
}: AddGoalDialogProps) {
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
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.goalText.trim()) {
      setError(t("careDialogs.goal.required"));
      return;
    }
    setError("");

    const payload: AddGoalPayload = {
      goalText: form.goalText.trim(),
      measure: form.measure?.trim() || null,
      targetDate: form.targetDate || null,
    };

    await onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-xl p-6">
        <DialogHeader className={""}>
          <DialogTitle className={""}>{t("careDialogs.goal.title")}</DialogTitle>
          {problemName && (
            <DialogDescription className={""}>{problemName}</DialogDescription>
          )}
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          {/* Goal text */}
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>
              {t("careDialogs.goal.goal")}{" "}
              <span className="text-slate-400 font-normal">
                ({t("careDialogs.goal.goalHint")})
              </span>
            </label>
            <textarea
              placeholder={t("careDialogs.goal.goalPlaceholder")}
              value={form.goalText}
              onChange={set("goalText")}
              rows={4}
              className={inputCls}
            />
          </div>

          {/* Measure */}
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>
              {t("careDialogs.goal.measure")}{" "}
              <span className="text-slate-400 font-normal">
                ({t("careDialogs.goal.measureHint")})
              </span>
            </label>
            <input
              placeholder={t("careDialogs.goal.measurePlaceholder")}
              value={form.measure}
              onChange={set("measure")}
              className={inputCls}
            />
          </div>

          {/* Target date */}
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("careDialogs.goal.targetDate")}</label>
            <input
              type="date"
              value={form.targetDate}
              onChange={set("targetDate")}
              className={inputCls}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t("careDialogs.adding") : t("careDialogs.goal.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
