"use client";

import React, { useMemo, useState } from "react";
import { FiPlus, FiCheckCircle, FiPlay } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useLazyGetSampleByCodeQuery } from "@/features/api/labWorkflowApi";
import {
  useGetLabMolecularAssayQuery,
  useGetLabAnalyzerMasterQuery,
  useGetLabMolecularRunQuery,
  useCreateLabMolecularRunMutation,
  useAddLabMolecularRunSampleMutation,
  useStartLabMolecularRunMutation,
  useCompleteLabMolecularRunMutation,
  useRecordLabMolecularVariantMutation,
  useFinalizeLabMolecularRunSampleMutation,
  useGetLabMolecularRunSampleQuery,
  useGetLabMolecularVariantQuery,
} from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const STATUS_BADGE = {
  Setup: "bg-gray-100 text-gray-700 border-gray-200",
  Running: "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
};

const MolecularTab = () => {
  const t = useT("lab");
  const statusLabel = (value) => t(`molecular.status.${keySlug(value)}`, { defaultValue: value });
  const [assayId, setAssayId] = useState("");
  const [instrumentId, setInstrumentId] = useState("");
  const [selectedRunId, setSelectedRunId] = useState(null);

  const [sampleCode, setSampleCode] = useState("");
  const [resolvedSampleId, setResolvedSampleId] = useState(null);
  const [resolvedOrderItemId, setResolvedOrderItemId] = useState(null);
  const [positionInRun, setPositionInRun] = useState("");

  const [variantFormFor, setVariantFormFor] = useState(null);
  const [geneName, setGeneName] = useState("");
  const [variantDescription, setVariantDescription] = useState("");
  const [zygosity, setZygosity] = useState("");
  const [interpretation, setInterpretation] = useState("");

  const { data: assayData } = useGetLabMolecularAssayQuery({ pageSize: 500 });
  const assays = assayData?.data ?? [];

  const { data: instrumentData } = useGetLabAnalyzerMasterQuery({ pageSize: 500 });
  const instruments = instrumentData?.data ?? [];

  const { data: runData, isLoading: isLoadingRuns } = useGetLabMolecularRunQuery({ pageSize: 100 });
  const runs = useMemo(
    () => [...(runData?.data ?? [])].sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn)),
    [runData]
  );
  const selectedRun = runs.find((r) => r.id === selectedRunId) || null;

  const { data: runSampleData } = useGetLabMolecularRunSampleQuery({ pageSize: 500 });
  const runSamples = useMemo(
    () => (runSampleData?.data ?? []).filter((rs) => rs.runId === selectedRunId),
    [runSampleData, selectedRunId]
  );

  const { data: variantData } = useGetLabMolecularVariantQuery({ pageSize: 500 });
  const variantsByRunSample = useMemo(() => {
    const all = variantData?.data ?? [];
    const map = {};
    for (const rs of runSamples) map[rs.id] = all.filter((v) => v.runSampleId === rs.id);
    return map;
  }, [variantData, runSamples]);

  const [createRun, { isLoading: isCreating }] = useCreateLabMolecularRunMutation();
  const [resolveSample, { isFetching: isResolving }] = useLazyGetSampleByCodeQuery();
  const [addRunSample, { isLoading: isAddingSample }] = useAddLabMolecularRunSampleMutation();
  const [startRun, { isLoading: isStarting }] = useStartLabMolecularRunMutation();
  const [completeRun, { isLoading: isCompleting }] = useCompleteLabMolecularRunMutation();
  const [recordVariant, { isLoading: isRecordingVariant }] = useRecordLabMolecularVariantMutation();
  const [finalizeRunSample, { isLoading: isFinalizing }] = useFinalizeLabMolecularRunSampleMutation();

  const runColumns = [
    { header: t("molecular.columns.runNumber"), accessor: "runNumber", sortable: true, columnSearchable: true },
    { header: t("molecular.columns.assay"), accessor: "assayName", sortable: true, columnSearchable: true },
    { header: t("molecular.columns.instrument"), accessor: "instrumentName" },
    {
      header: t("molecular.columns.status"),
      accessor: "status",
      render: (row) => (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[row.status] || ""}`}>
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      header: t("molecular.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => setSelectedRunId(row.id)}>
          {t("molecular.open")}
        </Button>
      ),
    },
  ];

  const handleCreateRun = async () => {
    if (!assayId) return;
    const user = getCurrentUser();
    try {
      const res = await createRun({
        assayId,
        instrumentId: instrumentId || null,
        runBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("molecular.toast.runCreated", { number: res?.data?.runNumber || "" }));
      setSelectedRunId(res?.data?.id || null);
      setAssayId("");
      setInstrumentId("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleResolveSample = async () => {
    if (!sampleCode.trim()) return;
    try {
      const res = await resolveSample(sampleCode.trim()).unwrap();
      setResolvedSampleId(res?.data?.sampleId || null);
      setResolvedOrderItemId(res?.data?.orderItemId || null);
      if (!res?.data?.sampleId) handleApiError(t("molecular.toast.sampleNotFound"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddSample = async () => {
    if (!selectedRunId || !resolvedSampleId) return;
    try {
      await addRunSample({
        runId: selectedRunId,
        sampleId: resolvedSampleId,
        orderItemId: resolvedOrderItemId,
        positionInRun: positionInRun || null,
      }).unwrap();
      handleApiSuccess(t("molecular.toast.sampleAdded"));
      setSampleCode("");
      setResolvedSampleId(null);
      setResolvedOrderItemId(null);
      setPositionInRun("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleStartRun = async () => {
    if (!selectedRunId) return;
    const user = getCurrentUser();
    try {
      const res = await startRun({ id: selectedRunId, startedBy: user?.id }).unwrap();
      handleApiSuccess(res?.data?.message || t("molecular.toast.runStarted"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleCompleteRun = async () => {
    if (!selectedRunId) return;
    const user = getCurrentUser();
    try {
      const res = await completeRun({ id: selectedRunId, completedBy: user?.id }).unwrap();
      handleApiSuccess(res?.data?.message || t("molecular.toast.runCompleted"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleRecordVariant = async (runSampleId) => {
    if (!geneName.trim()) return;
    const user = getCurrentUser();
    try {
      await recordVariant({
        runSampleId,
        geneName: geneName.trim(),
        variantDescription: variantDescription.trim() || null,
        zygosity: zygosity || null,
        interpretation: interpretation.trim() || null,
        reportedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("molecular.toast.variantRecorded"));
      setVariantFormFor(null);
      setGeneName("");
      setVariantDescription("");
      setZygosity("");
      setInterpretation("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleFinalize = async (runSampleId) => {
    const user = getCurrentUser();
    try {
      const res = await finalizeRunSample({
        runSampleId,
        finalizedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.data?.message || t("molecular.toast.resultFinalized"));
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="rounded-2xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("molecular.setupTitle")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <span className={labelClass}>{t("molecular.assay")}</span>
              <select className={inputClass} value={assayId} onChange={(e) => setAssayId(e.target.value)}>
                <option value="">{t("molecular.selectAssay")}</option>
                {assays.map((a) => (
                  <option key={a.id} value={a.id}>{a.code} — {a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <span className={labelClass}>{t("molecular.instrumentOptional")}</span>
              <select className={inputClass} value={instrumentId} onChange={(e) => setInstrumentId(e.target.value)}>
                <option value="">{t("molecular.selectInstrument")}</option>
                {instruments.map((i) => (
                  <option key={i.id} value={i.id}>{i.name}</option>
                ))}
              </select>
            </div>
          </div>
          <Button variant="danger" disabled={!assayId || isCreating} loading={isCreating} onClick={handleCreateRun}>
            <FiPlus className="w-4 h-4" /> {t("molecular.createRun")}
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("molecular.runWorklist")}</h3>
          {isLoadingRuns ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable columns={runColumns} data={runs} cardShow={true} pageName={t("molecular.tableName")} />
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        {!selectedRun && <p className="text-xs text-gray-400">{t("molecular.openRunPrompt")}</p>}

        {selectedRun && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-800">{selectedRun.runNumber}</p>
              <p className="text-xs text-gray-500">{selectedRun.assayName} · {selectedRun.instrumentName || t("molecular.noInstrument")}</p>
              <span className={`inline-block mt-1 text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[selectedRun.status] || ""}`}>
                {statusLabel(selectedRun.status)}
              </span>
            </div>

            {selectedRun.status === "Setup" && (
              <div className="border-t pt-3">
                <span className={labelClass}>{t("molecular.addSampleLabel")}</span>
                <div className="flex gap-2 mb-2">
                  <input
                    className={inputClass}
                    value={sampleCode}
                    onChange={(e) => { setSampleCode(e.target.value); setResolvedSampleId(null); setResolvedOrderItemId(null); }}
                    placeholder={t("molecular.sampleCodePlaceholder")}
                  />
                  <Button size="sm" variant="outline" loading={isResolving} onClick={handleResolveSample}>{t("molecular.resolve")}</Button>
                </div>
                {resolvedSampleId && <p className="text-xs text-green-700 mb-2">{t("molecular.sampleResolved")}</p>}
                <input
                  className={inputClass}
                  value={positionInRun}
                  onChange={(e) => setPositionInRun(e.target.value)}
                  placeholder={t("molecular.positionPlaceholder")}
                />
                <div className="flex justify-end mt-2">
                  <Button size="sm" variant="outline" disabled={!resolvedSampleId || isAddingSample} loading={isAddingSample} onClick={handleAddSample}>
                    <FiPlus className="w-4 h-4" /> {t("molecular.addToRun")}
                  </Button>
                </div>
              </div>
            )}

            {selectedRun.status === "Setup" && (
              <div className="border-t pt-3 flex justify-end">
                <Button size="sm" variant="primary" loading={isStarting} onClick={handleStartRun}>
                  <FiPlay className="w-4 h-4" /> {t("molecular.startRun")}
                </Button>
              </div>
            )}

            {runSamples.length > 0 && (
              <div className="border-t pt-3 space-y-3">
                <span className={labelClass}>{t("molecular.runSamples")}</span>
                {runSamples.map((rs) => (
                  <div key={rs.id} className="bg-gray-50 rounded-lg p-2">
                    <p className="text-sm font-medium text-gray-800">
                      {rs.sampleCode || rs.id} {rs.testName ? `— ${rs.testName}` : ""} {rs.positionInRun ? `(${rs.positionInRun})` : ""}
                    </p>
                    {(variantsByRunSample[rs.id] || []).map((v) => (
                      <p key={v.id} className="text-xs text-gray-600 ms-2">
                        {v.geneName}: {v.variantDescription || "—"} ({v.zygosity || "—"}) — <strong>{v.interpretation || t("molecular.pending")}</strong>
                      </p>
                    ))}

                    {selectedRun.status === "Running" && (
                      variantFormFor === rs.id ? (
                        <div className="mt-2 space-y-1">
                          <input className={inputClass} value={geneName} onChange={(e) => setGeneName(e.target.value)} placeholder={t("molecular.geneNamePlaceholder")} />
                          <input className={inputClass} value={variantDescription} onChange={(e) => setVariantDescription(e.target.value)} placeholder={t("molecular.variantDescriptionPlaceholder")} />
                          <div className="flex gap-2">
                            <input className={inputClass} value={zygosity} onChange={(e) => setZygosity(e.target.value)} placeholder={t("molecular.zygosityPlaceholder")} />
                            <input className={inputClass} value={interpretation} onChange={(e) => setInterpretation(e.target.value)} placeholder={t("molecular.interpretationPlaceholder")} />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <Button size="sm" variant="outline" onClick={() => setVariantFormFor(null)}>{t("common.cancel")}</Button>
                            <Button size="sm" variant="primary" loading={isRecordingVariant} onClick={() => handleRecordVariant(rs.id)}>{t("common.save")}</Button>
                          </div>
                        </div>
                      ) : (
                        <button
                          className="text-xs text-[#446986] mt-1 cursor-pointer"
                          onClick={() => { setVariantFormFor(rs.id); setGeneName(""); setVariantDescription(""); setZygosity(""); setInterpretation(""); }}
                        >
                          {t("molecular.recordVariant")}
                        </button>
                      )
                    )}

                    {selectedRun.status === "Completed" && (
                      <div className="flex justify-end mt-2">
                        <Button size="sm" variant="outline" loading={isFinalizing} onClick={() => handleFinalize(rs.id)}>
                          <FiCheckCircle className="w-4 h-4" /> {t("molecular.finalizeResult")}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedRun.status === "Running" && (
              <div className="border-t pt-3 flex justify-end">
                <Button size="sm" variant="primary" loading={isCompleting} onClick={handleCompleteRun}>
                  <FiCheckCircle className="w-4 h-4" /> {t("molecular.completeRun")}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MolecularTab;
