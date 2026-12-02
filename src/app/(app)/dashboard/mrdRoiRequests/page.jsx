"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  useGetMRDROIRequestsQuery,
  useCreateMRDROIRequestMutation,
  useFulfillMRDROIRequestMutation,
  useDenyMRDROIRequestMutation,
} from "@/features/api/mrdApi";
import { usePatientList } from "@/hooks/usePatientList";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const textareaClass = `${inputClass} min-h-20`;

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  InProgress: "bg-blue-50 text-blue-700 border-blue-200",
  Fulfilled: "bg-green-50 text-green-700 border-green-200",
  Denied: "bg-red-50 text-red-700 border-red-200",
};
const StatusBadge = ({ status }) => {
  const t = useT("mrd");
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"}`}>
      {status ? t(`roi.status.${keySlug(status)}`, { defaultValue: status }) : "-"}
    </span>
  );
};

const REQUESTOR_TYPES = ["Patient", "Provider", "Insurance", "Legal", "Other"];
const DELIVERY_METHODS = ["Mail", "Email", "Pickup", "Fax", "SecurePortal"];

const CreateRequestDialog = ({ open, onOpenChange, onCreated }) => {
  const t = useT("mrd");
  const loadPatients = usePatientList();
  const [createRequest, { isLoading: saving }] = useCreateMRDROIRequestMutation();

  const [patientSearch, setPatientSearch] = useState("");
  const [patientOptions, setPatientOptions] = useState([]);
  const [form, setForm] = useState({
    patientId: "",
    requestorName: "",
    requestorType: "Patient",
    purposeOfDisclosure: "",
    dateRangeFrom: "",
    dateRangeTo: "",
    recordsRequested: "",
    authorizationOnFile: false,
  });

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handlePatientSearch = async (value) => {
    setPatientSearch(value);
    if (!value) {
      setPatientOptions([]);
      return;
    }
    try {
      const res = await loadPatients(value, 1);
      setPatientOptions(res.options || []);
    } catch {
      setPatientOptions([]);
    }
  };

  const handleSubmit = async () => {
    if (!form.patientId) return handleApiError(t("roi.validation.patient"));
    if (!form.requestorName.trim()) return handleApiError(t("roi.validation.requestorName"));
    if (!form.purposeOfDisclosure.trim()) return handleApiError(t("roi.validation.purpose"));
    if (!form.recordsRequested.trim()) return handleApiError(t("roi.validation.records"));

    try {
      await createRequest(
        buildCreatePayload({
          patientId: form.patientId,
          requestorName: form.requestorName,
          requestorType: form.requestorType,
          requestDate: new Date().toISOString(),
          purposeOfDisclosure: form.purposeOfDisclosure,
          dateRangeFrom: form.dateRangeFrom ? new Date(form.dateRangeFrom).toISOString() : null,
          dateRangeTo: form.dateRangeTo ? new Date(form.dateRangeTo).toISOString() : null,
          recordsRequested: form.recordsRequested,
          authorizationOnFile: form.authorizationOnFile,
        })
      ).unwrap();
      handleApiSuccess(t("roi.toast.submitted"));
      onCreated();
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogTitle>{t("roi.create.title")}</DialogTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.patient")}</label>
            <input type="text" className={inputClass} placeholder={t("roi.create.patientSearch")} value={patientSearch} onChange={(e) => handlePatientSearch(e.target.value)} />
            <select className={`${inputClass} mt-2`} value={form.patientId} onChange={(e) => setField("patientId", e.target.value)}>
              <option value="">{t("roi.create.selectPatient")}</option>
              {patientOptions.map((p) => (
                <option key={p.id} value={p.id}>{p.patientName} {p.mrnNumber ? `(${p.mrnNumber})` : ""}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.requestorName")}</label>
            <input type="text" className={inputClass} value={form.requestorName} onChange={(e) => setField("requestorName", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.requestorType")}</label>
            <select className={inputClass} value={form.requestorType} onChange={(e) => setField("requestorType", e.target.value)}>
              {REQUESTOR_TYPES.map((rt) => <option key={rt} value={rt}>{t(`roi.requestorType.${keySlug(rt)}`, { defaultValue: rt })}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.purpose")}</label>
            <input type="text" className={inputClass} placeholder={t("roi.create.purposePlaceholder")} value={form.purposeOfDisclosure} onChange={(e) => setField("purposeOfDisclosure", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.recordsFrom")}</label>
            <input type="date" className={inputClass} value={form.dateRangeFrom} onChange={(e) => setField("dateRangeFrom", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.recordsTo")}</label>
            <input type="date" className={inputClass} value={form.dateRangeTo} onChange={(e) => setField("dateRangeTo", e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{t("roi.create.recordsRequested")}</label>
            <textarea className={textareaClass} placeholder={t("roi.create.recordsPlaceholder")} value={form.recordsRequested} onChange={(e) => setField("recordsRequested", e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.authorizationOnFile} onChange={(e) => setField("authorizationOnFile", e.target.checked)} />
              {t("roi.create.authorizationOnFile")}
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>{t("common.cancel")}</Button>
          <Button variant="danger" onClick={handleSubmit} disabled={saving}>{t("roi.create.submit")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const FulfillDialog = ({ open, onOpenChange, request, onConfirm, submitting }) => {
  const t = useT("mrd");
  const [deliveryMethod, setDeliveryMethod] = useState("Mail");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("roi.fulfillDialog.title")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1">{request?.patientName} — {request?.requestorName}</p>
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1 mt-4">{t("roi.fulfillDialog.deliveryMethod")}</label>
        <select className={inputClass} value={deliveryMethod} onChange={(e) => setDeliveryMethod(e.target.value)}>
          {DELIVERY_METHODS.map((m) => <option key={m} value={m}>{t(`roi.deliveryMethod.${keySlug(m)}`, { defaultValue: m })}</option>)}
        </select>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>{t("common.back")}</Button>
          <Button variant="danger" disabled={submitting} onClick={() => onConfirm(deliveryMethod)}>{t("roi.fulfillDialog.confirm")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const DenyDialog = ({ open, onOpenChange, request, onConfirm, submitting }) => {
  const t = useT("mrd");
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("roi.denyDialog.title")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1">{request?.patientName} — {request?.requestorName}</p>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("roi.denyDialog.reasonPlaceholder")} className={`${inputClass} mt-4 min-h-24`} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>{t("common.back")}</Button>
          <Button variant="danger" disabled={submitting || !reason.trim()} onClick={() => onConfirm(reason)}>{t("roi.denyDialog.confirm")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const MrdRoiRequestsPage = () => {
  const router = useRouter();
  const t = useT("mrd");
  const { date } = useLocaleFormat();
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [fulfillTarget, setFulfillTarget] = useState(null);
  const [denyTarget, setDenyTarget] = useState(null);

  const { data: resp, isLoading, refetch } = useGetMRDROIRequestsQuery(statusFilter || undefined);
  const items = resp?.data ?? [];

  const currentUser = getCurrentUser();
  const [fulfillRequest, { isLoading: fulfilling }] = useFulfillMRDROIRequestMutation();
  const [denyRequest, { isLoading: denying }] = useDenyMRDROIRequestMutation();

  const handleConfirmFulfill = async (deliveryMethod) => {
    try {
      await fulfillRequest({ id: fulfillTarget.id, userId: currentUser?.id, deliveryMethod }).unwrap();
      handleApiSuccess(t("roi.toast.fulfilled"));
      setFulfillTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleConfirmDeny = async (reason) => {
    try {
      await denyRequest({ id: denyTarget.id, reason }).unwrap();
      handleApiSuccess(t("roi.toast.denied"));
      setDenyTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-2">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("roi.title")}</h1>
          <p className="text-sm text-gray-500 mt-1">{t("roi.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => setShowCreate(true)}>
            <FiPlus className="w-5 h-5" /> {t("roi.newRequest")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5" /> {t("roi.exit")}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 mt-4 mb-4">
        {["", "Pending", "InProgress", "Fulfilled", "Denied"].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm border cursor-pointer ${
              statusFilter === s ? "bg-(--primary-red) text-white border-(--primary-red)" : "bg-white text-gray-600 border-gray-300"
            }`}
          >
            {s ? t(`roi.status.${keySlug(s)}`, { defaultValue: s }) : t("roi.filter.all")}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-md overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-400 p-6">{t("common.loading")}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-400 p-6">{t("roi.empty")}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-blue-900 text-white text-start text-xs uppercase tracking-wide">
                <th className="py-3 px-3">{t("roi.columns.patient")}</th>
                <th className="py-3 px-3">{t("roi.columns.requestor")}</th>
                <th className="py-3 px-3">{t("roi.columns.purpose")}</th>
                <th className="py-3 px-3">{t("roi.columns.requested")}</th>
                <th className="py-3 px-3">{t("roi.columns.due")}</th>
                <th className="py-3 px-3">{t("roi.columns.status")}</th>
                <th className="py-3 px-3">{t("roi.columns.action")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id} className="border-b border-gray-100">
                  <td className="py-2 px-3">
                    <div className="font-medium">{row.patientName || "-"}</div>
                    {row.patientNameArabic && (
                      <div dir="rtl" className="text-xs text-gray-500 text-start">
                        {row.patientNameArabic}
                      </div>
                    )}
                    {row.patientMRN && <div className="text-xs text-gray-500">{t("roi.mrn")} <bdi>{row.patientMRN}</bdi></div>}
                  </td>
                  <td className="py-2 px-3">{row.requestorName} <span className="text-xs text-gray-400">({row.requestorType ? t(`roi.requestorType.${keySlug(row.requestorType)}`, { defaultValue: row.requestorType }) : ""})</span></td>
                  <td className="py-2 px-3 max-w-60">{row.purposeOfDisclosure}</td>
                  <td className="py-2 px-3">{row.requestDate ? date(row.requestDate) : "-"}</td>
                  <td className="py-2 px-3">{row.dueDate ? date(row.dueDate) : "-"}</td>
                  <td className="py-2 px-3"><StatusBadge status={row.status} /></td>
                  <td className="py-2 px-3">
                    {(row.status === "Pending" || row.status === "InProgress") && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="primary" onClick={() => setFulfillTarget(row)}>{t("roi.fulfill")}</Button>
                        <Button size="sm" variant="dangerOutline" onClick={() => setDenyTarget(row)}>{t("roi.deny")}</Button>
                      </div>
                    )}
                    {row.status === "Denied" && <span className="text-xs text-gray-400">{row.denialReason}</span>}
                    {row.status === "Fulfilled" && <span className="text-xs text-gray-400">{t("roi.via", { method: row.deliveryMethod ? t(`roi.deliveryMethod.${keySlug(row.deliveryMethod)}`, { defaultValue: row.deliveryMethod }) : "-" })}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <CreateRequestDialog open={showCreate} onOpenChange={setShowCreate} onCreated={refetch} />
      <FulfillDialog open={!!fulfillTarget} onOpenChange={(open) => !open && setFulfillTarget(null)} request={fulfillTarget} onConfirm={handleConfirmFulfill} submitting={fulfilling} />
      <DenyDialog open={!!denyTarget} onOpenChange={(open) => !open && setDenyTarget(null)} request={denyTarget} onConfirm={handleConfirmDeny} submitting={denying} />
    </div>
  );
};

export default MrdRoiRequestsPage;
