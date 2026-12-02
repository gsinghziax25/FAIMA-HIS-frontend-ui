"use client";

import React from "react";
import { useT } from "@/lib/i18n/useT";
import { SectionCard, formatDateTime } from "@/src/app/(app)/dashboard/otCases/[id]/shared";
import { PriorityBadge, StatusBadge, enumLabel } from "../constants";

const Item = ({ label, children }) => (
  <div>
    <span className="text-gray-500">{label}</span>
    <div className="font-medium">{children}</div>
  </div>
);

// Read-only case header — the "banner" block of an endoscopy procedure report.
const CaseSummaryCard = ({ endoCase }) => {
  const t = useT("opd");
  const c = endoCase;
  return (
    <SectionCard title={t("endoscopy.summary.title")}>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3 text-sm">
        <Item label={t("endoscopy.summary.caseNumber")}>
          <bdi>{c.caseNumber || "-"}</bdi>
        </Item>
        <Item label={t("endoscopy.summary.status")}>
          <StatusBadge status={c.status} />
        </Item>
        <Item label={t("endoscopy.summary.priority")}>
          <PriorityBadge priority={c.priority} />
        </Item>
        <Item label={t("endoscopy.summary.patient")}>
          {c.patientName || "-"}
          {c.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 font-normal text-start">
              {c.patientNameArabic}
            </div>
          )}
        </Item>
        <Item label={t("endoscopy.summary.mrn")}>
          <bdi>{c.patientMRN || "-"}</bdi>
        </Item>
        <Item label={t("endoscopy.summary.ageGender")}>
          {c.patientAge != null ? <bdi>{t("endoscopy.summary.ageYears", { count: c.patientAge })}</bdi> : "-"} ·{" "}
          {c.patientGender ? enumLabel(t, "gender", c.patientGender) : "-"}
        </Item>
        <Item label={t("endoscopy.summary.procedure")}>{c.procedureName || "-"}</Item>
        <Item label={t("endoscopy.summary.procedureType")}>{enumLabel(t, "procedureType", c.procedureType)}</Item>
        <Item label={t("endoscopy.summary.scheduled")}>
          <bdi>{formatDateTime(c.scheduledDate)}</bdi>
        </Item>
        <Item label={t("endoscopy.summary.room")}>{c.roomName || "-"}</Item>
        <Item label={t("endoscopy.summary.endoscopist")}>{c.endoscopistName || "-"}</Item>
        <Item label={t("endoscopy.summary.source")}>
          {c.opdProcedureId ? t("endoscopy.summary.sourceOpd") : t("endoscopy.summary.sourceDirect")}
        </Item>
        <div className="col-span-2 md:col-span-3">
          <span className="text-gray-500">{t("endoscopy.summary.indication")}</span>
          <div className="font-medium whitespace-pre-wrap">{c.indication || "-"}</div>
        </div>
        {c.startedAt && (
          <Item label={t("endoscopy.summary.startedAt")}>
            <bdi>{formatDateTime(c.startedAt)}</bdi>
          </Item>
        )}
        {c.completedAt && (
          <Item label={t("endoscopy.summary.completedAt")}>
            <bdi>{formatDateTime(c.completedAt)}</bdi>
          </Item>
        )}
        {c.status === "Cancelled" && (
          <div className="col-span-2 md:col-span-3">
            <span className="text-gray-500">{t("endoscopy.summary.cancellationReason")}</span>
            <div className="font-medium whitespace-pre-wrap">{c.cancellationReason || "-"}</div>
          </div>
        )}
      </div>
    </SectionCard>
  );
};

export default CaseSummaryCard;
