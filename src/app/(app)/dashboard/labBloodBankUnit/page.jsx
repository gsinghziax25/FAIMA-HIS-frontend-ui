"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  useGetLabBloodBankUnitQuery,
  useAddLabBloodBankUnitMutation,
  useDeleteLabBloodBankUnitMutation,
} from "@/features/api/labMasterApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const COMPONENTS = ["Whole Blood", "PRBC", "FFP", "Platelets"];

const STATUS_BADGE = {
  Available: "bg-green-50 text-green-700 border-green-200",
  Issued: "bg-orange-50 text-orange-700 border-orange-200",
  Transfused: "bg-gray-100 text-gray-600 border-gray-200",
  Quarantined: "bg-red-50 text-red-700 border-red-200",
  Discarded: "bg-red-50 text-red-700 border-red-200",
};

const LabBloodBankUnitPage = () => {
  const t = useT("lab");
  const { date: formatDate } = useLocaleFormat();
  const statusLabel = (value) => t(`bloodBankUnit.status.${keySlug(value)}`, { defaultValue: value });
  const componentLabel = (value) => t(`bloodBankUnit.component.${keySlug(value)}`, { defaultValue: value });
  const router = useRouter();
  const [unitNumber, setUnitNumber] = useState("");
  const [bloodType, setBloodType] = useState("O+");
  const [component, setComponent] = useState("PRBC");
  const [collectionDate, setCollectionDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const { data: unitData, isLoading } = useGetLabBloodBankUnitQuery({ pageSize: 500 });
  const [addUnit, { isLoading: isAdding }] = useAddLabBloodBankUnitMutation();
  const [deleteUnit] = useDeleteLabBloodBankUnitMutation();

  const units = unitData?.data ?? [];

  const handleAdd = async () => {
    if (!unitNumber.trim()) return;
    try {
      await addUnit(
        buildCreatePayload({
          unitNumber: unitNumber.trim(),
          bloodType,
          component,
          collectionDate: collectionDate || null,
          expiryDate: expiryDate || null,
          status: "Available",
          isActive: true,
        })
      ).unwrap();
      handleApiSuccess(t("bloodBankUnit.toast.unitAdded"));
      setUnitNumber("");
      setCollectionDate("");
      setExpiryDate("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteUnit(id).unwrap();
      handleApiSuccess(t("bloodBankUnit.toast.unitRemoved"));
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("bloodBankUnit.title")}</h1>
        <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
          <GiExitDoor className="w-5 h-5" /> {t("bloodBankUnit.exit")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div>
            <span className={labelClass}>{t("bloodBankUnit.unitNumber")}</span>
            <input className={inputClass} value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} placeholder={t("bloodBankUnit.unitNumberPlaceholder")} />
          </div>
          <div>
            <span className={labelClass}>{t("bloodBankUnit.bloodType")}</span>
            <select className={inputClass} value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
              {BLOOD_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <span className={labelClass}>{t("bloodBankUnit.componentLabel")}</span>
            <select className={inputClass} value={component} onChange={(e) => setComponent(e.target.value)}>
              {COMPONENTS.map((c) => <option key={c} value={c}>{componentLabel(c)}</option>)}
            </select>
          </div>
          <div>
            <span className={labelClass}>{t("bloodBankUnit.expiryDate")}</span>
            <input className={inputClass} type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
        </div>
        <Button variant="danger" disabled={!unitNumber.trim() || isAdding} loading={isAdding} onClick={handleAdd}>
          <FiPlus className="w-4 h-4" /> {t("bloodBankUnit.addUnit")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4">
        {isLoading ? (
          <p className="text-sm text-gray-400">{t("common.loading")}</p>
        ) : units.length === 0 ? (
          <p className="text-sm text-gray-400">{t("bloodBankUnit.empty")}</p>
        ) : (
          <div className="divide-y">
            {units.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3">
                <p className="text-sm text-gray-800">
                  <strong><bdi>{u.unitNumber}</bdi></strong> — <bdi>{u.bloodType}</bdi> {componentLabel(u.component)}
                  {u.expiryDate ? <> · {t("bloodBankUnit.expires")} <bdi>{formatDate(u.expiryDate)}</bdi></> : ""}
                </p>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${STATUS_BADGE[u.status] || ""}`}>
                    {statusLabel(u.status)}
                  </span>
                  <button aria-label={t("common.delete")} title={t("common.delete")} onClick={() => handleDelete(u.id)} className="text-gray-400 hover:text-red-500 cursor-pointer">
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default LabBloodBankUnitPage;
