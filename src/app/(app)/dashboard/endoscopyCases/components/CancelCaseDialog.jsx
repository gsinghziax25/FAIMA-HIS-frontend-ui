"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";

// Cancelling is only allowed while a case is still Scheduled; the OPD request goes back to
// "Requested" so the unit can re-schedule it.
const CancelCaseDialog = ({ open, onOpenChange, endoCase, onConfirm, submitting }) => {
  const t = useT("opd");
  const { direction } = useDirection();
  const [reason, setReason] = useState("");

  const handleOpenChange = (next) => {
    if (!next) setReason("");
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent dir={direction} className="max-w-md p-6">
        <DialogTitle>
          {t("endoscopy.cancelDialog.title")} <bdi>{endoCase?.caseNumber}</bdi>
        </DialogTitle>
        <p className="text-sm text-gray-500">
          {endoCase?.patientName} — {endoCase?.procedureName}
        </p>
        {endoCase?.opdProcedureId && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
            {t("endoscopy.cancelDialog.requestReturns")}
          </p>
        )}
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t("endoscopy.cancelDialog.reasonPlaceholder")}
          maxLength={500}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1 min-h-24 text-sm"
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={submitting}>
            {t("endoscopy.common.back")}
          </Button>
          <Button
            variant="danger"
            disabled={submitting || !reason.trim()}
            onClick={() => onConfirm(reason.trim())}
          >
            {t("endoscopy.cancelDialog.confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CancelCaseDialog;
