import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { ProcedureClassChip, ProcedureChargeEstimate, isMajorProcedure } from "./ProcedureStatusBadge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";

// Values are sent to the API as-is (English); labels come from careDialogs.procedure.laterality.*
const LATERALITY_OPTIONS = ["Left", "Right", "Bilateral", "Not Applicable"];

const EMPTY_FORM = {
  indication: "",
  diagnosisId: "",
  laterality: "Not Applicable",
};

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15";
const labelCls = "text-sm font-medium";

export interface AddProcedurePayload {
  indication: string | null;
  diagnosisId: string | null;
  laterality: string;
}

interface AddProcedureDialogProps {
  open: boolean;
  procedureName?: string;
  // The picked procedure master (carries procedureClass / stationType).
  master?: any;
  diagnosisOptions: any[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: AddProcedurePayload) => void | Promise<void>;
}

const diagnosisLabel = (d: any) =>
  `${d?.icdCode || d?.diagnosisCode || ""} ${d?.name || d?.diagnosisName || ""}`.trim();

export default function AddProcedureDialog({
  open,
  procedureName,
  master,
  diagnosisOptions,
  isSubmitting,
  onClose,
  onSubmit,
}: AddProcedureDialogProps) {
  const t = useT("opd");
  const [form, setForm] = useState(EMPTY_FORM);

  // Fresh form every time the dialog opens.
  useEffect(() => {
    if (open) setForm(EMPTY_FORM);
  }, [open]);

  const set = (field: keyof typeof EMPTY_FORM) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    await onSubmit({
      indication: form.indication.trim() || null,
      diagnosisId: form.diagnosisId || null,
      laterality: form.laterality || "Not Applicable",
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto p-6">
        <DialogHeader className={""}>
          <DialogTitle className={""}>{t("careDialogs.procedure.title")}</DialogTitle>
          {procedureName && <DialogDescription className={""}>{procedureName}</DialogDescription>}
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <ProcedureClassChip master={master} />
          <ProcedureChargeEstimate master={master} />

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("careDialogs.procedure.indication")}</label>
            <textarea
              placeholder={t("careDialogs.procedure.indicationPlaceholder")}
              value={form.indication}
              onChange={(e) => set("indication")(e.target.value)}
              rows={3}
              className={inputCls}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("careDialogs.procedure.diagnosis")}</label>
            <select
              value={form.diagnosisId}
              onChange={(e) => set("diagnosisId")(e.target.value)}
              className={inputCls}
            >
              <option value="">{t("careDialogs.procedure.none")}</option>
              {diagnosisOptions.map((d: any) => (
                <option key={d.id} value={d.id}>
                  {diagnosisLabel(d)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("careDialogs.procedure.laterality")}</label>
            <select
              value={form.laterality}
              onChange={(e) => set("laterality")(e.target.value)}
              className={inputCls}
            >
              {LATERALITY_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {t(`careDialogs.procedure.lateralityOptions.${keySlug(o)}`, {
                    defaultValue: o,
                  })}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DialogFooter className={""}>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting
              ? t("careDialogs.adding")
              : isMajorProcedure(master)
                ? t("procWorkflow.requestSubmit")
                : t("careDialogs.procedure.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}