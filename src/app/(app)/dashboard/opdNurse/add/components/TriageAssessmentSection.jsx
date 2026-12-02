"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { TRIAGE_COLORS, ONSET_TYPES } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import useTriageAssessment from "../hooks/useTriageAssessment";
import Select from "@/components/ui/Select";
import TriageHistoryCard from "./TriageHistoryCard";

// ── sub-components ──
const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <p className="text-2xl font-semibold">{title}</p>
    {subtitle && <p className="text-sm text-[#747474]">{subtitle}</p>}
  </div>
);

const TriageAssessmentSection = ({
  selectedSeverityId,
  setSelectedSeverityId,
  setSelectedSeverityName,
  // complaintOptions,
  selectedComplaints,
  setSelectedComplaints,
  complaintDetails = {},
  updateComplaintDetail = () => {},
  triageNotes,
  setTriageNotes,
  informantType,
  setInformantType,
  informantError = "",
  handleTriageSubmit,
  savingTriage,
  // new params
  entityId,
  tenantId,
  userId,
  opVisitId,
  complaintsError = "",
}) => {
  const t = useT("opd");
  const { triageCategories, complaintOptions, triageHistory } =
    useTriageAssessment({
      opVisitId,
      userId,
      tenantId,
      entityId,
    });
  return (
    <div className="p-4">
      <SectionHeader
        title={t("triage.assessment.title")}
        subtitle={t("triage.assessment.subtitle")}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="col-span-1">
          {triageCategories.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-6">
              {triageCategories.map((cat) => {
                const isSelected = selectedSeverityId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedSeverityId(cat.id);
                      setSelectedSeverityName(cat.name);
                    }}
                    className={`px-6 py-3 rounded-lg border-2 font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? `bg-red-500 text-white shadow-md scale-105`
                        : "bg-white text-gray-700 hover:scale-105"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}

          {complaintOptions.length > 0 && (
            <div className="mb-4">
              <Select
                isMulti
                options={complaintOptions}
                value={selectedComplaints}
                onChange={setSelectedComplaints}
                placeholder={t("triage.assessment.complaintsPlaceholder")}
                label={
                  <>
                    {t("triage.assessment.complaintsLabel")}
                    <span className="text-red-500 ms-1">*</span>
                  </>
                }
                aria-invalid={!!complaintsError}
              />
              {complaintsError && (
                <p className="mt-1 text-xs text-red-500" role="alert">
                  {complaintsError}
                </p>
              )}
            </div>
          )}

          {selectedComplaints.length > 0 && (
            <div className="mb-4 space-y-3">
              <label className="block font-medium mb-1">
                {t("triage.assessment.complaintDetails")}
              </label>
              {selectedComplaints.map((id) => {
                const detail = complaintDetails[id] || {};
                return (
                  <div
                    key={id}
                    className="rounded-md border border-gray-200 p-3"
                  >
                    <p className="mb-2 text-sm font-medium text-gray-800">
                      {detail.label || t("triage.assessment.complaintFallback")}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        value={detail.duration || ""}
                        onChange={(e) =>
                          updateComplaintDetail(id, "duration", e.target.value)
                        }
                        placeholder={t("triage.assessment.durationPlaceholder")}
                        className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[--primary-red]"
                      />
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={detail.severity || ""}
                        onChange={(e) =>
                          updateComplaintDetail(id, "severity", e.target.value)
                        }
                        placeholder={t("triage.assessment.severityPlaceholder")}
                        className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[--primary-red]"
                      />
                      <select
                        value={detail.onsetType || ""}
                        onChange={(e) =>
                          updateComplaintDetail(id, "onsetType", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[--primary-red]"
                      >
                        <option value="">
                          {t("triage.assessment.onsetPlaceholder")}
                        </option>
                        {ONSET_TYPES.map((o) => (
                          <option key={o} value={o}>
                            {t(`triage.assessment.onset.${keySlug(o)}`, {
                              defaultValue: o,
                            })}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mb-4">
            <Select
              label={t("triage.assessment.reportedBy")}
              placeholder={t("triage.assessment.reportedByPlaceholder")}
              options={[
                { value: "Self", label: t("triage.assessment.informant.self") },
                { value: "FamilyMember", label: t("triage.assessment.informant.familyMember") },
                { value: "Other", label: t("triage.assessment.informant.other") },
              ]}
              value={informantType}
              onChange={setInformantType}
              searchable={false}
              required
            />
            {informantError && (
              <p id="triage-reported-by-error" role="alert" className="mt-1 text-xs text-red-500">
                {informantError}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label className="block font-medium mb-1">
              {t("common.notes")}
            </label>
            <textarea
              rows={5}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[--primary-red]"
              placeholder={t("triage.assessment.notesPlaceholder")}
              value={triageNotes}
              onChange={(e) => setTriageNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button
              variant="danger"
              type="button"
              onClick={handleTriageSubmit}
              disabled={savingTriage}
            >
              {savingTriage
                ? t("triage.assessment.recording")
                : t("triage.assessment.submit")}
            </Button>
          </div>
        </div>
        {triageHistory?.length > 0 && (
          <div className="col-span-1 max-h-90 overflow-y-auto -mt-16">
            <div className="sticky top-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">
                  {t("triage.history.title")}
                </h2>

                <span className="text-sm text-gray-500">
                  {t("triage.history.records", { count: triageHistory.length })}
                </span>
              </div>

              <div className="space-y-4 overflow-y-auto pe-2">
                {triageHistory?.length > 0 &&
                  triageHistory.map((item) => (
                    <TriageHistoryCard key={item.id} triage={item} />
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TriageAssessmentSection;
