"use client";

import React, { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Heart,
  Thermometer,
  Activity,
  Droplets,
  Gauge,
  Plus,
  X,
} from "lucide-react";
import { useGetVitalSessionByOPVisitIdQuery } from "@/features/api/opdWorkflowApi";
import VitalSignsSection from "../../../opdNurse/add/components/VitalSignsSection";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const getVitalIcon = (code) => {
  switch (code) {
    case "VT-HR":
      return Heart;
    case "VT-TEMP":
      return Thermometer;
    case "VT-BGL":
      return Droplets;
    case "VT-BP":
      return Gauge;
    default:
      return Activity;
  }
};

const VitalRow = ({ vital }) => {
  const t = useT("opd");
  const Icon = getVitalIcon(vital.vitalType?.code);

  const value = Number(vital.value);
  const min = vital.vitalType?.referenceRangeMin;
  const max = vital.vitalType?.referenceRangeMax;

  const isHigh = value > max;
  const isLow = value < min;

  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-0">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-red-50 p-2 text-red-500">
          <Icon size={18} />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-800">
            {vital.vitalType?.name}
          </p>

          <p className="text-xs text-gray-500">
            {t("doctorCards.vitalSession.range")}:{" "}
            <bdi>
              {min} - {max} {vital.unit}
            </bdi>
          </p>
        </div>
      </div>

      <div className="text-end">
        <div
          className={`flex items-center justify-end gap-1 font-semibold ${
            vital.isAbnormal
              ? isHigh
                ? "text-red-600"
                : "text-amber-600"
              : "text-gray-800"
          }`}
        >
          <span>
            <bdi>
              {vital.value} {vital.unit}
            </bdi>
          </span>

          {vital.isAbnormal &&
            (isHigh ? (
              <ArrowUp size={16} className="text-red-600" />
            ) : (
              <ArrowDown size={16} className="text-amber-600" />
            ))}
        </div>

        {vital.isAbnormal && (
          <p className="text-xs text-gray-500">
            {isHigh
              ? t("doctorCards.vitalSession.aboveNormal")
              : t("doctorCards.vitalSession.belowNormal")}
          </p>
        )}
      </div>
    </div>
  );
};

// `editable` gates the "Add Vitals" action. Vitals are chronological — each
// recorded set is its own session, never edited in place (same as Nurse
// Station and standard flowsheet practice) — so this adds a *new* set (e.g.
// a repeat reading taken during the visit), not an edit of an existing one.
// Reuses Nurse Station's own VitalSignsSection wholesale (mandatory +
// additional vitals, critical-alert modal, abnormal banner) rather than
// rebuilding that safety-relevant logic here.
export default function VitalSessionCard({ opVisitId, patientId, editable = false }) {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { data: vitalSession, isLoading } =
    useGetVitalSessionByOPVisitIdQuery(opVisitId, {
      skip: !opVisitId,
    });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentUser = getCurrentUser();

  const session = vitalSession?.[0];
  const vitals = session?.vitalValues || [];

  const recordedOn = session?.recordedOn
    ? new Date(session.recordedOn).toLocaleString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  if (!opVisitId) return null;

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-5">
        {t("doctorCards.vitalSession.loading")}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {t("doctorCards.vitalSession.title")}
          </h3>
          {recordedOn && (
            <p className="text-xs text-gray-500">
              {t("doctorCards.vitalSession.recorded")}: <bdi>{recordedOn}</bdi>
            </p>
          )}
        </div>
        {editable && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            title={t("doctorCards.vitalSession.addTitle")}
            className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-red-500 hover:text-white"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {vitals.length === 0 ? (
        <p className="text-sm text-gray-500">
          {t("doctorCards.vitalSession.empty")}
        </p>
      ) : (
        <div>
          {vitals.map((vital) => (
            <VitalRow key={vital.id} vital={vital} />
          ))}
        </div>
      )}

      {editable && drawerOpen && (
        <div className="fixed inset-0 z-100 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <h3 className="text-lg font-bold text-slate-900">
                {t("doctorCards.vitalSession.drawerTitle")}
              </h3>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label={t("common.close")}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            <VitalSignsSection
              opVisitId={opVisitId}
              patientId={patientId}
              userId={currentUser?.id}
              tenantId={currentUser?.tenantId}
              entityId={currentUser?.selectedEntityId}
            />
          </div>
        </div>
      )}
    </div>
  );
}