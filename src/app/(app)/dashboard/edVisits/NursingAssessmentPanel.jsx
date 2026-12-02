"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  useGetEDNursingAssessmentsByVisitQuery,
  useCreateEDNursingAssessmentMutation,
} from "@/features/api/edApi";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

// Morse Fall Scale — same six subscales/point values as IPD's fall-risk
// assessment (ENA/AHRQ validate it for ED use too; the instrument doesn't
// change by care setting).
// Labels are translated at render: ed.edNursing.morse.<key>.label / .options.<optKey>
const MORSE_ITEMS = [
  {
    key: "historyOfFalling",
    options: [
      { optKey: "no", value: 0 },
      { optKey: "yes", value: 25 },
    ],
  },
  {
    key: "secondaryDiagnosis",
    options: [
      { optKey: "no", value: 0 },
      { optKey: "yes", value: 15 },
    ],
  },
  {
    key: "ambulatoryAid",
    options: [
      { optKey: "none", value: 0 },
      { optKey: "support", value: 15 },
      { optKey: "furniture", value: 30 },
    ],
  },
  {
    key: "ivOrHeparinLock",
    options: [
      { optKey: "no", value: 0 },
      { optKey: "yes", value: 20 },
    ],
  },
  {
    key: "gait",
    options: [
      { optKey: "normal", value: 0 },
      { optKey: "weak", value: 10 },
      { optKey: "impaired", value: 20 },
    ],
  },
  {
    key: "mentalStatus",
    options: [
      { optKey: "oriented", value: 0 },
      { optKey: "forgets", value: 15 },
    ],
  },
];

const RISK_STYLES = {
  Low: "bg-green-50 text-green-700 border-green-200",
  Moderate: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-red-50 text-red-700 border-red-200",
};

const NursingAssessmentPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const { lang } = useLocaleFormat();
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: historyResp, refetch } = useGetEDNursingAssessmentsByVisitQuery(
    edVisitId,
    { skip: !edVisitId || !open, refetchOnMountOrArgChange: true }
  );
  const history = historyResp?.data ?? [];

  const [createAssessment, { isLoading: saving }] = useCreateEDNursingAssessmentMutation();

  const [scores, setScores] = useState({
    historyOfFalling: 0,
    secondaryDiagnosis: 0,
    ambulatoryAid: 0,
    ivOrHeparinLock: 0,
    gait: 0,
    mentalStatus: 0,
  });
  const [painScore, setPainScore] = useState("");
  const [painLocation, setPainLocation] = useState("");
  const [painQuality, setPainQuality] = useState("");
  const [allergiesReviewed, setAllergiesReviewed] = useState(false);
  const [allergiesNotes, setAllergiesNotes] = useState("");
  const [generalNotes, setGeneralNotes] = useState("");

  const totalScore = useMemo(() => Object.values(scores).reduce((a, b) => a + b, 0), [scores]);
  const riskLevel = totalScore >= 45 ? "High" : totalScore >= 25 ? "Moderate" : "Low";

  const handleSave = async () => {
    if (!allergiesReviewed) {
      handleApiError(t("edNursing.validation.allergies"));
      return;
    }
    try {
      await createAssessment({
        edVisitId,
        assessmentDateTime: new Date().toISOString(),
        assessedBy: currentUser?.id,
        historyOfFalling: scores.historyOfFalling,
        secondaryDiagnosis: scores.secondaryDiagnosis,
        ambulatoryAid: scores.ambulatoryAid,
        ivOrHeparinLock: scores.ivOrHeparinLock,
        gait: scores.gait,
        mentalStatus: scores.mentalStatus,
        painScore: painScore === "" ? null : Number(painScore),
        painLocation: painLocation || null,
        painQuality: painQuality || null,
        allergiesReviewed,
        allergiesNotes: allergiesNotes || null,
        generalNotes: generalNotes || null,
      }).unwrap();
      handleApiSuccess(
        t("edNursing.toast.recorded", {
          level: t(`edNursing.risk.${keySlug(riskLevel)}`, { defaultValue: riskLevel }),
        })
      );
      setScores({ historyOfFalling: 0, secondaryDiagnosis: 0, ambulatoryAid: 0, ivOrHeparinLock: 0, gait: 0, mentalStatus: 0 });
      setPainScore("");
      setPainLocation("");
      setPainQuality("");
      setAllergiesReviewed(false);
      setAllergiesNotes("");
      setGeneralNotes("");
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edNursing.toast.failed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edNursing.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={`${visit.patientName} ${visit.patientMRN ? `(${visit.patientMRN})` : ""}`}
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-2">{t("edNursing.morse.heading")}</p>
            <div className="space-y-2">
              {MORSE_ITEMS.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2">
                  <span className="text-sm text-gray-700">{t(`edNursing.morse.${item.key}.label`)}</span>
                  <select
                    value={scores[item.key]}
                    onChange={(e) => setScores((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))}
                    className="text-xs border border-gray-300 rounded-md px-2 py-1 outline-none shrink-0"
                  >
                    {item.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {t(`edNursing.morse.${item.key}.options.${o.optKey}`)} ({o.value})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-3 py-3">
              <span className="text-xs font-semibold text-gray-500">{t("edNursing.fallRiskScore")}</span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${RISK_STYLES[riskLevel]}`}>
                <bdi>{totalScore}</bdi> — {t(`edNursing.risk.${keySlug(riskLevel)}`, { defaultValue: riskLevel })}
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-2">{t("edNursing.pain.heading")}</p>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" min="0" max="10" value={painScore} onChange={(e) => setPainScore(e.target.value)} placeholder={t("edNursing.pain.score")} className={inputClass} />
              <input value={painLocation} onChange={(e) => setPainLocation(e.target.value)} placeholder={t("edNursing.pain.location")} className={inputClass} />
              <input value={painQuality} onChange={(e) => setPainQuality(e.target.value)} placeholder={t("edNursing.pain.quality")} className={inputClass} />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-2">{t("edNursing.allergy.heading")}</p>
            <label className="flex items-center gap-2 text-sm text-gray-700 mb-2">
              <input type="checkbox" checked={allergiesReviewed} onChange={(e) => setAllergiesReviewed(e.target.checked)} />
              {t("edNursing.allergy.reviewed")}
            </label>
            <input
              value={allergiesNotes}
              onChange={(e) => setAllergiesNotes(e.target.value)}
              placeholder={t("edNursing.allergy.notesPlaceholder")}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("edNursing.generalNotes")}</label>
            <textarea value={generalNotes} onChange={(e) => setGeneralNotes(e.target.value)} className={`${inputClass} min-h-16`} />
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="danger" onClick={handleSave} disabled={saving}>
              {saving ? t("common.saving") : t("edNursing.save")}
            </Button>
          </div>

          {history.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-2">{t("edNursing.history")}</p>
              <div className="space-y-2">
                {history.map((h) => (
                  <div key={h.id} className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600 flex items-center justify-between">
                    <span>
                      {new Date(h.assessmentDateTime.includes("Z") ? h.assessmentDateTime : h.assessmentDateTime + "Z").toLocaleString(timeLocale(lang), {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                      {h.assessedByName ? ` · ${h.assessedByName}` : ""}
                      {h.painScore != null ? (
                        <>
                          {" · "}
                          {t("edNursing.painInline", { score: h.painScore })}
                        </>
                      ) : (
                        ""
                      )}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 font-semibold ${RISK_STYLES[h.fallRiskLevel]}`}>
                      {t("edNursing.fallRiskInline", { level: t(`edNursing.risk.${keySlug(h.fallRiskLevel)}`, { defaultValue: h.fallRiskLevel }), score: h.fallRiskTotalScore })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NursingAssessmentPanel;
