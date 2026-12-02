"use client";

import React, { useMemo, useState } from "react";
import { FiSearch, FiUser, FiX, FiCheckCircle, FiAlertTriangle, FiPlus } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useLazySearchPatientsQuery } from "@/features/api/opdWorkflowApi";
import { useUsersQuery } from "@/features/api/usersApi";
import {
  useGetLabBloodBankUnitQuery,
  useGetLabBloodBankTransfusionQuery,
} from "@/features/api/labMasterApi";
import { useLazyGetSampleByCodeQuery } from "@/features/api/labWorkflowApi";
import {
  useRecordBloodBankTypingMutation,
  useGetBloodBankPatientTypeQuery,
  useRecordBloodBankAntibodyScreenMutation,
  usePerformBloodBankCrossmatchMutation,
  useCreateBloodBankTransfusionOrderMutation,
  useIssueBloodBankUnitMutation,
  useStartBloodBankAdministrationMutation,
  useCompleteBloodBankAdministrationMutation,
  useReportBloodBankReactionMutation,
} from "@/features/api/labWorkflowApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const ABO_TYPES = ["A", "B", "AB", "O"];
const RH_TYPES = ["Positive", "Negative"];

const userLabel = (u) =>
  u?.fullName || u?.userName || [u?.firstName, u?.lastName].filter(Boolean).join(" ") || u?.email || u?.id;

const BloodBankTab = () => {
  const t = useT("lab");
  const statusLabel = (value) => t(`bloodBank.status.${keySlug(value)}`, { defaultValue: value });
  const componentLabel = (value) => t(`bloodBank.component.${keySlug(value)}`, { defaultValue: value });
  const rhLabel = (value) => t(`bloodBank.rh.${keySlug(value)}`, { defaultValue: value });
  const resultLabel = (value) => t(`bloodBank.result.${keySlug(value)}`, { defaultValue: value });
  const methodLabel = (value) => t(`bloodBank.method.${keySlug(value)}`, { defaultValue: value });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [typingSampleCode, setTypingSampleCode] = useState("");
  const [typingSampleId, setTypingSampleId] = useState(null);
  const [aboType, setAboType] = useState("O");
  const [rhType, setRhType] = useState("Positive");

  const [screenSampleCode, setScreenSampleCode] = useState("");
  const [screenSampleId, setScreenSampleId] = useState(null);
  const [screenResult, setScreenResult] = useState("Negative");
  const [screenIdentification, setScreenIdentification] = useState("");

  const [crossmatchUnitId, setCrossmatchUnitId] = useState("");
  const [crossmatchMethod, setCrossmatchMethod] = useState("Electronic");
  const [crossmatchResult, setCrossmatchResult] = useState("Compatible");

  const [orderUnitId, setOrderUnitId] = useState("");

  const [issuingId, setIssuingId] = useState(null);
  const [verifier2, setVerifier2] = useState("");
  const [reactionFor, setReactionFor] = useState(null);
  const [reactionDetails, setReactionDetails] = useState("");

  const [triggerSearch, { data: searchResult, isFetching: isSearching }] = useLazySearchPatientsQuery();
  const patients = searchResult?.data?.patients ?? [];

  const { data: usersData } = useUsersQuery({ pageSize: 200 });
  const users = usersData?.data ?? usersData ?? [];

  const { data: patientTypeData, refetch: refetchPatientType } = useGetBloodBankPatientTypeQuery(
    selectedPatient?.patientId,
    { skip: !selectedPatient }
  );
  const patientType = patientTypeData?.data;

  const { data: unitData } = useGetLabBloodBankUnitQuery({ pageSize: 500 });
  const availableUnits = useMemo(() => (unitData?.data ?? []).filter((u) => u.status === "Available"), [unitData]);
  const allUnits = unitData?.data ?? [];

  const { data: transfusionData, isLoading: isLoadingTransfusions, refetch: refetchTransfusions } =
    useGetLabBloodBankTransfusionQuery({ pageSize: 200 });
  const transfusions = useMemo(
    () => [...(transfusionData?.data ?? [])].sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn)),
    [transfusionData]
  );

  const [resolveTypingSample, { isFetching: isResolvingTyping }] = useLazyGetSampleByCodeQuery();
  const [resolveScreenSample, { isFetching: isResolvingScreen }] = useLazyGetSampleByCodeQuery();
  const [recordTyping, { isLoading: isTyping }] = useRecordBloodBankTypingMutation();
  const [recordScreen, { isLoading: isScreening }] = useRecordBloodBankAntibodyScreenMutation();
  const [performCrossmatch, { isLoading: isCrossmatching }] = usePerformBloodBankCrossmatchMutation();
  const [createOrder, { isLoading: isOrdering }] = useCreateBloodBankTransfusionOrderMutation();
  const [issueUnit, { isLoading: isIssuing }] = useIssueBloodBankUnitMutation();
  const [startAdmin, { isLoading: isStarting }] = useStartBloodBankAdministrationMutation();
  const [completeAdmin, { isLoading: isCompleting }] = useCompleteBloodBankAdministrationMutation();
  const [reportReaction, { isLoading: isReporting }] = useReportBloodBankReactionMutation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    triggerSearch({ name: searchTerm.trim() });
  };

  const handleResolveTypingSample = async () => {
    if (!typingSampleCode.trim()) return;
    try {
      const res = await resolveTypingSample(typingSampleCode.trim()).unwrap();
      setTypingSampleId(res?.data?.sampleId || null);
      if (!res?.data?.sampleId) handleApiError(t("bloodBank.toast.sampleNotFound"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleResolveScreenSample = async () => {
    if (!screenSampleCode.trim()) return;
    try {
      const res = await resolveScreenSample(screenSampleCode.trim()).unwrap();
      setScreenSampleId(res?.data?.sampleId || null);
      if (!res?.data?.sampleId) handleApiError(t("bloodBank.toast.sampleNotFound"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleRecordTyping = async () => {
    if (!selectedPatient || !typingSampleId) return;
    const user = getCurrentUser();
    try {
      const res = await recordTyping({
        patientId: selectedPatient.patientId,
        aboType,
        rhType,
        sampleId: typingSampleId,
        typedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.typingRecorded"));
      setTypingSampleCode("");
      setTypingSampleId(null);
      refetchPatientType();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleRecordScreen = async () => {
    if (!selectedPatient || !screenSampleId) return;
    const user = getCurrentUser();
    try {
      await recordScreen({
        patientId: selectedPatient.patientId,
        sampleId: screenSampleId,
        result: screenResult,
        identification: screenResult === "Positive" ? screenIdentification || null : null,
        screenedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("bloodBank.toast.screenRecorded"));
      setScreenSampleCode("");
      setScreenSampleId(null);
      setScreenIdentification("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleCrossmatch = async () => {
    if (!selectedPatient || !crossmatchUnitId) return;
    const user = getCurrentUser();
    try {
      const res = await performCrossmatch({
        patientId: selectedPatient.patientId,
        unitId: crossmatchUnitId,
        method: crossmatchMethod,
        result: crossmatchMethod === "Serologic" ? crossmatchResult : null,
        performedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.crossmatchRecorded"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleOrderTransfusion = async () => {
    if (!selectedPatient || !orderUnitId) return;
    const user = getCurrentUser();
    try {
      const res = await createOrder({
        patientId: selectedPatient.patientId,
        unitId: orderUnitId,
        orderedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.transfusionOrdered"));
      setOrderUnitId("");
      refetchTransfusions();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleIssue = async (transfusionId) => {
    const user = getCurrentUser();
    if (!verifier2) return;
    try {
      const res = await issueUnit({
        transfusionId,
        issuedBy1: user?.id || null,
        issuedBy2: verifier2,
      }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.unitIssued"));
      setIssuingId(null);
      setVerifier2("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleStart = async (transfusionId) => {
    const user = getCurrentUser();
    try {
      const res = await startAdmin({ transfusionId, startedBy: user?.id || null }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.administrationStarted"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleComplete = async (transfusionId) => {
    const user = getCurrentUser();
    try {
      const res = await completeAdmin({ transfusionId, completedBy: user?.id || null }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.transfusionCompleted"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleReportReaction = async (transfusionId) => {
    if (!reactionDetails.trim()) return;
    const user = getCurrentUser();
    try {
      const res = await reportReaction({
        transfusionId,
        reactionDetails: reactionDetails.trim(),
        reportedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.message || t("bloodBank.toast.reactionReported"));
      setReactionFor(null);
      setReactionDetails("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const transfusionColumns = [
    {
      header: t("bloodBank.columns.patient"),
      accessor: "patientName",
      render: (row) => (
        <div>
          <div>{row?.patientName}</div>
          {row?.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
        </div>
      ),
    },
    { header: t("bloodBank.columns.unit"), accessor: "unitNumber" },
    { header: t("bloodBank.columns.status"), accessor: "status", render: (row) => statusLabel(row.status) },
    {
      header: t("bloodBank.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex flex-col gap-1 items-start">
          {row.status === "Ordered" && (
            issuingId === row.id ? (
              <div className="flex flex-col gap-1">
                <select className={inputClass} value={verifier2} onChange={(e) => setVerifier2(e.target.value)}>
                  <option value="">{t("bloodBank.select2ndVerifier")}</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{userLabel(u)}</option>)}
                </select>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setIssuingId(null)}>{t("common.cancel")}</Button>
                  <Button size="sm" variant="primary" loading={isIssuing} disabled={!verifier2} onClick={() => handleIssue(row.id)}>{t("bloodBank.confirmIssue")}</Button>
                </div>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setIssuingId(row.id)}>{t("bloodBank.issueTwoPerson")}</Button>
            )
          )}
          {row.status === "Issued" && (
            <Button size="sm" variant="outline" loading={isStarting} onClick={() => handleStart(row.id)}>{t("bloodBank.startAdministration")}</Button>
          )}
          {row.status === "Administered" && (
            <Button size="sm" variant="primary" loading={isCompleting} onClick={() => handleComplete(row.id)}>{t("bloodBank.complete")}</Button>
          )}
          {(row.status === "Administered" || row.status === "Completed") && (
            reactionFor === row.id ? (
              <div className="flex flex-col gap-1">
                <textarea className={`${inputClass} min-h-[50px]`} value={reactionDetails} onChange={(e) => setReactionDetails(e.target.value)} placeholder={t("bloodBank.reactionDetailsPlaceholder")} />
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setReactionFor(null)}>{t("common.cancel")}</Button>
                  <Button size="sm" variant="dangerOutline" loading={isReporting} onClick={() => handleReportReaction(row.id)}>{t("bloodBank.report")}</Button>
                </div>
              </div>
            ) : (
              <button className="text-xs text-red-600 cursor-pointer" onClick={() => { setReactionFor(row.id); setReactionDetails(""); }}>
                {t("bloodBank.reportReaction")}
              </button>
            )
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <span className={labelClass}>{t("bloodBank.patient")}</span>
          {selectedPatient ? (
            <div className="flex items-center justify-between rounded-lg border border-[#446986]/30 bg-[#446986]/5 p-3">
              <div className="flex items-center gap-3">
                <FiUser className="w-5 h-5 text-[#446986]" />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{selectedPatient.fullName}</p>
                  <p className="text-xs text-gray-500">{t("bloodBank.mrn")}: <bdi>{selectedPatient.mrn}</bdi></p>
                </div>
              </div>
              <button type="button" aria-label={t("common.remove")} onClick={() => setSelectedPatient(null)} className="text-gray-400 hover:text-red-500 cursor-pointer">
                <FiX className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSearch} className="flex gap-2">
                <input className={inputClass} placeholder={t("bloodBank.searchPatientPlaceholder")} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <Button type="submit" variant="outline" size="sm" aria-label={t("common.search")}><FiSearch className="w-4 h-4" /></Button>
              </form>
              {isSearching && <p className="text-xs text-gray-400 mt-2">{t("bloodBank.searching")}</p>}
              {!isSearching && patients.length > 0 && (
                <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-gray-200 divide-y">
                  {patients.map((p) => (
                    <button key={p.patientId} type="button" onClick={() => setSelectedPatient(p)} className="w-full text-start p-3 hover:bg-gray-50 cursor-pointer">
                      <p className="text-sm font-medium text-gray-800">{p.fullName}</p>
                      <p className="text-xs text-gray-500">{t("bloodBank.mrn")}: <bdi>{p.mrn}</bdi> · {t("bloodBank.genderAge", { gender: p.gender, age: p.age })}</p>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {selectedPatient && (
            <div className="mt-4 rounded-lg border p-3">
              <p className="text-xs font-semibold text-gray-700 mb-1">{t("bloodBank.typeOnRecord")}</p>
              {!patientType && <p className="text-xs text-gray-400">{t("bloodBank.noTypingOnRecord")}</p>}
              {patientType && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium"><bdi>{patientType.aboType}{patientType.rhType === "Positive" ? "+" : "-"}</bdi></span>
                  {patientType.isConfirmed ? (
                    <span className="text-xs px-2 py-0.5 rounded-full border bg-green-50 text-green-700 border-green-200 flex items-center gap-1">
                      <FiCheckCircle className="w-3 h-3" /> {t("bloodBank.confirmed")}
                    </span>
                  ) : patientType.hasDiscrepancy ? (
                    <span className="text-xs px-2 py-0.5 rounded-full border bg-red-50 text-red-700 border-red-200 flex items-center gap-1">
                      <FiAlertTriangle className="w-3 h-3" /> {t("bloodBank.discrepancy")}
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full border bg-orange-50 text-orange-700 border-orange-200">
                      {t("bloodBank.awaitingSecondTyping")}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {selectedPatient && (
          <div className="rounded-2xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("bloodBank.recordTyping")}</h3>
            <div className="flex gap-2 mb-2">
              <input className={inputClass} value={typingSampleCode} onChange={(e) => { setTypingSampleCode(e.target.value); setTypingSampleId(null); }} placeholder={t("bloodBank.sampleCodeExamplePlaceholder")} />
              <Button size="sm" variant="outline" loading={isResolvingTyping} onClick={handleResolveTypingSample}>{t("bloodBank.resolve")}</Button>
            </div>
            {typingSampleId && <p className="text-xs text-green-700 mb-2">{t("bloodBank.sampleResolved")}</p>}
            <div className="flex gap-2 mb-2">
              <select className={inputClass} value={aboType} onChange={(e) => setAboType(e.target.value)}>
                {ABO_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
              <select className={inputClass} value={rhType} onChange={(e) => setRhType(e.target.value)}>
                {RH_TYPES.map((r) => <option key={r} value={r}>{rhLabel(r)}</option>)}
              </select>
            </div>
            <Button size="sm" variant="danger" loading={isTyping} disabled={!typingSampleId} onClick={handleRecordTyping}>{t("bloodBank.submitTyping")}</Button>

            <h3 className="text-sm font-semibold text-gray-800 mt-5 mb-3">{t("bloodBank.antibodyScreen")}</h3>
            <div className="flex gap-2 mb-2">
              <input className={inputClass} value={screenSampleCode} onChange={(e) => { setScreenSampleCode(e.target.value); setScreenSampleId(null); }} placeholder={t("bloodBank.sampleCodePlaceholder")} />
              <Button size="sm" variant="outline" loading={isResolvingScreen} onClick={handleResolveScreenSample}>{t("bloodBank.resolve")}</Button>
            </div>
            {screenSampleId && <p className="text-xs text-green-700 mb-2">{t("bloodBank.sampleResolved")}</p>}
            <select className={inputClass} value={screenResult} onChange={(e) => setScreenResult(e.target.value)}>
              <option value="Negative">{resultLabel("Negative")}</option>
              <option value="Positive">{resultLabel("Positive")}</option>
            </select>
            {screenResult === "Positive" && (
              <input className={`${inputClass} mt-2`} value={screenIdentification} onChange={(e) => setScreenIdentification(e.target.value)} placeholder={t("bloodBank.antibodyIdentificationPlaceholder")} />
            )}
            <div className="mt-2">
              <Button size="sm" variant="danger" loading={isScreening} disabled={!screenSampleId} onClick={handleRecordScreen}>{t("bloodBank.submitScreen")}</Button>
            </div>
          </div>
        )}

        {selectedPatient && (
          <div className="rounded-2xl border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("bloodBank.crossmatch")}</h3>
            <select className={inputClass} value={crossmatchUnitId} onChange={(e) => setCrossmatchUnitId(e.target.value)}>
              <option value="">{t("bloodBank.selectAvailableUnit")}</option>
              {availableUnits.map((u) => <option key={u.id} value={u.id}>{u.unitNumber} ({u.bloodType} {componentLabel(u.component)})</option>)}
            </select>
            <div className="flex gap-2 mt-2">
              <select className={inputClass} value={crossmatchMethod} onChange={(e) => setCrossmatchMethod(e.target.value)}>
                <option value="Electronic">{methodLabel("Electronic")}</option>
                <option value="Serologic">{methodLabel("Serologic")}</option>
              </select>
              {crossmatchMethod === "Serologic" && (
                <select className={inputClass} value={crossmatchResult} onChange={(e) => setCrossmatchResult(e.target.value)}>
                  <option value="Compatible">{resultLabel("Compatible")}</option>
                  <option value="Incompatible">{resultLabel("Incompatible")}</option>
                </select>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {t("bloodBank.electronicCrossmatchNote")}
            </p>
            <div className="mt-2">
              <Button size="sm" variant="danger" loading={isCrossmatching} disabled={!crossmatchUnitId} onClick={handleCrossmatch}>{t("bloodBank.performCrossmatch")}</Button>
            </div>

            <h3 className="text-sm font-semibold text-gray-800 mt-5 mb-3">{t("bloodBank.orderTransfusion")}</h3>
            <select className={inputClass} value={orderUnitId} onChange={(e) => setOrderUnitId(e.target.value)}>
              <option value="">{t("bloodBank.selectUnitNeedsCrossmatch")}</option>
              {allUnits.map((u) => <option key={u.id} value={u.id}>{u.unitNumber} ({u.bloodType} {componentLabel(u.component)}) — {statusLabel(u.status)}</option>)}
            </select>
            <div className="mt-2">
              <Button size="sm" variant="danger" loading={isOrdering} disabled={!orderUnitId} onClick={handleOrderTransfusion}>
                <FiPlus className="w-4 h-4" /> {t("bloodBank.orderTransfusion")}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("bloodBank.transfusionWorklist")}</h3>
        {isLoadingTransfusions ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable columns={transfusionColumns} data={transfusions} cardShow={true} pageName={t("bloodBank.tableName")} />
        )}
      </div>
    </div>
  );
};

export default BloodBankTab;
