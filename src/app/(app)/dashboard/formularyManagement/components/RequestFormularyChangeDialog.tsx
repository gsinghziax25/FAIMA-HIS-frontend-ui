"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import Select from "@/components/ui/Select";

const STATUSES = ["Formulary", "Restricted", "NonFormulary"] as const;

export type FormularyChangeValues = {
  status: string;
  specialty: string;
  reason: string;
};

type Props = {
  medicine: any | null;
  onClose: () => void;
  onSubmit: (values: FormularyChangeValues) => Promise<void>;
};

export function RequestFormularyChangeDialog({
  medicine,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Dialog open={!!medicine} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 gap-0 max-w-xl">
        {/* key resets form state for each medicine */}
        {medicine && (
          <RequestForm
            key={medicine.id}
            medicine={medicine}
            onCancel={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function RequestForm({
  medicine,
  onCancel,
  onSubmit,
}: {
  medicine: any;
  onCancel: () => void;
  onSubmit: Props["onSubmit"];
}) {
  const t: any = useT("clinical");
  const statusLabel = (value: string) =>
    t(`formularyManagement.status.${keySlug(value)}`, { defaultValue: value });

  const currentStatus = medicine.formularyStatus || "Formulary";
  const [status, setStatus] = useState<string>(currentStatus);
  const [specialty, setSpecialty] = useState<string>(
    medicine.restrictedToSpecialty ?? ""
  );
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const statusOptions = STATUSES.map((value) => ({
    value,
    label: statusLabel(value),
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError(t("formularyManagement.requestDialog.reasonRequired"));
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        status,
        specialty: specialty.trim(),
        reason: reason.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogHeader className="bg-[#446986] px-6 py-4 pe-12 text-white">
        <DialogTitle className="text-white">
          {t("formularyManagement.requestDialog.title", {
            name: medicine.name,
          })}
        </DialogTitle>
        <DialogDescription className="text-white/80">
          {t("formularyManagement.requestDialog.currentStatusLabel")}{" "}
          <b className="font-semibold text-white">
            {statusLabel(currentStatus)}
          </b>
          <span className="block">
            {t("formularyManagement.requestDialog.reviewNotice")}
          </span>
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 px-6 py-5">
        <Select
          label={t("formularyManagement.requestDialog.statusLabel", {
            defaultValue: "Requested status",
          })}
          options={statusOptions}
          value={status}
          onChange={(value: string) => setStatus(value ?? currentStatus)}
          searchable={false}
          disabled={submitting}
        />

        {status === "Restricted" && (
          <input
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder={t(
              "formularyManagement.requestDialog.specialtyPlaceholder"
            )}
            disabled={submitting}
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
          />
        )}

        <div>
          <textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder={t(
              "formularyManagement.requestDialog.reasonPlaceholder"
            )}
            rows={4}
            disabled={submitting}
            aria-invalid={!!error}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15 aria-invalid:border-red-500"
          />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      </div>

      <DialogFooter className="px-6 pb-6">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
        >
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={submitting}>
          {t("formularyManagement.requestDialog.submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
