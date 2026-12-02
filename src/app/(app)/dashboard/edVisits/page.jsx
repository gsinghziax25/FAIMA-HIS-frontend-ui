"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiPlus, FiSearch, FiCheckCircle, FiActivity, FiLogIn, FiFileText, FiThermometer, FiClipboard, FiPackage, FiImage, FiHeart, FiTool } from "react-icons/fi";
import { GiExitDoor, GiHospitalCross } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import useDebounce from "@/hooks/useDebounce";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useLazySearchPatientsQuery } from "@/features/api/opdWorkflowApi";
import {
  useGetEDTrackBoardQuery,
  useCreateEDVisitMutation,
  useUpdateEDVisitStatusMutation,
  useGetVacantEDBaysQuery,
  useAssignEDVisitBayMutation,
  useAssignEDVisitProviderMutation,
} from "@/features/api/edApi";
import { ARRIVAL_MODE_OPTIONS } from "../ipdAdmission/constants";
import { localizeOptions } from "../ipdAdmission/optionLabels";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import TriagePanel, { ESI_COLORS } from "./TriagePanel";
import RequestAdmissionModal from "./RequestAdmissionModal";
import DispositionModal from "./DispositionModal";
import EDConsultationModal from "./EDConsultationModal";
import VitalsPanel from "./VitalsPanel";
import InvestigationsPanel from "./InvestigationsPanel";
import MedicationsPanel from "./MedicationsPanel";
import RadiologyPanel from "./RadiologyPanel";
import NursingAssessmentPanel from "./NursingAssessmentPanel";
import ProceduresPanel from "./ProceduresPanel";
import ResultsReviewPanel from "./ResultsReviewPanel";
import { useDoctorsQuery } from "@/features/api/doctorApi";

const inputClass =
  "w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const searchInputClass = `${inputClass} ps-10`;

const STATUS_STYLES = {
  Registered: "bg-blue-50 text-blue-700 border-blue-200",
  Triaged: "bg-amber-50 text-amber-700 border-amber-200",
  InTreatment: "bg-purple-50 text-purple-700 border-purple-200",
  DispositionPending: "bg-orange-50 text-orange-700 border-orange-200",
  Disposed: "bg-green-50 text-green-700 border-green-200",
  LWBS: "bg-red-50 text-red-700 border-red-200",
  Cancelled: "bg-slate-50 text-slate-500 border-slate-200",
};

// "Disposed" is deliberately not reachable through this plain status dropdown
// — it can only be recorded through the DispositionModal (or automatically,
// when an ED-sourced admission request is approved), which captures what
// actually happened to the patient rather than just flipping a status.
const DISPOSITION_LABELS = {
  DischargedHome: "Discharged Home",
  TransferredToFacility: "Transferred",
  LeftAMA: "Left AMA",
  Expired: "Expired",
  Admitted: "Admitted",
};

const NEXT_STATUS = {
  Registered: ["Triaged", "LWBS", "Cancelled"],
  Triaged: ["InTreatment", "LWBS"],
  InTreatment: ["DispositionPending"],
};

const StatusBadge = ({ status }) => {
  const t = useT("ed");
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] || "bg-slate-50 text-slate-600 border-slate-200"
      }`}
    >
      {status ? t(`edBoard.status.${keySlug(status)}`, { defaultValue: status }) : status}
    </span>
  );
};

const ESIBadge = ({ level }) => {
  const t = useT("ed");
  return level ? (
    <span
      className={`inline-flex items-center justify-center w-7 h-7 rounded-full border-2 font-bold text-xs ${ESI_COLORS[level]}`}
      title={t("edBoard.esiLevelTitle", { level })}
    >
      {level}
    </span>
  ) : (
    <span className="text-xs text-gray-400">-</span>
  );
};

const formatElapsed = (arrivalTime, tick, t) => {
  if (!arrivalTime) return "-";
  // Backend sends UTC DateTime without a "Z"/offset suffix — without this,
  // new Date() parses it as local time and the elapsed count drifts by the
  // browser's UTC offset (e.g. +5h30m in IST).
  const normalized = arrivalTime.includes("Z") || arrivalTime.includes("+") ? arrivalTime : arrivalTime + "Z";
  const minutes = Math.max(0, Math.floor((tick - new Date(normalized).getTime()) / 60000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? t("edBoard.elapsed.hoursMinutes", { h, m }) : t("edBoard.elapsed.minutes", { m });
};

const genderLabel = (t, g) => (g ? t(`edBoard.gender.${keySlug(g)}`, { defaultValue: g }) : g);

const RegisterPatientForm = ({ onClose, onRegistered }) => {
  const t = useT("ed");
  const tIpd = useT("ipd");
  const currentUser = getCurrentUser();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  const [triggerSearch, { data: searchResp, isFetching: searching }] = useLazySearchPatientsQuery();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [arrivalMode, setArrivalMode] = useState("Ambulance");
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [createEDVisit, { isLoading: saving }] = useCreateEDVisitMutation();

  React.useEffect(() => {
    if (debouncedSearch.trim().length >= 2) {
      triggerSearch({ name: debouncedSearch.trim() });
    }
  }, [debouncedSearch, triggerSearch]);

  const patients = searchResp?.data?.patients ?? [];

  const handleSubmit = async () => {
    if (!selectedPatient) {
      handleApiError(t("edBoard.form.selectPatientFirst"));
      return;
    }
    if (!chiefComplaint.trim()) {
      handleApiError(t("edBoard.form.enterChiefComplaint"));
      return;
    }

    try {
      await createEDVisit({
        patientId: selectedPatient.patientId,
        arrivalMode,
        chiefComplaint,
        arrivalTime: new Date().toISOString(),
        entityId: currentUser?.selectedEntityId,
        tenantId: currentUser?.tenantId,
      }).unwrap();
      handleApiSuccess(t("edBoard.toast.registered"));
      onRegistered?.();
      onClose?.();
    } catch (error) {
      handleApiError(error?.data || error, t("edBoard.toast.registerFailed"));
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-md p-5 mb-6 space-y-4">
      <h2 className="text-base font-semibold text-gray-800">{t("edBoard.form.title")}</h2>

      {!selectedPatient ? (
        <div>
          <div className="relative max-w-md">
            <FiSearch className="w-4 h-4 text-gray-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("edBoard.form.searchPlaceholder")}
              className={searchInputClass}
              autoFocus
            />
          </div>
          {searching && <p className="text-xs text-gray-400 mt-2">{t("edBoard.form.searching")}</p>}
          {patients.length > 0 && (
            <div className="mt-3 border border-gray-200 rounded-md divide-y max-h-64 overflow-y-auto">
              {patients.map((p) => (
                <button
                  key={p.patientId}
                  type="button"
                  onClick={() => setSelectedPatient(p)}
                  className="w-full text-start px-4 py-2.5 hover:bg-gray-50 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-medium text-gray-800">{p.fullName}</div>
                    <div className="text-xs text-gray-500">
                      <bdi>{p.mrn}</bdi> · <bdi>{t("edBoard.ageYears", { age: p.age })}</bdi> · {genderLabel(t, p.gender)}
                    </div>
                  </div>
                  <FiCheckCircle className="w-4 h-4 text-gray-300" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-gray-800">{selectedPatient.fullName}</div>
              <div className="text-xs text-gray-500">
                <bdi>{selectedPatient.mrn}</bdi> · <bdi>{t("edBoard.ageYears", { age: selectedPatient.age })}</bdi> · {genderLabel(t, selectedPatient.gender)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPatient(null)}
              className="text-xs text-primary hover:underline"
            >
              {t("edBoard.form.change")}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
                {t("edBoard.form.arrivalMode")}
              </label>
              <select value={arrivalMode} onChange={(e) => setArrivalMode(e.target.value)} className={inputClass}>
                {localizeOptions(tIpd, "arrivalMode", ARRIVAL_MODE_OPTIONS).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
                {t("edBoard.form.chiefComplaint")}
              </label>
              <input
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder={t("edBoard.form.chiefComplaintPlaceholder")}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
              {saving ? t("edBoard.form.registering") : t("edBoard.form.register")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default function EDVisitsPage() {
  const t = useT("ed");
  const router = useRouter();
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;

  const [showForm, setShowForm] = useState(false);
  const { data: trackBoardResp, isLoading, refetch } = useGetEDTrackBoardQuery(
    { entityId },
    { skip: !entityId, refetchOnMountOrArgChange: true }
  );
  const visits = trackBoardResp?.data ?? [];

  const { data: vacantBaysResp, refetch: refetchBays } = useGetVacantEDBaysQuery(entityId, { skip: !entityId });
  const vacantBays = vacantBaysResp?.data ?? [];

  const { data: doctorsResp } = useDoctorsQuery({ pageNumber: 1, pageSize: 200 });
  const doctorOptions = doctorsResp?.data ?? [];

  const [updateStatus] = useUpdateEDVisitStatusMutation();
  const [assignBay] = useAssignEDVisitBayMutation();
  const [assignProvider] = useAssignEDVisitProviderMutation();
  const [triageVisit, setTriageVisit] = useState(null);
  const [admissionVisit, setAdmissionVisit] = useState(null);
  const [dispositionVisit, setDispositionVisit] = useState(null);
  const [notesVisit, setNotesVisit] = useState(null);
  const [vitalsVisit, setVitalsVisit] = useState(null);
  const [investigationsVisit, setInvestigationsVisit] = useState(null);
  const [medicationsVisit, setMedicationsVisit] = useState(null);
  const [radiologyVisit, setRadiologyVisit] = useState(null);
  const [nursingVisit, setNursingVisit] = useState(null);
  const [proceduresVisit, setProceduresVisit] = useState(null);
  const [resultsVisit, setResultsVisit] = useState(null);

  // Live elapsed-time ticker — Epic/Cerner Track Boards refresh time-in-
  // department continuously, not just on data refetch.
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const handleAdvance = async (id, status) => {
    try {
      await updateStatus({ id, status }).unwrap();
      handleApiSuccess(
        t("edBoard.toast.statusUpdated", {
          status: t(`edBoard.status.${keySlug(status)}`, { defaultValue: status }),
        })
      );
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edBoard.toast.statusFailed"));
    }
  };

  const handleAssignBay = async (visitId, bayId) => {
    if (!bayId) return;
    try {
      await assignBay({ id: visitId, bayId }).unwrap();
      handleApiSuccess(t("edBoard.toast.bayAssigned"));
      refetch();
      refetchBays();
    } catch (error) {
      handleApiError(error?.data || error, t("edBoard.toast.bayFailed"));
    }
  };

  const handleAssignProvider = async (visitId, providerId) => {
    if (!providerId) return;
    try {
      await assignProvider({ id: visitId, providerId }).unwrap();
      handleApiSuccess(t("edBoard.toast.providerAssigned"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edBoard.toast.providerFailed"));
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("edBoard.columns.esi"),
        accessor: "esiLevel",
        render: (row) => <ESIBadge level={row?.esiLevel} />,
      },
      {
        header: t("edBoard.columns.visitNo"),
        accessor: "visitNumber",
        render: (row) => <span className="font-medium text-primary"><bdi>{row?.visitNumber || "-"}</bdi></span>,
      },
      {
        header: t("edBoard.columns.patient"),
        accessor: "patientName",
        render: (row) => (
          <div>
            <div className="text-sm font-medium text-gray-800">{row?.patientName}</div>
            {row?.patientNameArabic && (
              <div dir="rtl" className="text-xs text-gray-500 text-start">
                {row.patientNameArabic}
              </div>
            )}
            <div className="text-xs text-gray-500">
              <bdi>{row?.patientMRN}</bdi>{" "}
              {row?.patientAge ? <>· <bdi>{t("edBoard.ageYears", { age: row.patientAge })}</bdi></> : ""}{" "}
              {row?.patientGender ? `· ${genderLabel(t, row.patientGender)}` : ""}
            </div>
          </div>
        ),
      },
      { header: t("edBoard.columns.chiefComplaint"), accessor: "chiefComplaint", render: (row) => (
        <div className="max-w-xs truncate">{row?.chiefComplaint}</div>
      ) },
      {
        header: t("edBoard.columns.doctor"),
        accessor: "assignedProviderName",
        render: (row) =>
          row?.assignedProviderName ? (
            <span className="text-sm text-gray-700">{row.assignedProviderName}</span>
          ) : (
            <select
              defaultValue=""
              onChange={(e) => handleAssignProvider(row.id, e.target.value)}
              className="text-xs border border-gray-300 rounded-md px-2 py-1 outline-none"
            >
              <option value="">{t("edBoard.assignDoctor")}</option>
              {doctorOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.providerName}
                </option>
              ))}
            </select>
          ),
      },
      {
        header: t("edBoard.columns.bay"),
        accessor: "assignedBayName",
        render: (row) =>
          row?.assignedBayName ? (
            <div>
              <span className="text-sm text-gray-700">{row.assignedBayName}</span>
              {row?.assignedZoneName && <div className="text-[11px] text-gray-400">{row.assignedZoneName}</div>}
            </div>
          ) : (
            <select
              defaultValue=""
              onChange={(e) => handleAssignBay(row.id, e.target.value)}
              className="text-xs border border-gray-300 rounded-md px-2 py-1 outline-none"
            >
              <option value="">{t("edBoard.assignBay")}</option>
              {vacantBays.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bayCode} - {b.bayName}
                </option>
              ))}
            </select>
          ),
      },
      {
        header: t("edBoard.columns.timeInEd"),
        accessor: "arrivalTime",
        render: (row) => <span className="text-sm font-medium"><bdi>{formatElapsed(row?.arrivalTime, tick, t)}</bdi></span>,
      },
      {
        header: t("edBoard.columns.reassessment"),
        accessor: "nextReassessmentDue",
        render: (row) => {
          if (!row?.esiLevel || !row?.nextReassessmentDue) return <span className="text-xs text-gray-400">-</span>;
          const normalized = row.nextReassessmentDue.includes("Z") || row.nextReassessmentDue.includes("+")
            ? row.nextReassessmentDue
            : row.nextReassessmentDue + "Z";
          const dueMs = new Date(normalized).getTime();
          const overdue = row.isReassessmentOverdue || tick >= dueMs;
          const minutesDiff = Math.round((dueMs - tick) / 60000);
          return overdue ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
              <bdi>{t("edBoard.reassess.overdue", { minutes: Math.abs(minutesDiff) })}</bdi>
            </span>
          ) : (
            <span className="text-xs text-gray-500"><bdi>{t("edBoard.reassess.dueIn", { minutes: minutesDiff })}</bdi></span>
          );
        },
      },
      {
        header: t("edBoard.columns.status"),
        accessor: "status",
        render: (row) => (
          <div>
            <StatusBadge status={row?.status} />
            {row?.dispositionType && (
              <div className="text-[11px] text-gray-500 mt-0.5">{t(`edBoard.disposition.${keySlug(row.dispositionType)}`, {
                  defaultValue: DISPOSITION_LABELS[row.dispositionType] || row.dispositionType,
                })}</div>
            )}
          </div>
        ),
      },
      {
        header: "",
        accessor: "actions",
        render: (row) => {
          const nextOptions = NEXT_STATUS[row?.status] || [];
          return (
            <div className="flex items-center gap-2">
              {row?.status === "Registered" && (
                <button
                  type="button"
                  onClick={() => setTriageVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiActivity className="w-3.5 h-3.5" /> {t("edBoard.actions.triage")}
                </button>
              )}
              {(row?.status === "InTreatment" || row?.status === "DispositionPending") && (
                <button
                  type="button"
                  onClick={() => setAdmissionVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiLogIn className="w-3.5 h-3.5" /> {t("edBoard.actions.requestAdmission")}
                </button>
              )}
              {row?.status === "DispositionPending" && (
                <button
                  type="button"
                  onClick={() => setDispositionVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiCheckCircle className="w-3.5 h-3.5" /> {t("edBoard.actions.recordDisposition")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setNotesVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiFileText className="w-3.5 h-3.5" /> {t("edBoard.actions.notes")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setVitalsVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiThermometer className="w-3.5 h-3.5" /> {t("edBoard.actions.vitals")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setNursingVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiHeart className="w-3.5 h-3.5" /> {t("edBoard.actions.nursingAssessment")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setInvestigationsVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiClipboard className="w-3.5 h-3.5" /> {t("edBoard.actions.investigations")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setProceduresVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiTool className="w-3.5 h-3.5" /> {t("edBoard.actions.procedures")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setResultsVisit(row)}
                  className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline ${
                    row?.pendingResultsCount > 0 ? "text-red-600" : "text-primary"
                  }`}
                >
                  <FiCheckCircle className="w-3.5 h-3.5" /> {t("edBoard.actions.results")}
                  {row?.pendingResultsCount > 0 && (
                    <span className="ms-0.5 inline-flex items-center justify-center rounded-full bg-red-600 text-white text-[10px] w-4 h-4">
                      {row.pendingResultsCount}
                    </span>
                  )}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setMedicationsVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiPackage className="w-3.5 h-3.5" /> {t("edBoard.actions.medications")}
                </button>
              )}
              {row?.status !== "Registered" && row?.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => setRadiologyVisit(row)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FiImage className="w-3.5 h-3.5" /> {t("edBoard.actions.radiology")}
                </button>
              )}
              {nextOptions.length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleAdvance(row.id, e.target.value);
                  }}
                  className="text-xs border border-gray-300 rounded-md px-2 py-1 outline-none"
                >
                  <option value="">{t("edBoard.updateStatus")}</option>
                  {nextOptions.map((s) => (
                    <option key={s} value={s}>
                      {t(`edBoard.status.${keySlug(s)}`, { defaultValue: s })}
                    </option>
                  ))}
                </select>
              )}
            </div>
          );
        },
      },
    ],
    [vacantBays, doctorOptions, tick, t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("edBoard.title")}</h1>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => setShowForm((v) => !v)}>
            <FiPlus className="w-5 h-5" /> {t("edBoard.registerPatient")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/edBayMaster`)}>
            <GiHospitalCross className="w-5 h-5" /> {t("edBoard.bayMaster")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5" /> {t("edBoard.exit")}
          </Button>
        </div>
      </div>

      {showForm && (
        <RegisterPatientForm onClose={() => setShowForm(false)} onRegistered={refetch} />
      )}

      <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
        <DataTable columns={columns} data={visits} cardShow pageName={t("edBoard.pageName")} loading={isLoading} />
      </div>

      <TriagePanel
        open={!!triageVisit}
        onOpenChange={(open) => !open && setTriageVisit(null)}
        visit={triageVisit}
        onTriaged={() => {
          refetch();
          setTriageVisit(null);
        }}
      />

      <RequestAdmissionModal
        open={!!admissionVisit}
        onOpenChange={(open) => !open && setAdmissionVisit(null)}
        visit={admissionVisit}
      />

      <DispositionModal
        open={!!dispositionVisit}
        onOpenChange={(open) => !open && setDispositionVisit(null)}
        visit={dispositionVisit}
        onRecorded={() => {
          refetch();
          setDispositionVisit(null);
        }}
      />

      <EDConsultationModal
        open={!!notesVisit}
        onOpenChange={(open) => !open && setNotesVisit(null)}
        visit={notesVisit}
      />

      <VitalsPanel
        open={!!vitalsVisit}
        onOpenChange={(open) => !open && setVitalsVisit(null)}
        visit={vitalsVisit}
      />

      <InvestigationsPanel
        open={!!investigationsVisit}
        onOpenChange={(open) => !open && setInvestigationsVisit(null)}
        visit={investigationsVisit}
      />

      <MedicationsPanel
        open={!!medicationsVisit}
        onOpenChange={(open) => !open && setMedicationsVisit(null)}
        visit={medicationsVisit}
      />

      <RadiologyPanel
        open={!!radiologyVisit}
        onOpenChange={(open) => !open && setRadiologyVisit(null)}
        visit={radiologyVisit}
      />

      <NursingAssessmentPanel
        open={!!nursingVisit}
        onOpenChange={(open) => !open && setNursingVisit(null)}
        visit={nursingVisit}
      />

      <ProceduresPanel
        open={!!proceduresVisit}
        onOpenChange={(open) => !open && setProceduresVisit(null)}
        visit={proceduresVisit}
      />

      <ResultsReviewPanel
        open={!!resultsVisit}
        onOpenChange={(open) => !open && setResultsVisit(null)}
        visit={resultsVisit}
      />
    </div>
  );
}
