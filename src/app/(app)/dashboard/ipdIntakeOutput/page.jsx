"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trans } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  FiDroplet,
  FiPlus,
  FiTrendingUp,
  FiTrendingDown,
  FiEdit3,
} from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import {
  useGetIntakeOutputEntriesByAdmissionQuery,
  useCreateIntakeOutputEntryMutation,
  useGetIntakeOutputSummaryQuery,
} from "@/features/api/ipdNotesIoApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

// ---------------------------------------------------------------------------
// Fixed client-side Category/Type lists — no master table backs these (per
// backend contract), plain hardcoded lists. Type options depend on Category.
// The English values are what gets stored / sent; only the displayed label is
// translated (see categoryLabel / typeLabel below).
// ---------------------------------------------------------------------------
const CATEGORIES = ["Intake", "Output"];

const TYPE_OPTIONS = {
  Intake: [
    "Oral",
    "IV Fluids",
    "Tube Feed/Enteral",
    "TPN",
    "Blood Products",
    "IV Flush/Medication",
    "Other",
  ],
  Output: [
    "Urine",
    "Stool",
    "Emesis",
    "Drain",
    "NG Output",
    "Blood Loss",
    "Other",
  ],
};

const categoryLabel = (t, value) =>
  t(`intakeOutput.category.${keySlug(value)}`, { defaultValue: value });
const typeLabel = (t, value) =>
  t(`intakeOutput.type.${keySlug(value)}`, { defaultValue: value });

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1";
const textareaClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg h-20 outline-none transition focus:outline-none focus:ring-primary focus:ring-1";

const CategoryBadge = ({ category }) => {
  const t = useT("ipd");
  const isIntake = category === "Intake";
  const styles = isIntake
    ? "bg-blue-50 text-blue-700 border-blue-200"
    : "bg-amber-50 text-amber-700 border-amber-200";
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}
    >
      {category ? categoryLabel(t, category) : "-"}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Summary cards — today's totals. Balance card's color communicates sign at
// a glance: green/up-arrow for net positive (retaining fluid), red/down-arrow
// for net negative (net loss), gray/neutral for exactly zero.
// ---------------------------------------------------------------------------
const SummaryCards = ({ summary, loading }) => {
  const t = useT("ipd");
  const net = summary?.netBalanceML;
  const isPositive = typeof net === "number" && net > 0;
  const isNegative = typeof net === "number" && net < 0;

  const balanceStyles = isPositive
    ? "bg-green-50 border-green-200 text-green-700"
    : isNegative
    ? "bg-red-50 border-red-200 text-red-700"
    : "bg-gray-50 border-gray-200 text-gray-700";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div className="bg-white border border-gray-200 rounded-md p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase rtl:normal-case tracking-wide rtl:tracking-normal">
          {t("intakeOutput.summary.totalIntake")}
        </p>
        <p className="text-2xl font-bold text-blue-700 mt-2">
          {loading ? "..." : <bdi>{`${summary?.totalIntakeML ?? 0} mL`}</bdi>}
        </p>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase rtl:normal-case tracking-wide rtl:tracking-normal">
          {t("intakeOutput.summary.totalOutput")}
        </p>
        <p className="text-2xl font-bold text-amber-700 mt-2">
          {loading ? "..." : <bdi>{`${summary?.totalOutputML ?? 0} mL`}</bdi>}
        </p>
      </div>
      <div className={`border rounded-md p-4 ${balanceStyles}`}>
        <p className="text-xs font-semibold uppercase rtl:normal-case tracking-wide rtl:tracking-normal opacity-80">
          {t("intakeOutput.summary.netBalance")}
        </p>
        <p className="text-2xl font-bold mt-2 flex items-center gap-2">
          {!loading && isPositive && <FiTrendingUp className="w-5 h-5" />}
          {!loading && isNegative && <FiTrendingDown className="w-5 h-5" />}
          {loading ? "..." : <bdi>{`${net ?? 0} mL`}</bdi>}
        </p>
        {!loading && (
          <p className="text-xs mt-1 opacity-70">
            {isPositive
              ? t("intakeOutput.summary.retaining")
              : isNegative
              ? t("intakeOutput.summary.netLoss")
              : t("intakeOutput.summary.balanced")}
          </p>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Amend entry dialog — corrects a past entry by recording a new, linked entry
// rather than editing the original in place (PUT was removed server-side; see
// ClinicalAuditLog/IPD_ClinicalModules_Addendum_v1.sql on the backend). Mirrors
// ipdNursingNotes/page.jsx's AddendumDialog pattern.
// ---------------------------------------------------------------------------
const AmendEntryDialog = ({ open, onOpenChange, admissionId, target }) => {
  const t = useT("ipd");
  const [form, setForm] = useState({
    category: "Intake",
    type: TYPE_OPTIONS.Intake[0],
    amountML: "",
    notes: "",
  });
  const [createIntakeOutputEntry, { isLoading: submitting }] =
    useCreateIntakeOutputEntryMutation();

  React.useEffect(() => {
    if (open && target) {
      setForm({
        category: target.category || "Intake",
        type: target.type || TYPE_OPTIONS[target.category || "Intake"][0],
        amountML: target.amountML ?? "",
        notes: target.notes || "",
      });
    }
  }, [open, target]);

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleCategoryChange = (category) => {
    setForm((prev) => ({ ...prev, category, type: TYPE_OPTIONS[category][0] }));
  };

  const handleSubmit = async () => {
    const amount = Number(form.amountML);
    if (!form.amountML || Number.isNaN(amount) || amount <= 0) {
      handleApiError(t("intakeOutput.validation.amount"));
      return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser?.id) {
      handleApiError(t("intakeOutput.validation.user"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      entryDateTime: new Date().toISOString(),
      category: form.category,
      type: form.type,
      amountML: amount,
      recordedBy: currentUser.id,
      notes: form.notes?.trim() || null,
      isAddendum: true,
      amendedId: target?.id,
    });

    try {
      await createIntakeOutputEntry(payload).unwrap();
      handleApiSuccess(t("intakeOutput.toast.amended"));
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg p-0 overflow-hidden z-100"
        showCloseButton
      >
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("intakeOutput.amend.title")}
          </DialogTitle>
          {target && (
            <p className="text-sm text-white/80 mt-1">
              <Trans
                t={t}
                i18nKey="intakeOutput.amend.correcting"
                values={{
                  category: categoryLabel(t, target.category),
                  type: typeLabel(t, target.type),
                  amount: target.amountML,
                }}
                components={{ num: <bdi /> }}
              />
            </p>
          )}
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("intakeOutput.form.category")}
                <span className="text-red-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(t, c)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("intakeOutput.form.type")}
                <span className="text-red-500">*</span>
              </label>
              <select
                value={form.type}
                onChange={(e) => setField("type", e.target.value)}
                className={inputClass}
              >
                {TYPE_OPTIONS[form.category].map((typeOpt) => (
                  <option key={typeOpt} value={typeOpt}>
                    {typeLabel(t, typeOpt)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("intakeOutput.form.amount")}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.amountML}
              onChange={(e) => setField("amountML", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("intakeOutput.form.notes")}
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
              className={textareaClass}
            />
          </div>
        </div>
        <div className="border-t p-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? t("common.saving") : t("intakeOutput.amend.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const IpdIntakeOutputPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");

  const { data: admissionResp } = useGetAdmissionByIdQuery(
    { id: admissionId },
    { skip: !admissionId }
  );
  const admission = admissionResp?.data;

  const { data: summaryResp, isLoading: summaryLoading } =
    useGetIntakeOutputSummaryQuery({ admissionId }, { skip: !admissionId });
  const summary = summaryResp?.data ?? summaryResp;

  const { data: entriesResp, isLoading: entriesLoading } =
    useGetIntakeOutputEntriesByAdmissionQuery(admissionId, {
      skip: !admissionId,
    });
  const entries = useMemo(
    () => entriesResp?.data ?? entriesResp ?? [],
    [entriesResp]
  );
  const entriesById = useMemo(() => {
    const map = new Map();
    (entries || []).forEach((e) => map.set(e.id, e));
    return map;
  }, [entries]);

  const [createIntakeOutputEntry, { isLoading: submitting }] =
    useCreateIntakeOutputEntryMutation();
  const [amendTarget, setAmendTarget] = useState(null);

  const emptyForm = () => ({
    category: "Intake",
    type: TYPE_OPTIONS.Intake[0],
    amountML: "",
    notes: "",
  });
  const [form, setForm] = useState(emptyForm);

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleCategoryChange = (category) => {
    setForm((prev) => ({ ...prev, category, type: TYPE_OPTIONS[category][0] }));
  };

  const handleSubmit = async () => {
    if (!admissionId) return;

    const amount = Number(form.amountML);
    if (!form.amountML || Number.isNaN(amount) || amount <= 0) {
      handleApiError(t("intakeOutput.validation.amount"));
      return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser?.id) {
      handleApiError(t("intakeOutput.validation.user"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      entryDateTime: new Date().toISOString(),
      category: form.category,
      type: form.type,
      amountML: amount,
      recordedBy: currentUser.id,
      notes: form.notes?.trim() || null,
    });

    try {
      await createIntakeOutputEntry(payload).unwrap();
      handleApiSuccess(t("intakeOutput.toast.recorded"));
      setForm(emptyForm());
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const entryColumns = [
    {
      header: t("intakeOutput.columns.time"),
      accessor: "entryDateTime",
      sortable: true,
      render: (row) => (
        <div className="text-sm leading-5">
          {UtcToLocal(row?.entryDateTime)}
        </div>
      ),
    },
    {
      header: t("intakeOutput.columns.category"),
      accessor: "category",
      render: (row) => <CategoryBadge category={row?.category} />,
    },
    {
      header: t("intakeOutput.columns.type"),
      accessor: "type",
      columnSearchable: true,
      render: (row) => {
        const amended =
          row?.isAddendum && row?.amendedId
            ? entriesById.get(row.amendedId)
            : null;
        return (
          <div className="text-sm leading-5">
            <div className="flex items-center gap-1.5">
              {row?.type ? typeLabel(t, row.type) : "-"}
              {row?.isAddendum && (
                <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold bg-purple-50 text-purple-700 border-purple-300 whitespace-nowrap">
                  {t("intakeOutput.amendmentBadge")}
                </span>
              )}
            </div>
            {row?.isAddendum && (
              <div className="text-xs text-gray-500 mt-0.5">
                {t("intakeOutput.amendmentTo")}{" "}
                {amended ? (
                  <>
                    {typeLabel(t, amended.type)},{" "}
                    <bdi>{amended.amountML} mL</bdi>
                  </>
                ) : (
                  t("intakeOutput.earlierEntry")
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: t("intakeOutput.columns.amount"),
      accessor: "amountML",
      sortable: true,
      render: (row) => (
        <div className="text-sm leading-5 font-medium">
          {row?.amountML ?? "-"}
        </div>
      ),
    },
    {
      header: t("intakeOutput.columns.recordedBy"),
      accessor: "recordedByName",
      render: (row) => (
        <div className="text-sm leading-5">
          {row?.recordedByName || row?.recordedBy || "-"}
        </div>
      ),
    },
    {
      header: t("intakeOutput.columns.notes"),
      accessor: "notes",
      render: (row) => (
        <div className="max-w-60 text-sm leading-5">{row?.notes || "-"}</div>
      ),
    },
    {
      header: t("intakeOutput.columns.action"),
      accessor: "action",
      render: (row) => (
        <button
          title={t("intakeOutput.amendTooltip")}
          aria-label={t("intakeOutput.amendTooltip")}
          onClick={() => setAmendTarget(row)}
          className="cursor-pointer transition hover:scale-110 text-primary"
        >
          <FiEdit3 className="w-5 h-5" />
        </button>
      ),
    },
  ];

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("intakeOutput.pickerTitle")}
        description={t("intakeOutput.pickerDescription")}
        onSelect={(admission) =>
          router.replace(
            `/dashboard/ipdIntakeOutput?admissionId=${admission.id}`
          )
        }
      />
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiDroplet className="w-5 h-5" /> {t("intakeOutput.title")}
          </h1>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/ipdIntakeOutput")}
        >
          <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
          {t("intakeOutput.exit")}
        </Button>
      </div>

      {admission && <InpatientPatientBanner admission={admission} />}

      <SummaryCards summary={summary} loading={summaryLoading} />

      {/* ── Quick entry form ───────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {t("intakeOutput.form.title")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("intakeOutput.form.category")}
              <span className="text-red-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(t, c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("intakeOutput.form.type")}
              <span className="text-red-500">*</span>
            </label>
            <select
              value={form.type}
              onChange={(e) => setField("type", e.target.value)}
              className={inputClass}
            >
              {TYPE_OPTIONS[form.category].map((typeOpt) => (
                <option key={typeOpt} value={typeOpt}>
                  {typeLabel(t, typeOpt)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("intakeOutput.form.amount")}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={form.amountML}
              onChange={(e) => setField("amountML", e.target.value)}
              placeholder={t("intakeOutput.form.amountPlaceholder")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block font-medium mb-2 md:text-sm lg:text-base">
            {t("intakeOutput.form.notes")}
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => setField("notes", e.target.value)}
            className={textareaClass}
          />
        </div>
        <div className="flex justify-end mt-6">
          <Button variant="danger" onClick={handleSubmit} disabled={submitting}>
            <FiPlus className="w-5 h-5" />{" "}
            {submitting
              ? t("intakeOutput.form.recording")
              : t("intakeOutput.form.recordEntry")}
          </Button>
        </div>
      </div>

      {/* ── History ────────────────────────────────────────────────── */}
      <h2 className="text-lg font-semibold text-gray-800 mb-2">
        {t("intakeOutput.history")}
      </h2>
      <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1">
        {entriesLoading ? (
          <TableSkeleton rows={4} columns={7} />
        ) : (
          <DataTable
            columns={entryColumns}
            data={entries}
            cardShow
            pageName={t("intakeOutput.pageName")}
          />
        )}
      </div>

      <AmendEntryDialog
        open={Boolean(amendTarget)}
        onOpenChange={(open) => {
          if (!open) setAmendTarget(null);
        }}
        admissionId={admissionId}
        target={amendTarget}
      />
    </div>
  );
};

export default IpdIntakeOutputPage;
