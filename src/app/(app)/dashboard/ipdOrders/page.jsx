"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiClipboard } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TimeConvert from "@/components/helper/TimeConverter";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import { useGetLabTestMasterQuery } from "@/features/api/labMasterApi";
import {
  useCreateOrderMutation,
  useGetOrdersByAdmissionQuery,
  useLazyGetResultByOrderItemQuery,
} from "@/features/api/labWorkflowApi";
import {
  useGetRadiologyStudyMasterQuery,
  useCreateRadiologyOrderMutation,
  useGetRadiologyOrdersByAdmissionQuery,
  useLazyGetRadiologyReportByOrderItemQuery,
} from "@/features/api/radiologyApi";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Inpatient Orders — one encounter-scoped order list across order types, the
// way Epic's Orders activity / Cerner PowerOrders present it: place orders
// (priority, indication, linked diagnosis) and follow each one through its
// own lifecycle. Lab and imaging are written to the same Lab_Order /
// Radiology_Order records the OPD and ED stations use (FHIR
// ServiceRequest.encounter = the admission), so the lab/radiology worklists
// receive them with no bridge. Collection, performance and reporting stay on
// those departments' own worklists.
const PRIORITY_OPTIONS = ["Routine", "Urgent", "Stat"];
const LATERALITY_OPTIONS = ["NA", "Left", "Right", "Bilateral"];

const STATUS_STYLES = {
  Ordered: "bg-slate-100 text-slate-600",
  SampleCollected: "bg-blue-50 text-blue-700 border border-blue-200",
  Received: "bg-blue-50 text-blue-700 border border-blue-200",
  Scheduled: "bg-blue-50 text-blue-700 border border-blue-200",
  Arrived: "bg-blue-50 text-blue-700 border border-blue-200",
  Processing: "bg-amber-50 text-amber-700 border border-amber-200",
  InProgress: "bg-amber-50 text-amber-700 border border-amber-200",
  ResultEntered: "bg-amber-50 text-amber-700 border border-amber-200",
  PreliminaryReport: "bg-amber-50 text-amber-700 border border-amber-200",
  Verified: "bg-green-50 text-green-700 border border-green-200",
  Completed: "bg-green-50 text-green-700 border border-green-200",
  FinalReport: "bg-green-50 text-green-700 border border-green-200",
  Rejected: "bg-red-50 text-red-700 border border-red-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};
const LAB_RESULT_STATUSES = new Set(["ResultEntered", "Verified", "Completed"]);
const RAD_REPORT_STATUSES = new Set(["PreliminaryReport", "FinalReport"]);

const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:ring-primary focus:ring-1 text-sm";
const smallInputClass = "rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none";

const asList = (response) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const diagnosisLabel = (d) => `${d?.icdCode || d?.diagnosisCode || ""} ${d?.name || d?.diagnosisName || ""}`.trim();

const IpdOrdersPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");
  const currentUser = getCurrentUser();

  const { data: admissionResp } = useGetAdmissionByIdQuery({ id: admissionId }, { skip: !admissionId });
  const admission = admissionResp?.data;
  const isAdmitted = admission?.status === "Admitted";

  const { data: labOrdersResp, refetch: refetchLab } = useGetOrdersByAdmissionQuery(admissionId, {
    skip: !admissionId,
    refetchOnMountOrArgChange: true,
  });
  const { data: radOrdersResp, refetch: refetchRad } = useGetRadiologyOrdersByAdmissionQuery(admissionId, {
    skip: !admissionId,
    refetchOnMountOrArgChange: true,
  });

  const { data: testData } = useGetLabTestMasterQuery({ pageSize: 1000 }, { skip: !admissionId });
  const tests = testData?.data ?? [];
  const { data: studyData } = useGetRadiologyStudyMasterQuery({ pageSize: 1000 }, { skip: !admissionId });
  const studies = studyData?.data ?? [];
  const { data: diagnosesResp } = useGetDiagnosisMasterQuery(undefined, { skip: !admissionId });
  const diagnosisOptions = useMemo(() => asList(diagnosesResp), [diagnosesResp]);

  const [createLabOrder] = useCreateOrderMutation();
  const [createRadOrder] = useCreateRadiologyOrderMutation();
  const [fetchLabResult] = useLazyGetResultByOrderItemQuery();
  const [fetchRadReport] = useLazyGetRadiologyReportByOrderItemQuery();

  const [orderType, setOrderType] = useState("lab");
  const [searchValue, setSearchValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedTests, setSelectedTests] = useState([]);
  const [selectedStudies, setSelectedStudies] = useState([]);
  const [radPriority, setRadPriority] = useState("Routine");
  const [radIndication, setRadIndication] = useState("");
  const [radDiagnosisId, setRadDiagnosisId] = useState("");
  const [saving, setSaving] = useState(false);
  const [viewer, setViewer] = useState(null);

  const suggestions = useMemo(() => {
    const lower = searchValue.trim().toLowerCase();
    if (!lower) return [];
    const source = orderType === "lab" ? tests : studies;
    return source
      .filter((x) => (x.code && x.code.toLowerCase().includes(lower)) || (x.name && x.name.toLowerCase().includes(lower)))
      .slice(0, 25);
  }, [orderType, tests, studies, searchValue]);

  const addTest = (t) => {
    if (!selectedTests.some((x) => x.id === t.id)) {
      setSelectedTests((prev) => [
        ...prev,
        { id: t.id, code: t.code || "", name: t.name || "", priority: "Routine", indication: "", diagnosisId: "" },
      ]);
    }
    setSearchValue("");
    setShowSuggestions(false);
  };
  const addStudy = (s) => {
    if (!selectedStudies.some((x) => x.studyId === s.id)) {
      setSelectedStudies((prev) => [
        ...prev,
        { studyId: s.id, code: s.code, name: s.name, modality: s.modality, laterality: "NA", contrastRequired: !!s.requiresContrast },
      ]);
    }
    setSearchValue("");
    setShowSuggestions(false);
  };
  const updateTest = (id, field, value) =>
    setSelectedTests((prev) => prev.map((x) => (x.id === id ? { ...x, [field]: value } : x)));
  const updateStudy = (studyId, field, value) =>
    setSelectedStudies((prev) => prev.map((x) => (x.studyId === studyId ? { ...x, [field]: value } : x)));

  const handlePlaceLabOrders = async () => {
    setSaving(true);
    try {
      for (const item of selectedTests) {
        await createLabOrder(
          buildCreatePayload({
            patientId: admission?.patientId,
            ipdAdmissionId: admissionId,
            testIds: [item.id],
            priority: item.priority,
            orderedBy: currentUser?.id || null,
            indication: item.indication || null,
            diagnosisId: item.diagnosisId || null,
          })
        ).unwrap();
        setSelectedTests((prev) => prev.filter((x) => x.id !== item.id));
      }
      handleApiSuccess(t("ipdOrders.toast.labPlaced"));
    } catch (error) {
      handleApiError(error?.data || error, t("ipdOrders.toast.labFailed"));
    } finally {
      await refetchLab();
      setSaving(false);
    }
  };

  const handlePlaceRadiologyOrder = async () => {
    if (selectedStudies.length === 0) return;
    setSaving(true);
    try {
      await createRadOrder(
        buildCreatePayload({
          patientId: admission?.patientId,
          ipdAdmissionId: admissionId,
          items: selectedStudies.map((s) => ({ studyId: s.studyId, laterality: s.laterality, contrastRequired: s.contrastRequired })),
          priority: radPriority,
          orderedBy: currentUser?.id || null,
          indication: radIndication || null,
          diagnosisId: radDiagnosisId || null,
        })
      ).unwrap();
      setSelectedStudies([]);
      setRadIndication("");
      setRadDiagnosisId("");
      setRadPriority("Routine");
      handleApiSuccess(t("ipdOrders.toast.radPlaced"));
    } catch (error) {
      handleApiError(error?.data || error, t("ipdOrders.toast.radFailed"));
    } finally {
      await refetchRad();
      setSaving(false);
    }
  };

  // One unified, newest-first order list across both order types.
  const orderRows = useMemo(() => {
    const labItems = (labOrdersResp?.data?.items ?? labOrdersResp?.items ?? []).map((i) => ({
      id: `lab-${i.orderItemId}`,
      itemId: i.orderItemId,
      type: "Laboratory",
      name: i.testName || "-",
      detail: "",
      priority: i.priority,
      status: i.status || "Ordered",
      orderDate: i.orderDate,
      orderNumber: i.orderNumber,
      indication: i.indication,
      diagnosis: i.diagnosisName,
    }));
    const radItems = (radOrdersResp?.data?.items ?? radOrdersResp?.items ?? []).map((i) => ({
      id: `rad-${i.orderItemId}`,
      itemId: i.orderItemId,
      type: "Radiology",
      name: i.studyName || "-",
      detail: [
        i.modality,
        i.laterality && i.laterality !== "NA"
          ? t(`ipdOrders.laterality.${keySlug(i.laterality)}`, { defaultValue: i.laterality })
          : null,
        i.contrastRequired ? t("ipdOrders.contrast") : null,
      ]
        .filter(Boolean)
        .join(" · "),
      priority: i.priority,
      status: i.status || "Ordered",
      orderDate: i.orderDate,
      orderNumber: i.orderNumber,
      indication: i.indication,
      diagnosis: i.diagnosisName,
    }));
    return [...labItems, ...radItems].sort((a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0));
  }, [labOrdersResp, radOrdersResp, t]);

  const handleView = async (row) => {
    try {
      if (row.type === "Laboratory") {
        const res = await fetchLabResult(row.itemId).unwrap();
        setViewer({ row, lab: res?.data ?? res });
      } else {
        const res = await fetchRadReport(row.itemId).unwrap();
        setViewer({ row, rad: res?.data ?? res });
      }
    } catch {
      setViewer({ row });
    }
  };

  const columns = [
    {
      header: t("ipdOrders.columns.order"),
      accessor: "name",
      render: (row) => (
        <div>
          <div className="text-sm text-gray-800">{row.name}</div>
          <div className="text-[10px] text-gray-400">
            {t(`ipdOrders.type.${keySlug(row.type)}`, { defaultValue: row.type })}
            {row.detail ? ` · ${row.detail}` : ""} · <bdi>{row.orderNumber}</bdi>
          </div>
        </div>
      ),
    },
    {
      header: t("ipdOrders.columns.priority"),
      accessor: "priority",
      render: (row) =>
        row.priority
          ? t(`ipdOrders.priority.${keySlug(row.priority)}`, { defaultValue: row.priority })
          : "-",
    },
    {
      header: t("ipdOrders.columns.status"),
      accessor: "status",
      render: (row) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[row.status] || STATUS_STYLES.Ordered}`}>
          {t(`ipdOrders.status.${keySlug(row.status)}`, { defaultValue: row.status })}
        </span>
      ),
    },
    {
      header: t("ipdOrders.columns.indication"),
      accessor: "indication",
      render: (row) => (
        <div className="text-xs text-gray-600 max-w-[220px]">
          {row.indication || "-"}
          {row.diagnosis && <div className="text-[10px] text-gray-400">{row.diagnosis}</div>}
        </div>
      ),
    },
    {
      header: t("ipdOrders.columns.ordered"),
      accessor: "orderDate",
      render: (row) => <span className="text-xs text-gray-500">{TimeConvert({ utcDateTime: row.orderDate, showTime: true })}</span>,
    },
    {
      header: t("ipdOrders.columns.result"),
      accessor: "action",
      render: (row) =>
        (row.type === "Laboratory" ? LAB_RESULT_STATUSES : RAD_REPORT_STATUSES).has(row.status) ? (
          <button type="button" onClick={() => handleView(row)} className="text-xs font-medium text-[#446986] hover:underline">
            {row.type === "Laboratory" ? t("ipdOrders.viewResult") : t("ipdOrders.viewReport")}
          </button>
        ) : (
          <span className="text-xs text-gray-400">{row.type === "Laboratory" ? t("ipdOrders.pendingLab") : t("ipdOrders.pendingRad")}</span>
        ),
    },
  ];

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("ipdOrders.picker.title")}
        description={t("ipdOrders.picker.description")}
        onSelect={(a) => router.replace(`/dashboard/ipdOrders?admissionId=${a.id}`)}
      />
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiClipboard className="w-5 h-5" /> {t("ipdOrders.title")}
          </h1>
        </div>
        <Button variant="outline" onClick={() => router.push("/dashboard/ipdOrders")}>
          <GiExitDoor className="w-5 h-5" /> {t("ipdOrders.exit")}
        </Button>
      </div>

      {admission && <InpatientPatientBanner admission={admission} />}

      {/* ── Place an order ─────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-8">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">{t("ipdOrders.placeOrder")}</h2>
          <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden text-sm">
            {[
              ["lab", t("ipdOrders.type.laboratory")],
              ["rad", t("ipdOrders.type.radiology")],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setOrderType(key);
                  setSearchValue("");
                }}
                className={`px-4 py-1.5 font-medium transition ${
                  orderType === key ? "bg-[#446986] text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!isAdmitted && admission ? (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {t("ipdOrders.notAdmitted")}
          </p>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder={orderType === "lab" ? t("ipdOrders.search.lab") : t("ipdOrders.search.rad")}
                value={searchValue}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setShowSuggestions(true);
                }}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                onFocus={() => searchValue && setShowSuggestions(true)}
                className={inputClass}
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full start-0 end-0 mt-1 max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  {suggestions.map((item) => (
                    <div
                      key={item.id}
                      onMouseDown={() => (orderType === "lab" ? addTest(item) : addStudy(item))}
                      className="flex items-center gap-3 px-3.5 py-2 cursor-pointer hover:bg-gray-50"
                    >
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-1.5 py-0.5 font-mono shrink-0">
                        {orderType === "lab" ? item.code : item.modality}
                      </span>
                      <span className="text-sm text-gray-700 flex-1">{item.name}</span>
                      {orderType === "rad" && item.requiresContrast && <span className="text-[10px] text-amber-600">{t("ipdOrders.contrast")}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {orderType === "lab" && selectedTests.length > 0 && (
              <div className="space-y-2">
                {selectedTests.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0">{item.code || "-"}</span>
                      <span className="text-sm text-gray-800 flex-1">{item.name}</span>
                      <select value={item.priority} onChange={(e) => updateTest(item.id, "priority", e.target.value)} className={smallInputClass}>
                        {PRIORITY_OPTIONS.map((p) => (
                          <option key={p} value={p}>
                            {t(`ipdOrders.priority.${keySlug(p)}`, { defaultValue: p })}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setSelectedTests((prev) => prev.filter((x) => x.id !== item.id))}
                        className="text-gray-400 hover:text-red-500 text-xs"
                      >
                        {t("common.remove")}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        value={item.indication}
                        onChange={(e) => updateTest(item.id, "indication", e.target.value)}
                        placeholder={t("ipdOrders.indicationLab")}
                        className={`${smallInputClass} flex-1 min-w-[200px]`}
                      />
                      <select
                        value={item.diagnosisId}
                        onChange={(e) => updateTest(item.id, "diagnosisId", e.target.value)}
                        className={`${smallInputClass} max-w-[220px]`}
                      >
                        <option value="">{t("ipdOrders.diagnosisNone")}</option>
                        {diagnosisOptions.map((d) => (
                          <option key={d.id} value={d.id}>
                            {diagnosisLabel(d)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end">
                  <Button type="button" variant="danger" onClick={handlePlaceLabOrders} disabled={saving}>
                    {saving ? t("ipdOrders.placing") : t("ipdOrders.placeLab")}
                  </Button>
                </div>
              </div>
            )}

            {orderType === "rad" && selectedStudies.length > 0 && (
              <div className="space-y-2">
                {selectedStudies.map((item) => (
                  <div key={item.studyId} className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0">{item.modality}</span>
                      <span className="text-sm text-gray-800 flex-1">{item.name}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedStudies((prev) => prev.filter((x) => x.studyId !== item.studyId))}
                        className="text-gray-400 hover:text-red-500 text-xs"
                      >
                        {t("common.remove")}
                      </button>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap ps-1">
                      <select value={item.laterality} onChange={(e) => updateStudy(item.studyId, "laterality", e.target.value)} className={smallInputClass}>
                        {LATERALITY_OPTIONS.map((l) => (
                          <option key={l} value={l}>
                            {t(`ipdOrders.laterality.${keySlug(l)}`, { defaultValue: l })}
                          </option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1.5 text-xs text-gray-600">
                        <input
                          type="checkbox"
                          checked={item.contrastRequired}
                          onChange={(e) => updateStudy(item.studyId, "contrastRequired", e.target.checked)}
                        />
                        {t("ipdOrders.contrast")}
                      </label>
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <select value={radPriority} onChange={(e) => setRadPriority(e.target.value)} className={`${smallInputClass} py-1.5`}>
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {t(`ipdOrders.priority.${keySlug(p)}`, { defaultValue: p })}
                      </option>
                    ))}
                  </select>
                  <input
                    value={radIndication}
                    onChange={(e) => setRadIndication(e.target.value)}
                    placeholder={t("ipdOrders.indicationRad")}
                    className={`${smallInputClass} py-1.5`}
                  />
                  <select value={radDiagnosisId} onChange={(e) => setRadDiagnosisId(e.target.value)} className={`${smallInputClass} py-1.5`}>
                    <option value="">{t("ipdOrders.diagnosisNone")}</option>
                    {diagnosisOptions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {diagnosisLabel(d)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end">
                  <Button type="button" variant="danger" onClick={handlePlaceRadiologyOrder} disabled={saving}>
                    {saving ? t("ipdOrders.placing") : t("ipdOrders.placeRad")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Orders for this admission ──────────────────────────────── */}
      <h2 className="text-lg font-semibold text-gray-800 mb-2">{t("ipdOrders.listTitle")}</h2>
      {orderRows.length > 0 ? (
        <div className="bg-white border border-gray-200 rounded-md p-2">
          <DataTable columns={columns} data={orderRows} height="auto" cardShow="true" showSearchAndFilter={false} showGlobalSearch={false} />
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-md p-10 text-center text-sm text-gray-500">
          {t("ipdOrders.empty")}
        </div>
      )}

      {viewer && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">{viewer.row.name}</p>
            <button type="button" onClick={() => setViewer(null)} className="text-xs text-gray-400 hover:text-gray-600">
              {t("common.close")}
            </button>
          </div>
          {viewer.lab && (
            <>
              <p className="text-xs text-gray-600">
                {t("ipdOrders.viewer.result")}{" "}
                <span className="font-medium text-gray-800">
                  <bdi>
                    {viewer.lab.resultValue ?? "-"} {viewer.lab.unit || ""}
                  </bdi>
                </span>
              </p>
              <p className="text-xs text-gray-600">
                {t("ipdOrders.viewer.referenceRange")} <bdi>{viewer.lab.referenceRange || "-"}</bdi>
              </p>
              <p className="text-xs text-gray-600">
                {t("ipdOrders.viewer.abnormal", { value: viewer.lab.isAbnormal ? t("common.yes") : t("common.no") })} ·{" "}
                {t("ipdOrders.viewer.critical", { value: viewer.lab.isCritical ? t("common.yes") : t("common.no") })}
              </p>
            </>
          )}
          {viewer.rad && (
            <>
              <p className="text-xs text-gray-600">
                <span className="font-medium">{t("ipdOrders.viewer.findings")}</span> {viewer.rad.findings || "-"}
              </p>
              <p className="text-xs text-gray-600">
                <span className="font-medium">{t("ipdOrders.viewer.impression")}</span> {viewer.rad.impression || "-"}
              </p>
              <p className="text-xs text-gray-600">
                {t("ipdOrders.viewer.status", {
                  status: viewer.rad.reportStatus
                    ? t(`ipdOrders.status.${keySlug(viewer.rad.reportStatus)}`, { defaultValue: viewer.rad.reportStatus })
                    : "-",
                })}
                {viewer.rad.isCritical && <span className="ms-2 text-red-600 font-semibold">{t("ipdOrders.viewer.criticalFinding")}</span>}
              </p>
            </>
          )}
          {!viewer.lab && !viewer.rad && <p className="text-xs text-gray-400">{t("ipdOrders.viewer.notAvailable")}</p>}
        </div>
      )}
    </div>
  );
};

export default IpdOrdersPage;
