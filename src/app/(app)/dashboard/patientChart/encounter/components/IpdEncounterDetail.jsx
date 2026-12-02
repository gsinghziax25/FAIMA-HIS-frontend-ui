"use client";

import React from "react";
import { Trans } from "react-i18next";
import {
  FiActivity,
  FiCheckCircle,
  FiFileText,
  FiDroplet,
  FiLogOut,
} from "react-icons/fi";

import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

import {
  useGetAdmissionByIdQuery,
  useGetVitalSessionsByAdmissionQuery,
  useGetDischargeMedicationsByAdmissionQuery,
} from "@/features/api/ipdApi";

import { useGetMedicationOrdersByAdmissionQuery } from "@/features/api/ipdMedicationApi";

import {
  useGetClinicalNotesByAdmissionQuery,
  useGetIntakeOutputSummaryQuery,
  useGetIntakeOutputEntriesByAdmissionQuery,
} from "@/features/api/ipdNotesIoApi";

import {
  SectionCard,
  StatusBadge,
  NewsScoreBadge,
  DocField,
  EmptyNote,
  inputSectionClass,
  formatDateTime,
  formatDate,
} from "./EncounterDetailShared";

const IpdEncounterDetail = ({ admissionId }) => {
  const t = useT("chart");

  const {
    data: admissionResp,
    isLoading: admissionLoading,
  } = useGetAdmissionByIdQuery(
    { id: admissionId },
    {
      skip: !admissionId,
    }
  );

  const admission = admissionResp?.data;

  const {
    data: vitalsResp,
    isLoading: vitalsLoading,
  } = useGetVitalSessionsByAdmissionQuery(admissionId, {
    skip: !admissionId,
  });

  const vitalSessions = vitalsResp?.data ?? [];

  const {
    data: ordersResp,
    isLoading: ordersLoading,
  } = useGetMedicationOrdersByAdmissionQuery(admissionId, {
    skip: !admissionId,
  });

  const orders = ordersResp?.data ?? ordersResp ?? [];

  const {
    data: notesResp,
    isLoading: notesLoading,
  } = useGetClinicalNotesByAdmissionQuery(admissionId, {
    skip: !admissionId,
  });

  const notes = notesResp?.data ?? notesResp ?? [];

  const { data: ioSummaryResp } =
    useGetIntakeOutputSummaryQuery(
      { admissionId },
      {
        skip: !admissionId,
      }
    );

  const ioSummary =
    ioSummaryResp?.data ?? ioSummaryResp;

  const {
    data: ioEntriesResp,
    isLoading: ioLoading,
  } = useGetIntakeOutputEntriesByAdmissionQuery(
    admissionId,
    {
      skip: !admissionId,
    }
  );

  const ioEntries =
    ioEntriesResp?.data ?? ioEntriesResp ?? [];

  const isDischarged =
    admission?.status === "Discharged";

  const {
    data: dischargeMedsResp,
  } = useGetDischargeMedicationsByAdmissionQuery(
    admissionId,
    {
      skip: !admissionId || !isDischarged,
    }
  );

  const dischargeMeds =
    dischargeMedsResp?.data ??
    dischargeMedsResp ??
    [];

  const hasHP =
    admission &&
    [
      admission.chiefComplaints,
      admission.relevantHistory,
      admission.historyOfPresentIllness,
      admission.pastSurgicalHistory,
      admission.familySocialHistory,
      admission.homeMedicationHistory,
      admission.initialExaminationFindings,
    ].some(Boolean);

  if (admissionLoading || !admission) {
    return <TableSkeleton rows={6} columns={1} />;
  }

  return (
    <>
      {/* Admission Overview */}
      <div className={inputSectionClass}>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <h2 className="text-lg font-semibold text-gray-800">
            <Trans
              t={t}
              i18nKey="ipdEnc.admission.heading"
              values={{ number: admission.admissionNumber }}
              components={{ num: <bdi /> }}
            />
          </h2>

          <StatusBadge status={admission.status} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-sm">
          <div>
            <span className="text-gray-500">
              {t("ipdEnc.admission.admitted")}
            </span>

            <div>
              <bdi>{formatDateTime(admission.admissionDate)}</bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("ipdEnc.admission.wardRoomBed")}
            </span>

            <div>
              {[
                admission.wardName,
                admission.roomName,
                admission.bedCode,
              ]
                .filter(Boolean)
                .join(" / ") || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("ipdEnc.admission.attendingPhysician")}
            </span>

            <div>
              {admission.attendingPhysicianName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("ipdEnc.admission.lengthOfStay")}
            </span>

            <div>
              {admission.lengthOfStayDays != null
                ? t("ipdEnc.admission.lengthOfStayDays", {
                    count: admission.lengthOfStayDays,
                  })
                : "-"}
            </div>
          </div>

          <div className="col-span-2 md:col-span-4">
            <span className="text-gray-500">
              {t("ipdEnc.admission.admittingDiagnosis")}
            </span>

            <div>
              {admission.admittingDiagnosis || "-"}
            </div>
          </div>
        </div>
      </div>

      {/* History & Physical */}
      <SectionCard
        icon={<FiFileText className="w-4 h-4" />}
        title={t("ipdEnc.hp.title")}
      >
        {hasHP ? (
          <div className="space-y-3">
            <DocField
              label={t("ipdEnc.hp.chiefComplaints")}
              value={admission.chiefComplaints}
            />

            <DocField
              label={t("ipdEnc.hp.historyOfPresentIllness")}
              value={admission.historyOfPresentIllness}
            />

            <DocField
              label={t("ipdEnc.hp.relevantHistory")}
              value={admission.relevantHistory}
            />

            <DocField
              label={t("ipdEnc.hp.pastSurgicalHistory")}
              value={admission.pastSurgicalHistory}
            />

            <DocField
              label={t("ipdEnc.hp.familySocialHistory")}
              value={admission.familySocialHistory}
            />

            <DocField
              label={t("ipdEnc.hp.homeMedicationHistory")}
              value={admission.homeMedicationHistory}
            />

            <DocField
              label={t("ipdEnc.hp.initialExaminationFindings")}
              value={admission.initialExaminationFindings}
            />
          </div>
        ) : (
          <EmptyNote>
            {t("ipdEnc.hp.empty")}
          </EmptyNote>
        )}
      </SectionCard>

      {/* Vitals */}
      <SectionCard
        icon={<FiActivity className="w-4 h-4" />}
        title={t("ipdEnc.vitals.title")}
      >
        {vitalsLoading ? (
          <TableSkeleton rows={3} columns={3} />
        ) : vitalSessions.length === 0 ? (
          <EmptyNote>
            {t("ipdEnc.vitals.empty")}
          </EmptyNote>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs text-gray-500 uppercase border-b border-gray-200">
                  <th className="py-2 pe-4">{t("ipdEnc.vitals.recorded")}</th>
                  <th className="py-2 pe-4">{t("ipdEnc.vitals.by")}</th>
                  <th className="py-2 pe-4">NEWS2</th>
                  <th className="py-2 pe-4">{t("ipdEnc.vitals.keyValues")}</th>
                </tr>
              </thead>

              <tbody>
                {vitalSessions.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="py-2 pe-4">
                      <bdi>{formatDateTime(s.recordedOn)}</bdi>
                    </td>

                    <td className="py-2 pe-4">
                      {s.recordedByName || "-"}
                    </td>

                    <td className="py-2 pe-4">
                      <NewsScoreBadge
                        score={s.newsScore}
                        riskLevel={s.newsRiskLevel}
                      />
                    </td>

                    <td className="py-2 pe-4 text-gray-600">
                      {(s.values ?? []).length > 0
                        ? (s.values ?? []).map((v, i) => (
                            <React.Fragment key={i}>
                              {i > 0 && "  ·  "}
                              <bdi>
                                {`${v.vitalTypeCode || v.vitalTypeName}: ${v.value}${
                                  v.unit ? v.unit : ""
                                }`}
                              </bdi>
                            </React.Fragment>
                          ))
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Medication Orders */}
      <SectionCard
        icon={<FiCheckCircle className="w-4 h-4" />}
        title={t("ipdEnc.meds.title")}
      >
        {ordersLoading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : orders.length === 0 ? (
          <EmptyNote>
            {t("ipdEnc.meds.empty")}
          </EmptyNote>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs text-gray-500 uppercase border-b border-gray-200">
                  <th className="py-2 pe-4">{t("ipdEnc.meds.status")}</th>
                  <th className="py-2 pe-4">{t("ipdEnc.meds.medicine")}</th>
                  <th className="py-2 pe-4">
                    {t("ipdEnc.meds.doseRouteFrequency")}
                  </th>
                  <th className="py-2 pe-4">{t("ipdEnc.meds.ordered")}</th>
                  <th className="py-2 pe-4">{t("ipdEnc.meds.physician")}</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="py-2 pe-4">
                      <StatusBadge status={o.status} />
                    </td>

                    <td className="py-2 pe-4 font-medium">
                      {o.medicineName || "-"}
                    </td>

                    <td className="py-2 pe-4 text-gray-600">
                      <bdi>
                        {[
                          o.dose,
                          o.routeName,
                          o.frequencyName,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "-"}
                      </bdi>
                    </td>

                    <td className="py-2 pe-4">
                      <bdi>{formatDateTime(o.orderDate)}</bdi>
                    </td>

                    <td className="py-2 pe-4">
                      {o.orderingPhysicianName || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Nursing Notes */}
      <SectionCard
        icon={<FiFileText className="w-4 h-4" />}
        title={t("ipdEnc.notes.title")}
      >
        {notesLoading ? (
          <TableSkeleton rows={2} columns={1} />
        ) : notes.length === 0 ? (
          <EmptyNote>
            {t("ipdEnc.notes.empty")}
          </EmptyNote>
        ) : (
          <div className="space-y-4">
            {notes.map((n) => (
              <div
                key={n.id}
                className="border border-gray-100 rounded-lg p-3"
              >
                <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                  <span>{n.noteType || t("ipdEnc.notes.noteFallback")}</span>

                  <span>
                    <bdi>{formatDateTime(n.recordedOn)}</bdi>
                    {n.recordedByName
                      ? ` — ${n.recordedByName}`
                      : ""}
                  </span>
                </div>

                <DocField
                  label={t("ipdEnc.notes.data")}
                  value={n.dataText}
                />

                <DocField
                  label={t("ipdEnc.notes.action")}
                  value={n.actionText}
                />

                <DocField
                  label={t("ipdEnc.notes.response")}
                  value={n.responseText}
                />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Intake & Output */}
      <SectionCard
        icon={<FiDroplet className="w-4 h-4" />}
        title={t("ipdEnc.io.title")}
      >
        {ioSummary && (
          <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
            <div>
              <span className="text-gray-500">
                {t("ipdEnc.io.totalIntake")}
              </span>

              <div className="font-semibold">
                <bdi>
                  {ioSummary.totalIntakeML ??
                    ioSummary.totalIntake ??
                    "-"}{" "}
                  mL
                </bdi>
              </div>
            </div>

            <div>
              <span className="text-gray-500">
                {t("ipdEnc.io.totalOutput")}
              </span>

              <div className="font-semibold">
                <bdi>
                  {ioSummary.totalOutputML ??
                    ioSummary.totalOutput ??
                    "-"}{" "}
                  mL
                </bdi>
              </div>
            </div>

            <div>
              <span className="text-gray-500">
                {t("ipdEnc.io.balance")}
              </span>

              <div className="font-semibold">
                <bdi>{ioSummary.netBalanceML ?? "-"} mL</bdi>
              </div>
            </div>
          </div>
        )}

        {ioLoading ? (
          <TableSkeleton rows={2} columns={4} />
        ) : ioEntries.length === 0 ? (
          <EmptyNote>
            {t("ipdEnc.io.empty")}
          </EmptyNote>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs text-gray-500 uppercase border-b border-gray-200">
                  <th className="py-2 pe-4">{t("ipdEnc.io.category")}</th>
                  <th className="py-2 pe-4">{t("ipdEnc.io.type")}</th>
                  <th className="py-2 pe-4">{t("ipdEnc.io.amount")}</th>
                  <th className="py-2 pe-4">{t("ipdEnc.io.recorded")}</th>
                </tr>
              </thead>

              <tbody>
                {ioEntries.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="py-2 pe-4">
                      {e.category || "-"}
                    </td>

                    <td className="py-2 pe-4">
                      {e.type || "-"}
                    </td>

                    <td className="py-2 pe-4">
                      <bdi>{e.amountML ?? "-"} mL</bdi>
                    </td>

                    <td className="py-2 pe-4">
                      <bdi>{formatDateTime(e.recordedOn)}</bdi>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Discharge */}
      {isDischarged && (
        <SectionCard
          icon={<FiLogOut className="w-4 h-4" />}
          title={t("ipdEnc.discharge.title")}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-sm mb-4">
            <div>
              <span className="text-gray-500">
                {t("ipdEnc.discharge.discharged")}
              </span>

              <div>
                <bdi>{formatDateTime(admission.dischargeDate)}</bdi>
              </div>
            </div>

            <div>
              <span className="text-gray-500">
                {t("ipdEnc.discharge.disposition")}
              </span>

              <div>
                {admission.dischargeDisposition || "-"}
              </div>
            </div>

            <div>
              <span className="text-gray-500">
                {t("ipdEnc.discharge.condition")}
              </span>

              <div>
                {admission.conditionAtDischarge || "-"}
              </div>
            </div>

            <div>
              <span className="text-gray-500">
                {t("ipdEnc.discharge.dischargingPhysician")}
              </span>

              <div>
                {admission.dischargingPhysicianName || "-"}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <DocField
              label={t("ipdEnc.discharge.finalDiagnosis")}
              value={admission.finalDiagnosis}
            />

            <DocField
              label={t("ipdEnc.discharge.proceduresPerformed")}
              value={admission.proceduresPerformed}
            />

            <DocField
              label={t("ipdEnc.discharge.complications")}
              value={admission.complications}
            />

            <DocField
              label={t("ipdEnc.discharge.summaryNotes")}
              value={admission.dischargeSummaryNotes}
            />

            <DocField
              label={t("ipdEnc.discharge.dietAdvice")}
              value={admission.dietAdvice}
            />

            <DocField
              label={t("ipdEnc.discharge.activityRestrictions")}
              value={admission.activityRestrictions}
            />

            <DocField
              label={t("ipdEnc.discharge.warningSigns")}
              value={admission.warningSigns}
            />
          </div>

          {admission.followUpDate && (
            <p className="text-sm text-gray-600 mt-3">
              <Trans
                t={t}
                i18nKey={
                  admission.followUpDoctorName
                    ? "ipdEnc.discharge.followUpWith"
                    : "ipdEnc.discharge.followUp"
                }
                values={{
                  date: formatDate(admission.followUpDate),
                  doctor: admission.followUpDoctorName,
                }}
                components={{ d: <bdi />, doc: <bdi /> }}
              />
            </p>
          )}

          {dischargeMeds.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                {t("ipdEnc.discharge.medications")}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-start text-xs text-gray-500 uppercase border-b border-gray-200">
                      <th className="py-2 pe-4">{t("ipdEnc.discharge.action")}</th>
                      <th className="py-2 pe-4">{t("ipdEnc.discharge.medicine")}</th>
                      <th className="py-2 pe-4">
                        {t("ipdEnc.discharge.doseRouteFrequency")}
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {dischargeMeds.map((m) => (
                      <tr
                        key={m.id}
                        className="border-b border-gray-100 last:border-0"
                      >
                        <td className="py-2 pe-4">
                          <StatusBadge
                            status={m.medicationAction}
                          />
                        </td>

                        <td className="py-2 pe-4 font-medium">
                          {m.medicineName ||
                            m.name ||
                            m.drugName ||
                            "-"}
                        </td>

                        <td className="py-2 pe-4 text-gray-600">
                          <bdi>
                            {[
                              m.dose,
                              m.route,
                              m.frequency,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "-"}
                          </bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </SectionCard>
      )}
    </>
  );
};

export default IpdEncounterDetail;