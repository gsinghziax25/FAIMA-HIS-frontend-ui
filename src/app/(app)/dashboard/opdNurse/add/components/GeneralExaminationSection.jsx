"use client";
import React, { useState } from "react";
import Swal from "sweetalert2";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import {
  useGetGeneralExaminationByVisitQuery,
  useAddGeneralExaminationMutation,
  useUpdateGeneralExaminationMutation,
} from "@/features/api/opdWorkflowApi";
import { buildCreatePayload, buildUpdatePayload } from "@/utils/buildPayloadMeta";

const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <p className="text-2xl font-semibold">{title}</p>
    {subtitle && <p className="text-sm text-[#747474]">{subtitle}</p>}
  </div>
);

// PICCLE — Pallor, Icterus, Cyanosis, Clubbing, Edema — same standard
// bedside general-exam screen and same backend (OPD_GeneralExamination,
// visit-scoped) as the Doctor Station's Examination tab, so a nurse's
// findings here and a doctor's edit there are the same record, not two.
// Labels are translated at render: t(`exam.general.items.${key}`).
const PICCLE_ITEMS = [
  { key: "pallor" },
  { key: "icterus" },
  { key: "cyanosis" },
  { key: "clubbing" },
  { key: "edema" },
];

const emptyForm = () => ({
  pallor: false,
  pallorNotes: "",
  icterus: false,
  icterusNotes: "",
  cyanosis: false,
  cyanosisNotes: "",
  clubbing: false,
  clubbingNotes: "",
  edema: false,
  edemaNotes: "",
});

const GeneralExaminationSection = ({ opVisitId }) => {
  const t = useT("opd");
  const { data: response, isFetching } = useGetGeneralExaminationByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const record = Array.isArray(response) ? response[0] : response?.data?.[0];

  const [addGeneralExamination, { isLoading: saving }] =
    useAddGeneralExaminationMutation();
  const [updateGeneralExamination, { isLoading: updating }] =
    useUpdateGeneralExaminationMutation();

  const [form, setForm] = useState(() =>
    record
      ? {
          pallor: !!record.pallor,
          pallorNotes: record.pallorNotes || "",
          icterus: !!record.icterus,
          icterusNotes: record.icterusNotes || "",
          cyanosis: !!record.cyanosis,
          cyanosisNotes: record.cyanosisNotes || "",
          clubbing: !!record.clubbing,
          clubbingNotes: record.clubbingNotes || "",
          edema: !!record.edema,
          edemaNotes: record.edemaNotes || "",
        }
      : emptyForm()
  );
  const [loaded, setLoaded] = useState(false);

  // Backfill once the query resolves (component mounts before the fetch
  // completes, so the initial useState above only covers a warm cache).
  if (!loaded && record) {
    setForm({
      pallor: !!record.pallor,
      pallorNotes: record.pallorNotes || "",
      icterus: !!record.icterus,
      icterusNotes: record.icterusNotes || "",
      cyanosis: !!record.cyanosis,
      cyanosisNotes: record.cyanosisNotes || "",
      clubbing: !!record.clubbing,
      clubbingNotes: record.clubbingNotes || "",
      edema: !!record.edema,
      edemaNotes: record.edemaNotes || "",
    });
    setLoaded(true);
  }

  const handleSubmit = async () => {
    const payload = {
      opVisitId,
      pallor: form.pallor,
      pallorNotes: form.pallor ? form.pallorNotes || null : null,
      icterus: form.icterus,
      icterusNotes: form.icterus ? form.icterusNotes || null : null,
      cyanosis: form.cyanosis,
      cyanosisNotes: form.cyanosis ? form.cyanosisNotes || null : null,
      clubbing: form.clubbing,
      clubbingNotes: form.clubbing ? form.clubbingNotes || null : null,
      edema: form.edema,
      edemaNotes: form.edema ? form.edemaNotes || null : null,
      isActive: true,
      isDelete: false,
    };
    try {
      if (record?.id) {
        await updateGeneralExamination(
          buildUpdatePayload({ id: record.id, ...payload })
        ).unwrap();
      } else {
        await addGeneralExamination(buildCreatePayload(payload)).unwrap();
      }
      Swal.fire({
        icon: "success",
        title: t("exam.general.saved"),
        confirmButtonColor: "#446986",
      });
    } catch (error) {
      Swal.fire({ icon: "error", text: t("exam.general.saveFailed") });
    }
  };

  return (
    <div className="p-4">
      <SectionHeader
        title={t("exam.general.title")}
        subtitle={t("exam.general.subtitle")}
      />

      {isFetching ? (
        <p className="text-sm text-gray-500">{t("common.loading")}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PICCLE_ITEMS.map(({ key }) => {
            const notesKey = `${key}Notes`;
            const present = form[key];
            return (
              <div key={key} className="border border-gray-200 rounded-md p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{t(`exam.general.items.${key}`)}</span>
                  <div className="flex rounded-md overflow-hidden border border-gray-300">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, [key]: false })}
                      className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                        !present
                          ? "bg-green-600 text-white"
                          : "bg-white text-gray-600"
                      }`}
                    >
                      {t("exam.general.absent")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, [key]: true })}
                      className={`px-3 py-1 text-xs font-medium cursor-pointer ${
                        present
                          ? "bg-(--primary-red) text-white"
                          : "bg-white text-gray-600"
                      }`}
                    >
                      {t("exam.general.present")}
                    </button>
                  </div>
                </div>
                {present && (
                  <input
                    value={form[notesKey]}
                    onChange={(e) =>
                      setForm({ ...form, [notesKey]: e.target.value })
                    }
                    placeholder={t("exam.general.detailPlaceholder")}
                    className="mt-2 w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[--primary-red]"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex justify-end mt-4">
        <Button
          variant="danger"
          type="button"
          onClick={handleSubmit}
          disabled={saving || updating}
        >
          {saving || updating
            ? t("common.saving")
            : record
              ? t("exam.general.update")
              : t("exam.general.save")}
        </Button>
      </div>
    </div>
  );
};

export default GeneralExaminationSection;
