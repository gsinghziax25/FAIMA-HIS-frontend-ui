"use client";

import React, { useMemo, useState } from "react";
import { FiPlus, FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useGetLabDashboardQuery } from "@/features/api/labWorkflowApi";
import {
  useGetLabMicroCultureQuery,
  useCreateLabMicroCultureMutation,
  useRecordLabMicroGramStainMutation,
  useRecordLabMicroGrowthMutation,
  useAddLabMicroOrganismMutation,
  useAddLabMicroSusceptibilityMutation,
  useFinalizeLabMicroCultureMutation,
  useGetLabMicroOrganismQuery,
  useGetLabMicroSusceptibilityQuery,
} from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const ELIGIBLE_STATUSES = ["SampleCollected", "Processing"];
const METHOD_TYPES = ["DiskDiffusion", "MIC"];

const STATUS_BADGE = {
  PendingCulture: "bg-gray-100 text-gray-700 border-gray-200",
  Growth: "bg-blue-50 text-blue-700 border-blue-200",
  NoGrowth: "bg-gray-100 text-gray-500 border-gray-200",
  ASTPending: "bg-orange-50 text-orange-700 border-orange-200",
  Final: "bg-green-50 text-green-700 border-green-200",
};

const MicrobiologyTab = () => {
  const t = useT("lab");
  const statusLabel = (value) => t(`microbiology.status.${keySlug(value)}`, { defaultValue: value });
  const methodLabel = (value) => t(`microbiology.method.${keySlug(value)}`, { defaultValue: value });
  const [orderItemId, setOrderItemId] = useState("");
  const [specimenSource, setSpecimenSource] = useState("");
  const [mediaUsed, setMediaUsed] = useState("");
  const [selectedCultureId, setSelectedCultureId] = useState(null);
  const [gramStainText, setGramStainText] = useState("");
  const [organismName, setOrganismName] = useState("");
  const [idMethod, setIdMethod] = useState("");
  const [susceptFormFor, setSusceptFormFor] = useState(null);
  const [antibioticName, setAntibioticName] = useState("");
  const [methodType, setMethodType] = useState("DiskDiffusion");
  const [susceptValue, setSusceptValue] = useState("");

  const { data: dashboardData } = useGetLabDashboardQuery({});
  const eligibleItems = useMemo(
    () => (dashboardData?.data?.items ?? []).filter((i) => ELIGIBLE_STATUSES.includes(i.status)),
    [dashboardData]
  );

  const { data: cultureData, isLoading: isLoadingCultures } = useGetLabMicroCultureQuery({ pageSize: 100 });
  const cultures = useMemo(
    () => [...(cultureData?.data ?? [])].sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn)),
    [cultureData]
  );
  const selectedCulture = cultures.find((c) => c.id === selectedCultureId) || null;

  const { data: organismData } = useGetLabMicroOrganismQuery({ pageSize: 500 });
  const organisms = useMemo(
    () => (organismData?.data ?? []).filter((o) => o.cultureId === selectedCultureId),
    [organismData, selectedCultureId]
  );

  const { data: susceptData } = useGetLabMicroSusceptibilityQuery({ pageSize: 500 });
  const susceptibilitiesByOrganism = useMemo(() => {
    const all = susceptData?.data ?? [];
    const map = {};
    for (const o of organisms) map[o.id] = all.filter((s) => s.organismId === o.id);
    return map;
  }, [susceptData, organisms]);

  const [createCulture, { isLoading: isCreating }] = useCreateLabMicroCultureMutation();
  const [recordGramStain, { isLoading: isSavingGram }] = useRecordLabMicroGramStainMutation();
  const [recordGrowth, { isLoading: isSavingGrowth }] = useRecordLabMicroGrowthMutation();
  const [addOrganism, { isLoading: isAddingOrganism }] = useAddLabMicroOrganismMutation();
  const [addSusceptibility, { isLoading: isAddingSuscept }] = useAddLabMicroSusceptibilityMutation();
  const [finalizeCulture, { isLoading: isFinalizing }] = useFinalizeLabMicroCultureMutation();

  const cultureColumns = [
    { header: t("microbiology.columns.orderNumber"), accessor: "orderNumber", sortable: true, columnSearchable: true },
    { header: t("microbiology.columns.test"), accessor: "testName", sortable: true, columnSearchable: true },
    { header: t("microbiology.columns.specimen"), accessor: "specimenSource" },
    {
      header: t("microbiology.columns.status"),
      accessor: "status",
      render: (row) => (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[row.status] || ""}`}>
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      header: t("microbiology.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => { setSelectedCultureId(row.id); setGramStainText(row.gramStainResult || ""); }}>
          {t("microbiology.open")}
        </Button>
      ),
    },
  ];

  const handleCreateCulture = async () => {
    if (!orderItemId) return;
    const user = getCurrentUser();
    try {
      const res = await createCulture({
        orderItemId,
        specimenSource: specimenSource || null,
        mediaUsed: mediaUsed || null,
        createdBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("microbiology.toast.cultureCreated"));
      setSelectedCultureId(res?.data?.id || null);
      setOrderItemId("");
      setSpecimenSource("");
      setMediaUsed("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleSaveGramStain = async () => {
    if (!selectedCultureId || !gramStainText.trim()) return;
    const user = getCurrentUser();
    try {
      await recordGramStain({
        cultureId: selectedCultureId,
        gramStainResult: gramStainText.trim(),
        updatedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("microbiology.toast.gramStainRecorded"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleGrowth = async (hasGrowth) => {
    if (!selectedCultureId) return;
    const user = getCurrentUser();
    try {
      await recordGrowth({
        cultureId: selectedCultureId,
        hasGrowth,
        updatedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(hasGrowth ? t("microbiology.toast.growthRecorded") : t("microbiology.toast.noGrowthRecorded"));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddOrganism = async () => {
    if (!selectedCultureId || !organismName.trim()) return;
    const user = getCurrentUser();
    try {
      await addOrganism({
        cultureId: selectedCultureId,
        organismName: organismName.trim(),
        identificationMethod: idMethod || null,
        identifiedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(t("microbiology.toast.organismAdded"));
      setOrganismName("");
      setIdMethod("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddSusceptibility = async (organismId) => {
    if (!antibioticName.trim() || susceptValue === "") return;
    const user = getCurrentUser();
    try {
      const res = await addSusceptibility({
        organismId,
        antibioticName: antibioticName.trim(),
        methodType,
        resultValue: Number(susceptValue),
        testedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.data?.message || t("microbiology.toast.susceptibilityRecorded"));
      setSusceptFormFor(null);
      setAntibioticName("");
      setSusceptValue("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleFinalize = async () => {
    if (!selectedCultureId) return;
    const user = getCurrentUser();
    try {
      const res = await finalizeCulture({
        cultureId: selectedCultureId,
        finalizedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.data?.message || t("microbiology.toast.cultureFinalized"));
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="rounded-2xl border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("microbiology.setupTitle")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <div>
              <span className={labelClass}>{t("microbiology.orderItem")}</span>
              <select className={inputClass} value={orderItemId} onChange={(e) => setOrderItemId(e.target.value)}>
                <option value="">{t("microbiology.selectOrderItem")}</option>
                {eligibleItems.map((i) => (
                  <option key={i.orderItemId} value={i.orderItemId}>{i.orderNumber} — {i.testName} ({i.patientName})</option>
                ))}
              </select>
            </div>
            <div>
              <span className={labelClass}>{t("microbiology.specimenSource")}</span>
              <input className={inputClass} value={specimenSource} onChange={(e) => setSpecimenSource(e.target.value)} placeholder={t("microbiology.specimenSourcePlaceholder")} />
            </div>
            <div>
              <span className={labelClass}>{t("microbiology.mediaUsed")}</span>
              <input className={inputClass} value={mediaUsed} onChange={(e) => setMediaUsed(e.target.value)} placeholder={t("microbiology.mediaUsedPlaceholder")} />
            </div>
          </div>
          <Button variant="danger" disabled={!orderItemId || isCreating} loading={isCreating} onClick={handleCreateCulture}>
            <FiPlus className="w-4 h-4" /> {t("microbiology.createCulture")}
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("microbiology.cultureWorklist")}</h3>
          {isLoadingCultures ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable columns={cultureColumns} data={cultures} cardShow={true} pageName={t("microbiology.tableName")} />
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        {!selectedCulture && <p className="text-xs text-gray-400">{t("microbiology.openCulturePrompt")}</p>}

        {selectedCulture && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-800">{selectedCulture.testName}</p>
              <p className="text-xs text-gray-500">{selectedCulture.patientName || selectedCulture.orderNumber} · {selectedCulture.specimenSource || "—"}</p>
              <span className={`inline-block mt-1 text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[selectedCulture.status] || ""}`}>
                {statusLabel(selectedCulture.status)}
              </span>
            </div>

            <div>
              <span className={labelClass}>{t("microbiology.gramStain")}</span>
              <textarea
                className={`${inputClass} min-h-[60px] resize-none`}
                value={gramStainText}
                onChange={(e) => setGramStainText(e.target.value)}
                placeholder={t("microbiology.gramStainPlaceholder")}
              />
              <div className="flex justify-end mt-1">
                <Button size="sm" variant="outline" loading={isSavingGram} disabled={isSavingGram || !gramStainText.trim()} onClick={handleSaveGramStain}>
                  {t("microbiology.saveGramStain")}
                </Button>
              </div>
            </div>

            {selectedCulture.status === "PendingCulture" && (
              <div className="flex gap-2">
                <Button size="sm" variant="primary" loading={isSavingGrowth} onClick={() => handleGrowth(true)}>{t("microbiology.growth")}</Button>
                <Button size="sm" variant="outline" loading={isSavingGrowth} onClick={() => handleGrowth(false)}>{t("microbiology.noGrowth")}</Button>
              </div>
            )}

            {(selectedCulture.status === "Growth" || selectedCulture.status === "ASTPending") && (
              <div className="border-t pt-3">
                <span className={labelClass}>{t("microbiology.addOrganismIsolate")}</span>
                <div className="flex gap-2 mb-2">
                  <input className={inputClass} value={organismName} onChange={(e) => setOrganismName(e.target.value)} placeholder={t("microbiology.organismNamePlaceholder")} />
                  <input className={inputClass} value={idMethod} onChange={(e) => setIdMethod(e.target.value)} placeholder={t("microbiology.idMethodPlaceholder")} />
                </div>
                <Button size="sm" variant="outline" loading={isAddingOrganism} disabled={isAddingOrganism || !organismName.trim()} onClick={handleAddOrganism}>
                  <FiPlus className="w-4 h-4" /> {t("microbiology.addOrganism")}
                </Button>
              </div>
            )}

            {organisms.length > 0 && (
              <div className="border-t pt-3 space-y-3">
                {organisms.map((o) => (
                  <div key={o.id} className="bg-gray-50 rounded-lg p-2">
                    <p className="text-sm font-medium text-gray-800">
                      {t("microbiology.isolate")} <bdi>{o.isolateNumber}</bdi>: <bdi>{o.organismName}</bdi>
                    </p>
                    {(susceptibilitiesByOrganism[o.id] || []).map((s) => (
                      <p key={s.id} className="text-xs text-gray-600 ms-2">
                        <bdi>{s.antibioticName}</bdi>: <strong><bdi>{s.interpretation || t("microbiology.pending")}</bdi></strong> (<bdi>{s.methodType === "MIC" ? t("microbiology.micValue", { value: s.resultValue }) : t("microbiology.zoneValue", { value: s.resultValue })}</bdi>)
                      </p>
                    ))}
                    {susceptFormFor === o.id ? (
                      <div className="mt-2 space-y-1">
                        <input className={inputClass} value={antibioticName} onChange={(e) => setAntibioticName(e.target.value)} placeholder={t("microbiology.antibioticPlaceholder")} />
                        <div className="flex gap-2">
                          <select className={inputClass} value={methodType} onChange={(e) => setMethodType(e.target.value)}>
                            {METHOD_TYPES.map((m) => <option key={m} value={m}>{methodLabel(m)}</option>)}
                          </select>
                          <input className={inputClass} type="number" value={susceptValue} onChange={(e) => setSusceptValue(e.target.value)} placeholder={t("microbiology.valuePlaceholder")} />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="outline" onClick={() => setSusceptFormFor(null)}>{t("common.cancel")}</Button>
                          <Button size="sm" variant="primary" loading={isAddingSuscept} onClick={() => handleAddSusceptibility(o.id)}>{t("common.save")}</Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="text-xs text-[#446986] mt-1 cursor-pointer"
                        onClick={() => { setSusceptFormFor(o.id); setAntibioticName(""); setSusceptValue(""); }}
                      >
                        {t("microbiology.addSusceptibility")}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedCulture.status !== "Final" && selectedCulture.status !== "PendingCulture" && (
              <div className="border-t pt-3 flex justify-end">
                <Button size="sm" variant="primary" loading={isFinalizing} onClick={handleFinalize}>
                  <FiCheckCircle className="w-4 h-4" /> {t("microbiology.finalizeCulture")}
                </Button>
              </div>
            )}

            {selectedCulture.status === "Final" && (
              <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg p-2">
                {t("microbiology.finalizedNote")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MicrobiologyTab;
