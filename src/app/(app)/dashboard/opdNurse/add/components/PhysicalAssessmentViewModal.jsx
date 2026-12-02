"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  FileText,
  AlertTriangle,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";

const LabelValue = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <p className="font-medium text-gray-800 mt-1">
      {value || "-"}
    </p>
  </div>
);

const FindingsList = ({ text }) => {
  const t = useT("opd");
  if (!text)
    return (
      <p className="text-gray-500 italic">
        {t("exam.modal.noFindings")}
      </p>
    );

  return (
    <div className="space-y-2">
      {text
        .split(".")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item, index) => (
          <div key={index} className="flex gap-2">
            <span className="mt-2 h-2 w-2 rounded-full bg-sky-500 shrink-0" />
            <p className="text-sm text-gray-700 leading-6">
              {item}
            </p>
          </div>
        ))}
    </div>
  );
};

const PhysicalAssessmentViewModal = ({
  open,
  onOpenChange,
  assessment,
}) => {
  const t = useT("opd");
  if (!assessment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl p-0 overflow-hidden z-100"
        showCloseButton={true}
      >
        {/* Header */}

        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("exam.modal.title")}
          </DialogTitle>
        </div>

        <div className="max-h-[75vh] overflow-y-auto">
          {/* Summary */}

          <section className="px-6 pb-4">
            <div className="grid md:grid-cols-2 gap-6">

              <LabelValue
                label={t("exam.modal.assessmentType")}
                value={assessment.assessmentTypeName}
              />

              <div>
                <p className="text-xs text-gray-500">
                  {t("exam.modal.status")}
                </p>

                <span
                  className={`inline-flex mt-2 rounded-full px-3 py-1 text-sm font-medium ${
                    assessment.isNormal
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {assessment.isNormal
                    ? `✓ ${t("exam.physical.normal")}`
                    : `⚠ ${t("exam.physical.abnormal")}`}
                </span>
              </div>

              <LabelValue
                label={t("exam.modal.examinedBy")}
                value={assessment.examinedBy}
              />

              <LabelValue
                label={t("exam.modal.examinationTime")}
                value={assessment.examinationTime}
              />
            </div>
          </section>

          <hr />

          {/* Findings */}
          <section className="p-6">

            <div className="flex items-center gap-2 mb-5">
              <FileText className="text-sky-600 w-5 h-5" />
              <h3 className="font-semibold text-lg text-gray-600">
                {t("exam.modal.clinicalFindings")}
              </h3>
            </div>

            <div className="rounded-lg border bg-gray-50 p-5">
              <FindingsList
                text={assessment.findings}
              />
            </div>
          </section>
          <hr />

          {/* Abnormal */}
          <section className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <AlertTriangle
                className={`w-5 h-5 ${
                  assessment.isNormal
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              />

              <h3 className="font-semibold text-lg">
                {t("exam.modal.abnormalFindings")}
              </h3>
            </div>

            <div
              className={`rounded-lg border p-5 ${
                assessment.isNormal
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <p className="text-sm leading-6">
                {assessment.abnormalFindings ||
                  t("exam.modal.noAbnormal")}
              </p>
            </div>
          </section>
        </div>

        <div className="border-t p-4 flex justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PhysicalAssessmentViewModal;