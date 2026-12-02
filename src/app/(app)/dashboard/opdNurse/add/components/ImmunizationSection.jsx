"use client";
import React, { useMemo, useState } from "react";
import { Loader2, Syringe } from "lucide-react";

import {
  useGetImmunizationsByPatientQuery,
  useAddImmunizationMutation,
  useUpdateImmunizationMutation,
} from "@/features/api/opdWorkflowApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { Button } from "@/components/ui/button";

// Same API + payload shape as the Doctor Station History tab
// (opdDoctor/add/tabs/History.tsx), but the form is inline instead of a drawer.

const asList = (response) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const toDateInput = (iso) => (iso ? String(iso).slice(0, 10) : "");

const emptyImmunization = () => ({
  vaccineName: "",
  doseNumber: "",
  administeredDate: "",
  nextDueDate: "",
  site: "",
  route: "",
  manufacturer: "",
  lotNumber: "",
});

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100";
const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";
const requiredFields = [
  "vaccineName",
  "doseNumber",
  "route",
  "site",
  "administeredDate",
  "manufacturer",
  "lotNumber",
];

const ImmunizationSection = ({ patientId }) => {
  const t = useT("opd");
  const { date: formatDate } = useLocaleFormat();

  const { data: immunizationResponse, isFetching: loadingImmunization } =
    useGetImmunizationsByPatientQuery(patientId, { skip: !patientId });
  const [addImmunization, { isLoading: savingImmunization }] =
    useAddImmunizationMutation();
  const [updateImmunization, { isLoading: updatingImmunization }] =
    useUpdateImmunizationMutation();

  const [immunization, setImmunization] = useState(emptyImmunization);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  const saving = savingImmunization || updatingImmunization;
  const today = new Date().toISOString().split("T")[0];

  const rows = useMemo(
    () =>
      asList(immunizationResponse).map((item) => ({
        id: item?.id,
        vaccineName: item?.vaccineName || "-",
        doseNumber: item?.doseNumber ?? null,
        administeredDate: item?.administeredDate || "",
        nextDueDate: item?.nextDueDate || "",
        site: item?.site || "",
        route: item?.route || "",
        manufacturer: item?.manufacturer || "",
        lotNumber: item?.lotNumber || "",
      })),
    [immunizationResponse]
  );

  const setField = (key) => (event) => {
    const value = event.target.value;
    setImmunization((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) =>
      previous[key] ? { ...previous, [key]: undefined } : previous
    );
  };

  const fieldError = (key) =>
    errors[key] && (
      <p
        id={`immunization-${key}-error`}
        role="alert"
        className="mt-1 text-xs text-red-500"
      >
        {t(`history.immunization.${errors[key]}`)}
      </p>
    );

  const resetForm = () => {
    setImmunization(emptyImmunization());
    setEditingId(null);
    setErrors({});
  };

  const startEdit = (row) => {
    setImmunization({
      vaccineName: row.vaccineName === "-" ? "" : row.vaccineName,
      doseNumber: row.doseNumber != null ? String(row.doseNumber) : "",
      administeredDate: toDateInput(row.administeredDate),
      nextDueDate: toDateInput(row.nextDueDate),
      site: row.site,
      route: row.route,
      manufacturer: row.manufacturer,
      lotNumber: row.lotNumber,
    });
    setEditingId(row.id ?? null);
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    const nextErrors = {};
    requiredFields.forEach((field) => {
      if (!immunization[field].trim()) {
        nextErrors[field] =
          field === "vaccineName" ? "validation" : `${field}Required`;
      }
    });
    const doseNumber = Number(immunization.doseNumber);
    if (
      !nextErrors.doseNumber &&
      (!Number.isInteger(doseNumber) || doseNumber < 1)
    ) {
      nextErrors.doseNumber = "doseNumberInvalid";
    }
    if (immunization.administeredDate > today) {
      nextErrors.administeredDate = "administeredDateFuture";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      ...immunization,
      vaccineName: immunization.vaccineName.trim(),
      doseNumber,
      administeredDate: immunization.administeredDate
        ? new Date(immunization.administeredDate).toISOString()
        : null,
      nextDueDate: immunization.nextDueDate
        ? new Date(immunization.nextDueDate).toISOString()
        : null,
      isActive: true,
    };
    try {
      if (editingId) {
        await updateImmunization(
          buildUpdatePayload({ id: editingId, patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.immunization.updated"));
      } else {
        await addImmunization(
          buildCreatePayload({ patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.immunization.recorded"));
      }
      resetForm();
    } catch (err) {
      handleApiError(err, t("history.immunization.saveFailed"));
    }
  };

  return (
    <div className="my-4 p-4 space-y-4">
      <div>
        <p className="text-2xl font-semibold">
          {t("history.immunization.title")}
        </p>
        <p className="text-sm text-[#747474]">
          {t("history.immunization.drawerSubtitle")}
        </p>
      </div>

      {/* ── Inline form ── */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-4 space-y-4"
      >
        <h3 className="font-semibold text-slate-800">
          {editingId
            ? t("history.immunization.edit")
            : t("history.immunization.add")}
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              {t("history.immunization.vaccine")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              required
              aria-invalid={Boolean(errors.vaccineName)}
              aria-describedby={
                errors.vaccineName
                  ? "immunization-vaccineName-error"
                  : undefined
              }
              value={immunization.vaccineName}
              onChange={setField("vaccineName")}
              placeholder={t("history.immunization.vaccinePlaceholder")}
              className={inputClass}
            />
            {fieldError("vaccineName")}
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.doseNumber")}
              <span className="text-red-500">*</span>
            </label>

            <input
              type="number"
              min="1"
              required
              aria-invalid={Boolean(errors.doseNumber)}
              aria-describedby={
                errors.doseNumber ? "immunization-doseNumber-error" : undefined
              }
              value={immunization.doseNumber}
              onChange={setField("doseNumber")}
              placeholder={t("history.immunization.doseNumberPlaceholder")}
              className={inputClass}
            />
            {fieldError("doseNumber")}
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.route")}
              <span className="text-red-500">*</span>
            </label>

            <input
              required
              aria-invalid={Boolean(errors.route)}
              aria-describedby={
                errors.route ? "immunization-route-error" : undefined
              }
              value={immunization.route}
              onChange={setField("route")}
              placeholder={t("history.immunization.routePlaceholder")}
              className={inputClass}
            />
            {fieldError("route")}
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.site")}
              <span className="text-red-500">*</span>
            </label>
            <input
              required
              aria-invalid={Boolean(errors.site)}
              aria-describedby={
                errors.site ? "immunization-site-error" : undefined
              }
              value={immunization.site}
              onChange={setField("site")}
              placeholder={t("history.immunization.sitePlaceholder")}
              className={inputClass}
            />
            {fieldError("site")}
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.administeredDate")}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              aria-invalid={Boolean(errors.administeredDate)}
              aria-describedby={
                errors.administeredDate
                  ? "immunization-administeredDate-error"
                  : undefined
              }
              value={immunization.administeredDate}
              onChange={setField("administeredDate")}
              max={today}
              className={inputClass}
            />
            {fieldError("administeredDate")}
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.nextDueDate")}
            </label>
            <input
              type="date"
              value={immunization.nextDueDate}
              onChange={setField("nextDueDate")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.manufacturer")}
              <span className="text-red-500">*</span>
            </label>
            <input
              required
              aria-invalid={Boolean(errors.manufacturer)}
              aria-describedby={
                errors.manufacturer
                  ? "immunization-manufacturer-error"
                  : undefined
              }
              value={immunization.manufacturer}
              onChange={setField("manufacturer")}
              placeholder="Enter manufacturer name"
              className={inputClass}
            />
            {fieldError("manufacturer")}
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.lotNumber")}
              <span className="text-red-500">*</span>
            </label>
            <input
              required
              aria-invalid={Boolean(errors.lotNumber)}
              PLACEHOLDER="Enter lot/batch number"
              aria-describedby={
                errors.lotNumber ? "immunization-lotNumber-error" : undefined
              }
              value={immunization.lotNumber}
              onChange={setField("lotNumber")}
              className={inputClass}
            />
            {fieldError("lotNumber")}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm}>
              {t("common.cancel")}
            </Button>
          )}
          <Button variant="danger" type="submit" disabled={saving}>
            {saving ? (
              <span className="flex items-center gap-1.5">
                <Loader2 size={14} className="animate-spin" />
                {t("common.saving")}
              </span>
            ) : editingId ? (
              t("history.immunization.updateBtn")
            ) : (
              t("history.immunization.saveBtn")
            )}
          </Button>
        </div>
      </form>

      {/* ── List ── */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loadingImmunization && rows.length === 0 ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500">
            <Loader2 size={16} className="animate-spin" />
            {t("common.loading")}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Syringe size={22} />
            </div>
            <p className="font-medium text-slate-700">
              {t("history.immunization.emptyTitle")}
            </p>
            <p className="text-sm text-slate-400">
              {t("history.immunization.emptyDesc")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("history.immunization.vaccine")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("history.immunization.dose")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("history.immunization.route")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("history.immunization.site")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("history.immunization.administered")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("history.immunization.nextDue")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={row.id ?? i}
                    onClick={() => startEdit(row)}
                    title={t("history.common.clickToEdit")}
                    className={`cursor-pointer border-t border-slate-100 hover:bg-slate-50 ${
                      editingId && editingId === row.id ? "bg-red-50/60" : ""
                    }`}
                  >
                    <td className="p-3">
                      <p className="font-medium text-slate-800">
                        {row.vaccineName}
                      </p>
                      {row.manufacturer && (
                        <p className="text-xs text-slate-400">
                          {row.manufacturer}
                          {row.lotNumber
                            ? ` • ${t("history.immunization.lot", {
                                lot: row.lotNumber,
                              })}`
                            : ""}
                        </p>
                      )}
                    </td>
                    <td className="p-3">{row.doseNumber ?? "-"}</td>
                    <td className="p-3 text-slate-600">{row.route || "-"}</td>
                    <td className="p-3 text-slate-600">{row.site || "-"}</td>
                    <td className="p-3 text-xs text-slate-500">
                      {row.administeredDate
                        ? formatDate(row.administeredDate)
                        : "-"}
                    </td>
                    <td className="p-3 text-xs text-slate-500">
                      {row.nextDueDate ? formatDate(row.nextDueDate) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImmunizationSection;
