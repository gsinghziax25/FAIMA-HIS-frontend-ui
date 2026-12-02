"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  useGetLabMolecularAssayQuery,
  useAddLabMolecularAssayMutation,
  useDeleteLabMolecularAssayMutation,
} from "@/features/api/labMasterApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const ASSAY_TYPES = ["PCR", "NGS", "FISH", "Sequencing", "Genotyping"];

const LabMolecularAssayPage = () => {
  const t = useT("lab");
  const assayTypeLabel = (value) => t(`molecularAssay.assayTypes.${keySlug(value)}`, { defaultValue: value });
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [assayType, setAssayType] = useState("PCR");
  const [targetGenes, setTargetGenes] = useState("");
  const [referenceInterpretation, setReferenceInterpretation] = useState("");

  const { data: assayData, isLoading } = useGetLabMolecularAssayQuery({ pageSize: 500 });
  const [addAssay, { isLoading: isAdding }] = useAddLabMolecularAssayMutation();
  const [deleteAssay] = useDeleteLabMolecularAssayMutation();

  const assays = assayData?.data ?? [];

  const handleAdd = async () => {
    if (!code.trim() || !name.trim()) return;
    try {
      await addAssay(
        buildCreatePayload({
          code: code.trim(),
          name: name.trim(),
          assayType,
          targetGenes: targetGenes.trim() || null,
          referenceInterpretation: referenceInterpretation.trim() || null,
          isActive: true,
        })
      ).unwrap();
      handleApiSuccess(t("molecularAssay.toast.assayCreated"));
      setCode("");
      setName("");
      setTargetGenes("");
      setReferenceInterpretation("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAssay(id).unwrap();
      handleApiSuccess(t("molecularAssay.toast.assayRemoved"));
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("molecularAssay.title")}</h1>
        <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
          <GiExitDoor className="w-5 h-5" /> {t("molecularAssay.exit")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mb-6">
        <p className="text-sm text-gray-500 mb-3">
          {t("molecularAssay.intro")}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div>
            <span className={labelClass}>{t("molecularAssay.code")}</span>
            <input className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("molecularAssay.codePlaceholder")} />
          </div>
          <div>
            <span className={labelClass}>{t("molecularAssay.name")}</span>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("molecularAssay.namePlaceholder")} />
          </div>
          <div>
            <span className={labelClass}>{t("molecularAssay.assayType")}</span>
            <select className={inputClass} value={assayType} onChange={(e) => setAssayType(e.target.value)}>
              {ASSAY_TYPES.map((type) => (
                <option key={type} value={type}>{assayTypeLabel(type)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <div>
            <span className={labelClass}>{t("molecularAssay.targetGenes")}</span>
            <input className={inputClass} value={targetGenes} onChange={(e) => setTargetGenes(e.target.value)} placeholder={t("molecularAssay.targetGenesPlaceholder")} />
          </div>
          <div>
            <span className={labelClass}>{t("molecularAssay.referenceInterpretation")}</span>
            <input className={inputClass} value={referenceInterpretation} onChange={(e) => setReferenceInterpretation(e.target.value)} placeholder={t("molecularAssay.referenceInterpretationPlaceholder")} />
          </div>
        </div>
        <Button
          variant="danger"
          disabled={!code.trim() || !name.trim() || isAdding}
          loading={isAdding}
          onClick={handleAdd}
        >
          <FiPlus className="w-4 h-4" /> {t("molecularAssay.addAssay")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4">
        {isLoading ? (
          <p className="text-sm text-gray-400">{t("common.loading")}</p>
        ) : assays.length === 0 ? (
          <p className="text-sm text-gray-400">{t("molecularAssay.empty")}</p>
        ) : (
          <div className="divide-y">
            {assays.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <p className="text-sm text-gray-800">
                  <strong><bdi>{a.code}</bdi></strong> — {a.name} (<bdi>{assayTypeLabel(a.assayType)}</bdi>)
                  {a.targetGenes && <span className="text-gray-500"> · {a.targetGenes}</span>}
                </p>
                <button aria-label={t("common.delete")} title={t("common.delete")} onClick={() => handleDelete(a.id)} className="text-gray-400 hover:text-red-500 cursor-pointer">
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default LabMolecularAssayPage;
