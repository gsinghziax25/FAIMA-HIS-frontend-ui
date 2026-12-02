// OverviewTab.jsx

import { User, Phone, HeartPulse, FileText, CalendarDays, ExternalLink, Download } from "lucide-react";

import { InfoCard, InfoGrid } from "./Infocard";
import { val, EMPTY, formatPhone } from "@/utils/Patientformatters";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { usePatientOptions } from "../usePatientOptions";

const OverviewTab = ({ patient, patientArabic }) => {
  const t = useT("patient");
  const options = usePatientOptions();
  const fmt = useLocaleFormat();
  const ageText =
    patient?.age != null ? t("common.years", { count: patient.age }) : EMPTY;
  const hasArabicName =
    patientArabic?.patientNameArabic ||
    patientArabic?.patientMiddleNameArabic ||
    patientArabic?.patientLastNameArabic;

  return (
    <>
      <InfoCard icon={User} title={t("detail.overview.patientInformation")}>
        <InfoGrid
          items={[
            {
              label: t("detail.overview.salutation"),
              value: patient?.title
                ? options.optionText("salutation", patient.title)
                : EMPTY,
            },
            { label: t("detail.overview.firstName"), value: val(patient?.patientName) },
            {
              label: t("detail.overview.middleName"),
              value: val(patient?.patientMiddleName),
            },
            { label: t("detail.overview.lastName"), value: val(patient?.patientLastName) },
            ...(hasArabicName
              ? [
                  {
                    label: t("detail.overview.nameArabic"),
                    wide: true,
                    raw: true,
                    value: (
                      <span dir="rtl" className="block text-start w-full">
                        {[
                          patientArabic?.patientNameArabic,
                          patientArabic?.patientMiddleNameArabic,
                          patientArabic?.patientLastNameArabic,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      </span>
                    ),
                  },
                ]
              : []),
            {
              label: t("detail.overview.dob"),
              value: fmt.date(patient?.dob),
              icon: CalendarDays,
            },
            { label: t("detail.overview.age"), value: ageText },
            {
              label: t("detail.overview.gender"),
              value:
                patient?.gender == null
                  ? EMPTY
                  : options.genderText(patient.gender),
            },
            {
              label: t("detail.overview.maritalStatus"),
              value:
                patient?.maritalStatus == null
                  ? EMPTY
                  : options.maritalStatusText(patient.maritalStatus),
            },
            { label: t("detail.overview.nationality"), value: val(patient?.nationalityName) },
            {
              label: t("detail.overview.religion"),
              value: patient?.religion
                ? options.optionText("religion", patient.religion)
                : EMPTY,
            },
            { label: t("detail.overview.residency"), value: val(patient?.residencyName) },
            { label: t("detail.overview.crmAccount"), value: val(patient?.crmAccountName) },
            {
              label: t("detail.overview.activeStatus"),
              value: patient?.isActive
                ? t("options.status.active")
                : t("options.status.inactive"),
            },
            {
              label: t("detail.overview.registeredOn"),
              value: fmt.date(patient?.createdOn),
              icon: CalendarDays,
            },
          ]}
        />
      </InfoCard>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <InfoCard icon={Phone} title={t("detail.overview.contactInformation")}>
          <InfoGrid
            cols="sm:grid-cols-2"
            items={[
              {
                label: t("detail.overview.contactNumber"),
                value: <bdi>{formatPhone(patient?.contactNumber)}</bdi>,
              },
              {
                label: t("detail.overview.email"),
                value: <bdi>{val(patient?.emailId)}</bdi>,
              },
            ]}
          />
        </InfoCard>

        <InfoCard icon={HeartPulse} title={t("detail.overview.medicalInformation")}>
          <InfoGrid
            cols="sm:grid-cols-2"
            items={[
              { label: t("detail.overview.bloodGroup"), value: <bdi>{val(patient?.bloodGroup)}</bdi> },
              { label: t("detail.overview.age"), value: ageText },
            ]}
          />
          {/* <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-2 flex items-center gap-2">
                <FileText className="size-4 text-red-600" />
                <h4 className="text-sm font-semibold text-slate-800">Notes</h4>
              </div>
              <p className="text-sm text-slate-400">
                {patient?.notes || "No notes added."}
              </p>
            </div> */}
        </InfoCard>
        <InfoCard
          icon={FileText}
          title={t("detail.overview.notes")}
          className="w-full col-span-2"
        >
          {patient?.notes ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm leading-6 text-slate-700 whitespace-pre-wrap">
                {patient.notes}
              </p>
            </div>
          ) : (
            <div className="flex min-h-[180px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center">
              <div className="mb-3 rounded-full bg-red-50 p-3">
                <FileText className="h-6 w-6 text-red-500" />
              </div>

              <h4 className="text-sm font-semibold text-slate-700">
                {t("detail.overview.noNotesTitle")}
              </h4>

              <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                {t("detail.overview.noNotesText")}
              </p>
            </div>
          )}
        </InfoCard>
      </div>

      <InfoCard
        icon={FileText}
        title={t("detail.overview.documents")}
        className="w-full col-span-2"
      >
        {patient?.documentUrl ? (
          <div className="space-y-4">
            {/* Document Preview */}
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <img
                src={patient?.documentUrl}
                alt={t("detail.overview.documentAlt")}
                className="h-72 w-full object-contain bg-white"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap justify-end gap-3">
              <a
                href={patient.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-4 w-4" />
                {t("detail.overview.viewFullSize")}
              </a>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[180px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center">
            <div className="mb-3 rounded-full bg-red-50 p-3">
              <FileText className="h-6 w-6 text-red-500" />
            </div>

            <h4 className="text-sm font-semibold text-slate-700">
              {t("detail.overview.noDocumentsTitle")}
            </h4>

            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
              {t("detail.overview.noDocumentsText")}
            </p>
          </div>
        )}
      </InfoCard>
    </>
  );
};

export default OverviewTab;
