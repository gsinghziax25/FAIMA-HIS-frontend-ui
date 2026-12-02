"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { ALDRETE_THRESHOLD } from "../constants";

// Discharge from recovery: a modified Aldrete score of 9 or more completes the case directly; a lower
// (or missing) score needs a documented override reason before the case can be completed.
const CompleteCaseDialog = ({
  open,
  onOpenChange,
  aldreteScore,
  onConfirm,
  submitting,
}) => {
  const t = useT("opd");
  const { direction } = useDirection();
  const [reason, setReason] = useState("");

  const score =
    aldreteScore === "" || aldreteScore == null ? null : Number(aldreteScore);
  const fit =
    score != null && !Number.isNaN(score) && score >= ALDRETE_THRESHOLD;

  const handleOpenChange = (next) => {
    if (!next) setReason("");
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent dir={direction} className="max-w-md p-6">
        <DialogTitle>{t("endoscopy.completeDialog.title")}</DialogTitle>
        <p className="text-sm text-gray-600">
          {score != null && !Number.isNaN(score)
            ? t("endoscopy.completeDialog.scoreLine", { score })
            : t("endoscopy.completeDialog.noScore")}
        </p>
        {fit ? (
          <p className="text-sm text-green-700">
            {t("endoscopy.completeDialog.fit")}
          </p>
        ) : (
          <>
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
              {t("endoscopy.completeDialog.overrideWarning", {
                threshold: ALDRETE_THRESHOLD,
              })}
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              placeholder={t("endoscopy.completeDialog.overridePlaceholder")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1 min-h-24 text-sm"
            />
          </>
        )}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
          >
            {t("endoscopy.common.back")}
          </Button>
          <Button
            variant="danger"
            disabled={submitting || (!fit && !reason.trim())}
            onClick={() => onConfirm(fit ? null : reason.trim())}
          >
            {t("endoscopy.completeDialog.confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CompleteCaseDialog;
