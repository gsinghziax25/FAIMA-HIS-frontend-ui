"use client";

import React, { useMemo, useState } from "react";
import { FiSearch, FiUser, FiX, FiPlus, FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useLazySearchPatientsQuery } from "@/features/api/opdWorkflowApi";
import {
  useGetLabAPCaseQuery,
  useCreateLabAPCaseMutation,
  useRecordLabAPGrossExamMutation,
  useAddLabAPBlockMutation,
  useAddLabAPSlideMutation,
  useSaveLabAPDraftReportMutation,
  useSignOutLabAPReportMutation,
  useAmendLabAPReportMutation,
  useLazyGetLabAPBlockBarcodeSvgQuery,
  useLazyGetLabAPSlideBarcodeSvgQuery,
  useGetLabAPBlockQuery,
  useGetLabAPSlideQuery,
  useGetLabAPSynopticReportQuery,
} from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const STATUS_BADGE = {
  Accessioned: "bg-gray-100 text-gray-700 border-gray-200",
  Grossed: "bg-blue-50 text-blue-700 border-blue-200",
  Blocked: "bg-blue-50 text-blue-700 border-blue-200",
  DiagnosisPending: "bg-orange-50 text-orange-700 border-orange-200",
  SignedOut: "bg-green-50 text-green-700 border-green-200",
  Amended: "bg-purple-50 text-purple-700 border-purple-200",
};

const AnatomicPathologyTab = () => {
  const t = useT("lab");
  const statusLabel = (value) => t(`anatomicPath.status.${keySlug(value)}`, { defaultValue: value });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [specimenDescription, setSpecimenDescription] = useState("");
  const [priority, setPriority] = useState("Routine");

  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [grossDescription, setGrossDescription] = useState("");
  const [measurements, setMeasurements] = useState("");

  const [blockNumber, setBlockNumber] = useState("");
  const [blockDescription, setBlockDescription] = useState("");
  const [slideFormFor, setSlideFormFor] = useState(null);
  const [slideNumber, setSlideNumber] = useState("");
  const [stainType, setStainType] = useState("H&E");
  const [barcodeSvg, setBarcodeSvg] = useState(null);

  const [protocol, setProtocol] = useState("");
  const [diagnosisText, setDiagnosisText] = useState("");
  const [amending, setAmending] = useState(false);
  const [amendReason, setAmendReason] = useState("");

  const [triggerSearch, { data: searchResult, isFetching: isSearching }] = useLazySearchPatientsQuery();
  const patients = searchResult?.data?.patients ?? [];

  const { data: caseData, isLoading: isLoadingCases } = useGetLabAPCaseQuery({ pageSize: 200 });
  const cases = useMemo(
    () => [...(caseData?.data ?? [])].sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn)),
    [caseData]
  );
  const selectedCase = cases.find((c) => c.id === selectedCaseId) || null;

  const { data: blockData } = useGetLabAPBlockQuery({ pageSize: 500 });
  const blocks = useMemo(() => (blockData?.data ?? []).filter((b) => b.caseId === selectedCaseId), [blockData, selectedCaseId]);

  const { data: slideData } = useGetLabAPSlideQuery({ pageSize: 500 });
  const slidesByBlock = useMemo(() => {
    const all = slideData?.data ?? [];
    const map = {};
    for (const b of blocks) map[b.id] = all.filter((s) => s.blockId === b.id);
    return map;
  }, [slideData, blocks]);

  const { data: reportData } = useGetLabAPSynopticReportQuery({ pageSize: 500 });
  const reportsForCase = useMemo(
    () => (reportData?.data ?? []).filter((r) => r.caseId === selectedCaseId).sort((a, b) => b.version - a.version),
    [reportData, selectedCaseId]
  );
  const draftReport = reportsForCase.find((r) => r.status === "Draft");
  const signedReport = reportsForCase.find((r) => r.status === "SignedOut");

  const [createCase, { isLoading: isCreating }] = useCreateLabAPCaseMutation();
  const [recordGrossExam, { isLoading: isSavingGross }] = useRecordLabAPGrossExamMutation();
  const [addBlock, { isLoading: isAddingBlock }] = useAddLabAPBlockMutation();
  const [addSlide, { isLoading: isAddingSlide }] = useAddLabAPSlideMutation();
  const [saveDraft, { isLoading: isSavingDraft }] = useSaveLabAPDraftReportMutation();
  const [signOut, { isLoading: isSigningOut }] = useSignOutLabAPReportMutation();
  const [amendReport, { isLoading: isAmending }] = useAmendLabAPReportMutation();
  const [fetchBlockBarcode] = useLazyGetLabAPBlockBarcodeSvgQuery();
  const [fetchSlideBarcode] = useLazyGetLabAPSlideBarcodeSvgQuery();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    triggerSearch({ name: searchTerm.trim() });
  };

  const handleCreateCase = async () => {
    if (!selectedPatient) return;
    const user = getCurrentUser();
    try {
      const res = await createCase({
        patientId: selectedPatient.patientId,
        specimenDescription: specimenDescription || null,
        priority,
        orderedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.message || t("anatomicPath.toast.caseAccessioned"));
      setSelectedCaseId(res?.data?.id || null);
      setSpecimenDescription("");
      setSelectedPatient(null);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleSaveGross = async () => {
    if (!selectedCaseId || !grossDescription.trim()) return;
    const user = getCurrentUser();
    try {
      await recordGrossExam({
        caseId: selectedCaseId,
        description: grossDescription.trim(),
        measurements: measurements || null,
        performedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("anatomicPath.toast.grossRecorded"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddBlock = async () => {
    if (!selectedCaseId || !blockNumber.trim()) return;
    const user = getCurrentUser();
    try {
      await addBlock({
        caseId: selectedCaseId,
        blockNumber: blockNumber.trim(),
        description: blockDescription || null,
        createdBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("anatomicPath.toast.blockAdded"));
      setBlockNumber("");
      setBlockDescription("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddSlide = async (blockId) => {
    if (!slideNumber.trim()) return;
    const user = getCurrentUser();
    try {
      await addSlide({
        blockId,
        slideNumber: slideNumber.trim(),
        stainType,
        preparedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("anatomicPath.toast.slideAdded"));
      setSlideFormFor(null);
      setSlideNumber("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleShowBlockBarcode = async (blockId) => {
    try {
      const svg = await fetchBlockBarcode(blockId).unwrap();
      setBarcodeSvg(svg);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleShowSlideBarcode = async (slideId) => {
    try {
      const svg = await fetchSlideBarcode(slideId).unwrap();
      setBarcodeSvg(svg);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleSaveDraft = async () => {
    if (!selectedCaseId || !diagnosisText.trim()) return;
    const user = getCurrentUser();
    try {
      await saveDraft({
        caseId: selectedCaseId,
        protocol: protocol || null,
        diagnosisText: diagnosisText.trim(),
        savedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("anatomicPath.toast.draftSaved"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleSignOut = async () => {
    if (!selectedCaseId) return;
    const user = getCurrentUser();
    try {
      const res = await signOut({ caseId: selectedCaseId, signedOutBy: user?.id || null }).unwrap();
      handleApiSuccess(res?.message || t("anatomicPath.toast.signedOut"));
      setDiagnosisText("");
      setProtocol("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAmend = async () => {
    if (!selectedCaseId || !diagnosisText.trim() || !amendReason.trim()) return;
    const user = getCurrentUser();
    try {
      const res = await amendReport({
        caseId: selectedCaseId,
        diagnosisText: diagnosisText.trim(),
        amendmentReason: amendReason.trim(),
        amendedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.message || t("anatomicPath.toast.amendmentRecorded"));
      setAmending(false);
      setAmendReason("");
      setDiagnosisText("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const caseColumns = [
    { header: t("anatomicPath.columns.caseNumber"), accessor: "caseNumber", sortable: true, columnSearchable: true },
    {
      header: t("anatomicPath.columns.patient"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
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
    { header: t("anatomicPath.columns.specimen"), accessor: "specimenDescription" },
    {
      header: t("anatomicPath.columns.status"),
      accessor: "status",
      render: (row) => (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[row.status] || ""}`}>
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      header: t("anatomicPath.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => { setSelectedCaseId(row.id); setBarcodeSvg(null); }}>
          {t("anatomicPath.open")}
        </Button>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="rounded-2xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("anatomicPath.accessionTitle")}</h3>
          <div className="mb-3">
            <span className={labelClass}>{t("anatomicPath.patient")}</span>
            {selectedPatient ? (
              <div className="flex items-center justify-between rounded-lg border border-[#446986]/30 bg-[#446986]/5 p-3">
                <div className="flex items-center gap-3">
                  <FiUser className="w-5 h-5 text-[#446986]" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{selectedPatient.fullName}</p>
                    <p className="text-xs text-gray-500">{t("anatomicPath.mrn")}: <bdi>{selectedPatient.mrn}</bdi></p>
                  </div>
                </div>
                <button type="button" aria-label={t("common.remove")} onClick={() => setSelectedPatient(null)} className="text-gray-400 hover:text-red-500 cursor-pointer">
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <input className={inputClass} placeholder={t("anatomicPath.searchPatientPlaceholder")} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  <Button type="submit" variant="outline" size="sm" aria-label={t("common.search")}><FiSearch className="w-4 h-4" /></Button>
                </form>
                {isSearching && <p className="text-xs text-gray-400 mt-2">{t("anatomicPath.searching")}</p>}
                {!isSearching && patients.length > 0 && (
                  <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-gray-200 divide-y">
                    {patients.map((p) => (
                      <button key={p.patientId} type="button" onClick={() => setSelectedPatient(p)} className="w-full text-start p-3 hover:bg-gray-50 cursor-pointer">
                        <p className="text-sm font-medium text-gray-800">{p.fullName}</p>
                        <p className="text-xs text-gray-500">{t("anatomicPath.mrn")}: <bdi>{p.mrn}</bdi> · {t("anatomicPath.genderAge", { gender: p.gender, age: p.age })}</p>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <span className={labelClass}>{t("anatomicPath.specimenDescription")}</span>
              <input className={inputClass} value={specimenDescription} onChange={(e) => setSpecimenDescription(e.target.value)} placeholder={t("anatomicPath.specimenDescriptionPlaceholder")} />
            </div>
            <div>
              <span className={labelClass}>{t("anatomicPath.priority")}</span>
              <select className={inputClass} value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="Routine">{t("anatomicPath.priorities.routine")}</option>
                <option value="Urgent">{t("anatomicPath.priorities.urgent")}</option>
                <option value="STAT">{t("anatomicPath.priorities.stat")}</option>
              </select>
            </div>
          </div>
          <Button variant="danger" disabled={!selectedPatient || isCreating} loading={isCreating} onClick={handleCreateCase}>
            <FiPlus className="w-4 h-4" /> {t("anatomicPath.accessionCase")}
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("anatomicPath.caseWorklist")}</h3>
          {isLoadingCases ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable columns={caseColumns} data={cases} cardShow={true} pageName={t("anatomicPath.tableName")} />
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit space-y-4">
        {!selectedCase && <p className="text-xs text-gray-400">{t("anatomicPath.openCasePrompt")}</p>}

        {selectedCase && (
          <>
            <div>
              <p className="text-sm font-medium text-gray-800">{selectedCase.caseNumber}</p>
              <p className="text-xs text-gray-500">{selectedCase.patientName} · {selectedCase.specimenDescription || "—"}</p>
              <span className={`inline-block mt-1 text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[selectedCase.status] || ""}`}>
                {statusLabel(selectedCase.status)}
              </span>
            </div>

            <div>
              <span className={labelClass}>{t("anatomicPath.grossExam")}</span>
              <textarea className={`${inputClass} min-h-[60px] resize-none`} value={grossDescription} onChange={(e) => setGrossDescription(e.target.value)} placeholder={t("anatomicPath.grossDescriptionPlaceholder")} />
              <input className={`${inputClass} mt-1`} value={measurements} onChange={(e) => setMeasurements(e.target.value)} placeholder={t("anatomicPath.measurementsPlaceholder")} />
              <div className="flex justify-end mt-1">
                <Button size="sm" variant="outline" loading={isSavingGross} disabled={!grossDescription.trim()} onClick={handleSaveGross}>{t("anatomicPath.saveGrossExam")}</Button>
              </div>
            </div>

            <div className="border-t pt-3">
              <span className={labelClass}>{t("anatomicPath.addBlock")}</span>
              <div className="flex gap-2 mb-2">
                <input className={inputClass} value={blockNumber} onChange={(e) => setBlockNumber(e.target.value)} placeholder={t("anatomicPath.blockNumberPlaceholder")} />
                <input className={inputClass} value={blockDescription} onChange={(e) => setBlockDescription(e.target.value)} placeholder={t("anatomicPath.descriptionPlaceholder")} />
              </div>
              <Button size="sm" variant="outline" loading={isAddingBlock} disabled={!blockNumber.trim()} onClick={handleAddBlock}>
                <FiPlus className="w-4 h-4" /> {t("anatomicPath.addBlock")}
              </Button>
            </div>

            {blocks.length > 0 && (
              <div className="border-t pt-3 space-y-3">
                {blocks.map((b) => (
                  <div key={b.id} className="bg-gray-50 rounded-lg p-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-800">{t("anatomicPath.block")} <bdi>{b.blockNumber}</bdi></p>
                      <button className="text-xs text-[#446986] cursor-pointer" onClick={() => handleShowBlockBarcode(b.id)}>{t("anatomicPath.barcode")}</button>
                    </div>
                    {(slidesByBlock[b.id] || []).map((s) => (
                      <div key={s.id} className="flex items-center justify-between ms-2 mt-1">
                        <p className="text-xs text-gray-600">{t("anatomicPath.slide")} <bdi>{s.slideNumber}</bdi> (<bdi>{s.stainType || "—"}</bdi>)</p>
                        <button className="text-xs text-[#446986] cursor-pointer" onClick={() => handleShowSlideBarcode(s.id)}>{t("anatomicPath.barcode")}</button>
                      </div>
                    ))}
                    {slideFormFor === b.id ? (
                      <div className="mt-2 space-y-1">
                        <input className={inputClass} value={slideNumber} onChange={(e) => setSlideNumber(e.target.value)} placeholder={t("anatomicPath.slideNumberPlaceholder")} />
                        <input className={inputClass} value={stainType} onChange={(e) => setStainType(e.target.value)} placeholder={t("anatomicPath.stainTypePlaceholder")} />
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="outline" onClick={() => setSlideFormFor(null)}>{t("common.cancel")}</Button>
                          <Button size="sm" variant="primary" loading={isAddingSlide} onClick={() => handleAddSlide(b.id)}>{t("common.save")}</Button>
                        </div>
                      </div>
                    ) : (
                      <button className="text-xs text-[#446986] mt-1 cursor-pointer" onClick={() => { setSlideFormFor(b.id); setSlideNumber(""); setStainType("H&E"); }}>
                        {t("anatomicPath.addSlide")}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {barcodeSvg && (
              <div className="border-t pt-3">
                <span className={labelClass}>{t("anatomicPath.barcode")}</span>
                <div className="bg-white border rounded p-2" dangerouslySetInnerHTML={{ __html: barcodeSvg }} />
              </div>
            )}

            <div className="border-t pt-3">
              <span className={labelClass}>{t("anatomicPath.synopticReport")}</span>
              {signedReport && !amending && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-2 mb-2">
                  <p className="text-xs font-semibold text-green-800">{t("anatomicPath.signedOutVersion", { version: signedReport.version })}</p>
                  <p className="text-xs text-gray-700 whitespace-pre-wrap">{signedReport.diagnosisText}</p>
                  <button className="text-xs text-[#446986] mt-1 cursor-pointer" onClick={() => { setAmending(true); setDiagnosisText(signedReport.diagnosisText); }}>
                    {t("anatomicPath.amendThisReport")}
                  </button>
                </div>
              )}

              {amending ? (
                <div className="space-y-1">
                  <input className={inputClass} value={protocol} onChange={(e) => setProtocol(e.target.value)} placeholder={t("anatomicPath.protocolOptionalPlaceholder")} />
                  <textarea className={`${inputClass} min-h-[70px]`} value={diagnosisText} onChange={(e) => setDiagnosisText(e.target.value)} placeholder={t("anatomicPath.amendedDiagnosisPlaceholder")} />
                  <input className={inputClass} value={amendReason} onChange={(e) => setAmendReason(e.target.value)} placeholder={t("anatomicPath.amendReasonPlaceholder")} />
                  <div className="flex gap-2 justify-end">
                    <Button size="sm" variant="outline" onClick={() => setAmending(false)}>{t("common.cancel")}</Button>
                    <Button size="sm" variant="dangerOutline" loading={isAmending} disabled={!diagnosisText.trim() || !amendReason.trim()} onClick={handleAmend}>
                      {t("anatomicPath.submitAmendment")}
                    </Button>
                  </div>
                </div>
              ) : !signedReport ? (
                <div className="space-y-1">
                  <input className={inputClass} value={protocol} onChange={(e) => setProtocol(e.target.value)} placeholder={t("anatomicPath.protocolPlaceholder")} />
                  <textarea className={`${inputClass} min-h-[70px]`} value={diagnosisText} onChange={(e) => setDiagnosisText(e.target.value)} placeholder={t("anatomicPath.diagnosisPlaceholder")} />
                  <div className="flex gap-2 justify-end">
                    <Button size="sm" variant="outline" loading={isSavingDraft} disabled={!diagnosisText.trim()} onClick={handleSaveDraft}>{t("anatomicPath.saveDraft")}</Button>
                    <Button size="sm" variant="primary" loading={isSigningOut} disabled={!draftReport} onClick={handleSignOut}>
                      <FiCheckCircle className="w-4 h-4" /> {t("anatomicPath.signOut")}
                    </Button>
                  </div>
                  {draftReport && <p className="text-xs text-orange-700 mt-1">{t("anatomicPath.draftSavedVersion", { version: draftReport.version })}</p>}
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AnatomicPathologyTab;
