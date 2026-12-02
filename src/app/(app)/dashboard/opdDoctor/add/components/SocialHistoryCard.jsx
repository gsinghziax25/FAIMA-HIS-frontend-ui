"use client";

import React, { useState } from "react";
import {
  Cigarette,
  Wine,
  Dumbbell,
  Salad,
  Briefcase,
  Heart,
  Home,
  Plus,
  Loader2,
} from "lucide-react";
import {
  useSocialHistoryByIdQuery,
  useAddSocialHistoryMutation,
  useUpdateSocialHistoryMutation,
} from "@/features/api/socialHistoryApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Compact wrapping chip, not a stacked row — 8 fields as one-line pills that
// wrap across ~2 lines instead of a ~400px tall list (matches the compact
// chip pattern the Review of Systems section above already uses).
const SocialChip = ({ icon: Icon, label, value }) => (
  <div className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1.5">
    <Icon size={13} className="shrink-0 text-red-500" />
    <span className="text-xs font-medium text-gray-500">{label}:</span>
    <span className="text-xs font-semibold text-gray-800">{value || "-"}</span>
  </div>
);

const formatText = (value) => {
  if (!value) return "-";

  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

// Stored values are English codes ("with-family") shared with Nurse Station, so they
// are never changed — only the displayed label is looked up. Unknown / free-text values
// fall back to the old title-cased text.
const optionLabel = (t, family, value) =>
  value
    ? t(`doctorCards.social.options.${family}.${keySlug(value)}`, {
        defaultValue: formatText(value),
      })
    : "-";

// Same value taxonomy as Nurse Station's SocialHistorySection (opdNurse/add/
// constants.jsx) — lowercase/hyphenated values — so a record either side
// writes displays identically on the other.
const SMOKING_STATUS_OPTIONS = ["never", "current", "former"];
const ALCOHOL_FREQUENCY_OPTIONS = ["none", "daily", "weekly", "monthly"];
const EXERCISE_OPTIONS = ["none", "occasional", "daily", "regular"];
const DIET_OPTIONS = ["vegetarian", "non-vegetarian"];
const MARITAL_STATUS_OPTIONS = ["single", "married", "widowed"];
const LIVING_SITUATION_OPTIONS = ["with-family", "alone", "hostel"];

const emptyForm = () => ({
  smoking: false,
  smokingStatus: "never",
  packYears: "",
  alcohol: false,
  alcoholFrequency: "none",
  exercise: "",
  diet: "",
  occupation: "",
  maritalStatus: "",
  livingSituation: "",
});

// `editable` gates the add/edit UI. Nurse Station reuses this same card for
// read-only display alongside its own dedicated SocialHistorySection add
// form — leaving `editable` off there keeps that unchanged. Doctor Station
// passes `editable`: any clinician documenting/amending social history mid-
// consult is standard practice, not nursing-exclusive (same reasoning as
// Allergy/Vitals).
export default function SocialHistoryCard({ patientId, editable = false }) {
  const t = useT("opd");
  const { data: socialHistoryResponse, isLoading } = useSocialHistoryByIdQuery(
    { id: patientId ?? "" },
    { skip: !patientId }
  );

  const social = socialHistoryResponse?.[0];

  const [addSocialHistory, { isLoading: adding }] =
    useAddSocialHistoryMutation();
  const [updateSocialHistory, { isLoading: updating }] =
    useUpdateSocialHistoryMutation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  // There's at most one social history record per patient (unlike Allergy,
  // which is a list) — "Add" and "Edit" both just create-or-update that one
  // record, so opening the drawer always pre-fills from whatever's there.
  const openDrawer = () => {
    setForm(
      social
        ? {
            smoking: !!social.smoking,
            smokingStatus: social.smokingStatus || "never",
            packYears: social.packYears?.toString() || "",
            alcohol: !!social.alcohol,
            alcoholFrequency: social.alcoholFrequency || "none",
            exercise: social.exercise || "",
            diet: social.diet || "",
            occupation: social.occupation || "",
            maritalStatus: social.maritalStatus || "",
            livingSituation: social.livingSituation || "",
          }
        : emptyForm()
    );
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    const currentUser = getCurrentUser();
    const payload = {
      ...form,
      packYears: form.smoking && form.packYears ? Number(form.packYears) : null,
      patientId,
      isActive: true,
      isDelete: false,
      tenantId: currentUser?.tenantId,
      entityId: currentUser?.selectedEntityId,
    };
    try {
      if (social?.id) {
        await updateSocialHistory({
          ...payload,
          id: social.id,
          modifyBy: currentUser?.id,
          modifyOn: new Date().toISOString(),
        }).unwrap();
        handleApiSuccess(t("doctorCards.social.toast.updated"));
      } else {
        await addSocialHistory({
          ...payload,
          createdBy: currentUser?.id,
          createdOn: new Date().toISOString(),
        }).unwrap();
        handleApiSuccess(t("doctorCards.social.toast.recorded"));
      }
      setDrawerOpen(false);
    } catch (error) {
      handleApiError(
        error?.data?.message || error,
        t("doctorCards.social.toast.saveFailed"),
        t("doctorCards.social.toast.saveFailed")
      );
    }
  };

  if (!patientId) return null;

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-5">
        {t("doctorCards.social.loading")}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {t("doctorCards.social.title")}
          </h3>
          <p className="text-xs text-gray-500">
            {t("doctorCards.social.subtitle")}
          </p>
        </div>
        {editable && (
          <button
            type="button"
            onClick={openDrawer}
            title={
              social
                ? t("doctorCards.social.editTitle")
                : t("doctorCards.social.addTitle")
            }
            className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-red-500 hover:text-white"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {!social ? (
        <p className="text-sm text-gray-500">{t("doctorCards.social.empty")}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <SocialChip
            icon={Cigarette}
            label={t("doctorCards.social.smoking")}
            value={
              social.smoking
                ? t("doctorCards.social.smokingYes", {
                    status: optionLabel(
                      t,
                      "smokingStatus",
                      social.smokingStatus
                    ),
                  })
                : t("common.no")
            }
          />

          {social.smoking && (
            <SocialChip
              icon={Cigarette}
              label={t("doctorCards.social.packYears")}
              value={t("doctorCards.social.years", {
                count: Number(social.packYears) || 0,
              })}
            />
          )}

          <SocialChip
            icon={Wine}
            label={t("doctorCards.social.alcohol")}
            value={
              social.alcohol
                ? optionLabel(t, "alcoholFrequency", social.alcoholFrequency)
                : t("common.no")
            }
          />

          <SocialChip
            icon={Dumbbell}
            label={t("doctorCards.social.exercise")}
            value={optionLabel(t, "exercise", social.exercise)}
          />

          <SocialChip
            icon={Salad}
            label={t("doctorCards.social.diet")}
            value={optionLabel(t, "diet", social.diet)}
          />

          <SocialChip
            icon={Briefcase}
            label={t("doctorCards.social.occupation")}
            value={formatText(social.occupation)}
          />

          <SocialChip
            icon={Heart}
            label={t("doctorCards.social.maritalStatus")}
            value={optionLabel(t, "maritalStatus", social.maritalStatus)}
          />

          <SocialChip
            icon={Home}
            label={t("doctorCards.social.livingSituation")}
            value={optionLabel(t, "livingSituation", social.livingSituation)}
          />
        </div>
      )}

      {editable && drawerOpen && (
        <div className="fixed inset-0 z-100 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="border-b border-slate-100 p-5">
              <h3 className="text-lg font-bold text-slate-900">
                {social
                  ? t("doctorCards.social.drawer.editTitle")
                  : t("doctorCards.social.drawer.addTitle")}
              </h3>
            </div>

            <div className="flex-1 space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.smoking")}
                </label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, smoking: !form.smoking })}
                  className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition ${
                    form.smoking
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  {form.smoking
                    ? t("doctorCards.social.smoker")
                    : t("doctorCards.social.nonSmoker")}
                  <span
                    className={`relative h-5 w-9 rounded-full transition ${
                      form.smoking ? "bg-red-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                        form.smoking ? "start-4" : "start-0.5"
                      }`}
                    />
                  </span>
                </button>
              </div>
              {form.smoking && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      {t("doctorCards.social.status")}
                    </label>
                    <select
                      value={form.smokingStatus}
                      onChange={(e) =>
                        setForm({ ...form, smokingStatus: e.target.value })
                      }
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                    >
                      {SMOKING_STATUS_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {optionLabel(t, "smokingStatus", o)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      {t("doctorCards.social.packYears")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.packYears}
                      onChange={(e) =>
                        setForm({ ...form, packYears: e.target.value })
                      }
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.alcohol")}
                </label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, alcohol: !form.alcohol })}
                  className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition ${
                    form.alcohol
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  {form.alcohol
                    ? t("doctorCards.social.drinksAlcohol")
                    : t("doctorCards.social.doesNotDrink")}
                  <span
                    className={`relative h-5 w-9 rounded-full transition ${
                      form.alcohol ? "bg-red-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                        form.alcohol ? "start-4" : "start-0.5"
                      }`}
                    />
                  </span>
                </button>
              </div>
              {form.alcohol && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    {t("doctorCards.social.frequency")}
                  </label>
                  <select
                    value={form.alcoholFrequency}
                    onChange={(e) =>
                      setForm({ ...form, alcoholFrequency: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                  >
                    {ALCOHOL_FREQUENCY_OPTIONS.map((o) => (
                      <option key={o} value={o}>
                        {optionLabel(t, "alcoholFrequency", o)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.exercise")}
                </label>
                <select
                  value={form.exercise}
                  onChange={(e) =>
                    setForm({ ...form, exercise: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.social.select")}</option>
                  {EXERCISE_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {optionLabel(t, "exercise", o)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.diet")}
                </label>
                <select
                  value={form.diet}
                  onChange={(e) => setForm({ ...form, diet: e.target.value })}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.social.select")}</option>
                  {DIET_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {optionLabel(t, "diet", o)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.occupation")}
                </label>
                <input
                  value={form.occupation}
                  onChange={(e) =>
                    setForm({ ...form, occupation: e.target.value })
                  }
                  placeholder={t("doctorCards.social.occupationPlaceholder")}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.maritalStatus")}
                </label>
                <select
                  value={form.maritalStatus}
                  onChange={(e) =>
                    setForm({ ...form, maritalStatus: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.social.select")}</option>
                  {MARITAL_STATUS_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {optionLabel(t, "maritalStatus", o)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.social.livingSituation")}
                </label>
                <select
                  value={form.livingSituation}
                  onChange={(e) =>
                    setForm({ ...form, livingSituation: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.social.select")}</option>
                  {LIVING_SITUATION_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {optionLabel(t, "livingSituation", o)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={adding || updating}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {adding || updating ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={14} className="animate-spin" />{" "}
                    {t("common.saving")}
                  </span>
                ) : social ? (
                  t("doctorCards.social.update")
                ) : (
                  t("common.save")
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
