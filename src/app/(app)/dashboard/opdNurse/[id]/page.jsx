"use client";
import { use, useState } from "react";
import { FaRegEnvelope } from "react-icons/fa6";
import { FaRegCalendarAlt, FaSyringe } from "react-icons/fa";
import { PiCalendarStar } from "react-icons/pi";
import { MdOutlineBloodtype } from "react-icons/md";
import InfoCard from "@/components/reuseableComponents/InfoCard";
import { Button } from "@/components/ui/button";
import {
  useGetPatientAllergiesQuery,
  useGetPatientPastVisitsQuery,
  useGetImmunizationsByPatientQuery,
  useAddImmunizationMutation,
} from "@/features/api/opdWorkflowApi";
import { useGetOPDAppointmentByIdQuery } from "@/features/api/opdMasterApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import PatientProfileCard from "../../opdDoctor/add/components/PatientProfileCard";
import BackButton from "@/components/layout/BackButton";
import AllergyCard from "../../opdDoctor/add/components/AllergyCard";
import SocialHistory from "./Tabs/SocialHistory";
import VisitHistory from "./Tabs/VisitHistory";
import VitalTab from "./Tabs/VitalTab";
import { useSearchParams } from "next/navigation";
import Prescriptions from "./Tabs/Prescriptions";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const TABS = [
  "Overview",
  "Vitals",
  "Allergies",
  "Prescriptions",
  "Immunizations",
  "Past Visits",
];

// Tab values stay English (used as state keys); only the displayed label is translated.
const TAB_LABEL_KEYS = {
  Overview: "overview",
  Vitals: "vitals",
  Allergies: "allergies",
  Prescriptions: "prescriptions",
  Immunizations: "immunizations",
  "Past Visits": "pastVisits",
};

const OpdPatientDetailPage = ({ params }) => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { id } = use(params);
  const searchParams = useSearchParams();
  const opVisitId = searchParams.get("opVisitId");
  const [activeTab, setActiveTab] = useState("Overview");

  const { data: appointmentData } = useGetOPDAppointmentByIdQuery(id, {
    skip: !id,
  });
  const patientId = appointmentData?.data?.patientId;

  const { data: allergiesResponse } = useGetPatientAllergiesQuery(patientId, {
    skip: !patientId,
  });

  const { data: pastVisitsResponse } = useGetPatientPastVisitsQuery(
    { patientId, pageSize: 10 },
    { skip: !patientId }
  );

  const { data: immunizationsResponse } = useGetImmunizationsByPatientQuery(
    patientId,
    { skip: !patientId }
  );
  const [addImmunization, { isLoading: savingImmunization }] =
    useAddImmunizationMutation();

  // toArray must be declared before use (const is not hoisted)
  const toArray = (r, ...keys) => {
    let d = r?.data ?? r;
    for (const k of keys) d = d?.[k];
    return Array.isArray(d) ? d : [];
  };

  const formatShortDate = (value) =>
    new Date(value).toLocaleDateString(dateLocale(lang), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const allergies = toArray(allergiesResponse, "allergies");

  const pastVisits =
    toArray(pastVisitsResponse, "visits").length > 0
      ? toArray(pastVisitsResponse, "visits")
      : toArray(pastVisitsResponse);
  const immunizations = toArray(immunizationsResponse);

  const [immunizationForm, setImmunizationForm] = useState({
    vaccineName: "",
    doseNumber: "",
    administeredDate: "",
    nextDueDate: "",
    site: "",
    route: "",
    manufacturer: "",
    lotNumber: "",
  });

  const handleSaveImmunization = async () => {
    if (!immunizationForm.vaccineName.trim()) {
      handleApiError(t("nurseVisit.page.toast.vaccineRequired"));
      return;
    }
    try {
      await addImmunization(
        buildCreatePayload({
          patientId,
          vaccineName: immunizationForm.vaccineName,
          doseNumber: immunizationForm.doseNumber
            ? Number(immunizationForm.doseNumber)
            : null,
          administeredDate: immunizationForm.administeredDate || null,
          nextDueDate: immunizationForm.nextDueDate || null,
          site: immunizationForm.site || null,
          route: immunizationForm.route || null,
          manufacturer: immunizationForm.manufacturer || null,
          lotNumber: immunizationForm.lotNumber || null,
        })
      ).unwrap();
      setImmunizationForm({
        vaccineName: "",
        doseNumber: "",
        administeredDate: "",
        nextDueDate: "",
        site: "",
        route: "",
        manufacturer: "",
        lotNumber: "",
      });
      handleApiSuccess(t("nurseVisit.page.toast.immunizationRecorded"));
    } catch (error) {
      handleApiError(
        error,
        t("nurseVisit.page.toast.immunizationFailed"),
        t("nurseVisit.page.toast.immunizationFailed")
      );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-15 md:mt-18 pt-4 w-full">
      <div className="pb-4 border-b border-gray-200 mb-2">
        <div className="flex items-center gap-2">
          <BackButton />
          <div className="text-2xl text-primary font-bold">
            {t("nurseVisit.page.title")}
          </div>
        </div>

        <div className="text-sm text-gray-500 ms-10">
          {t("nurseVisit.page.subtitle")}
        </div>
      </div>

      <div className="mt-6 pb-5">
        <div className="grid grid-cols-12">
          <div className="col-span-3 gap-3 flex flex-col">
            <PatientProfileCard patientId={patientId} />
            <AllergyCard patientId={patientId} />
          </div>
          <div className="col-span-9">
            {/* ── TABS ── */}
            <div className="px-6">
              <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
                {TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                      activeTab === tab
                        ? "border-(--primary-red) text-(--primary-red)"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {t(`nurseVisit.page.tabs.${TAB_LABEL_KEYS[tab]}`)}
                    {tab === "Allergies" && allergies.length > 0 && (
                      <span className="ms-1 bg-red-500 text-white text-xs rounded-full px-1.5">
                        {allergies.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {/* ── Overview ── */}
              {activeTab === "Overview" && (
                <div className="flex flex-col gap-5">
                  <SocialHistory patientId={patientId} />
                  <VisitHistory patientId={patientId} />
                </div>
              )}
              {/* ── Vitals ── */}
              {activeTab === "Vitals" && (
                <div className="flex flex-col gap-5">
                  <VitalTab opVisitId={opVisitId} />
                </div>
              )}
              {/* ── Allergies ── */}
              {activeTab === "Allergies" && (
                <div className="space-y-3">
                  {allergies.length === 0 ? (
                    <p className="text-sm text-gray-400">
                      {t("nurseVisit.page.allergies.empty")}
                    </p>
                  ) : (
                    allergies.map((a) => (
                      <div
                        key={a.id ?? a.allergen}
                        className="grid grid-cols-1 xl:grid-cols-3 lg:grid-cols-2 gap-4 border border-red-100 rounded-lg p-4 bg-red-50"
                      >
                        <InfoCard
                          icon={PiCalendarStar}
                          title={t("nurseVisit.page.allergies.allergen")}
                          value={a.allergen}
                        />
                        <InfoCard
                          icon={MdOutlineBloodtype}
                          title={t("nurseVisit.page.allergies.type")}
                          value={a.allergyTypeName ?? a.allergyType}
                        />
                        <InfoCard
                          icon={FaRegEnvelope}
                          title={t("nurseVisit.page.allergies.reaction")}
                          value={a.reaction}
                        />
                        <InfoCard
                          icon={FaRegEnvelope}
                          title={t("nurseVisit.page.allergies.severity")}
                          value={
                            a.severity
                              ? t(
                                  `nurseVisit.page.allergies.severityValues.${keySlug(
                                    a.severity
                                  )}`,
                                  { defaultValue: a.severity }
                                )
                              : a.severity
                          }
                        />
                        <InfoCard
                          icon={FaRegEnvelope}
                          title={t("nurseVisit.page.allergies.onsetDate")}
                          value={
                            a.onsetDate ? formatShortDate(a.onsetDate) : "--"
                          }
                        />
                        <InfoCard
                          icon={FaRegEnvelope}
                          title={t("nurseVisit.page.allergies.verification")}
                          value={
                            a.verificationStatus
                              ? t(
                                  `nurseVisit.page.allergies.verificationValues.${keySlug(
                                    a.verificationStatus
                                  )}`,
                                  { defaultValue: a.verificationStatus }
                                )
                              : a.verificationStatus
                          }
                        />
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── Medications ── */}
              {activeTab === "Prescriptions" && (
                <Prescriptions patientId={patientId} />
              )}

              {/* ── Immunizations ── */}
              {activeTab === "Immunizations" && (
                <div className="space-y-6">
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="mb-3 text-sm font-semibold text-gray-700">
                      {t("nurseVisit.page.immunizations.recordTitle")}
                    </h3>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                      <input
                        value={immunizationForm.vaccineName}
                        onChange={(e) =>
                          setImmunizationForm({
                            ...immunizationForm,
                            vaccineName: e.target.value,
                          })
                        }
                        placeholder={t(
                          "nurseVisit.page.immunizations.vaccineNamePlaceholder"
                        )}
                        className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                      />
                      <input
                        type="number"
                        min="1"
                        value={immunizationForm.doseNumber}
                        onChange={(e) =>
                          setImmunizationForm({
                            ...immunizationForm,
                            doseNumber: e.target.value,
                          })
                        }
                        placeholder={t(
                          "nurseVisit.page.immunizations.doseNumberPlaceholder"
                        )}
                        className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                      />
                      <div>
                        <label className="mb-1 block text-xs text-gray-500">
                          {t("nurseVisit.page.immunizations.administeredDate")}
                        </label>
                        <input
                          type="date"
                          value={immunizationForm.administeredDate}
                          onChange={(e) =>
                            setImmunizationForm({
                              ...immunizationForm,
                              administeredDate: e.target.value,
                            })
                          }
                          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-gray-500">
                          {t("nurseVisit.page.immunizations.nextDueDate")}
                        </label>
                        <input
                          type="date"
                          value={immunizationForm.nextDueDate}
                          onChange={(e) =>
                            setImmunizationForm({
                              ...immunizationForm,
                              nextDueDate: e.target.value,
                            })
                          }
                          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                        />
                      </div>
                      <input
                        value={immunizationForm.site}
                        onChange={(e) =>
                          setImmunizationForm({
                            ...immunizationForm,
                            site: e.target.value,
                          })
                        }
                        placeholder={t(
                          "nurseVisit.page.immunizations.sitePlaceholder"
                        )}
                        className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                      />
                      <input
                        value={immunizationForm.route}
                        onChange={(e) =>
                          setImmunizationForm({
                            ...immunizationForm,
                            route: e.target.value,
                          })
                        }
                        placeholder={t(
                          "nurseVisit.page.immunizations.routePlaceholder"
                        )}
                        className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                      />
                      <input
                        value={immunizationForm.manufacturer}
                        onChange={(e) =>
                          setImmunizationForm({
                            ...immunizationForm,
                            manufacturer: e.target.value,
                          })
                        }
                        placeholder={t(
                          "nurseVisit.page.immunizations.manufacturerPlaceholder"
                        )}
                        className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                      />
                      <input
                        value={immunizationForm.lotNumber}
                        onChange={(e) =>
                          setImmunizationForm({
                            ...immunizationForm,
                            lotNumber: e.target.value,
                          })
                        }
                        placeholder={t(
                          "nurseVisit.page.immunizations.lotNumberPlaceholder"
                        )}
                        className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-400"
                      />
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Button
                        type="button"
                        variant="danger"
                        onClick={handleSaveImmunization}
                        disabled={savingImmunization}
                      >
                        {savingImmunization
                          ? t("common.saving")
                          : t("nurseVisit.page.immunizations.save")}
                      </Button>
                    </div>
                  </div>

                  {immunizations.length === 0 ? (
                    <p className="text-sm text-gray-400">
                      {t("nurseVisit.page.immunizations.empty")}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {immunizations.map((im) => (
                        <div
                          key={im.id}
                          className="grid grid-cols-1 xl:grid-cols-4 lg:grid-cols-2 gap-4 border border-gray-200 rounded-lg p-4 bg-white"
                        >
                          <InfoCard
                            icon={FaSyringe}
                            title={t("nurseVisit.page.immunizations.vaccine")}
                            value={
                              im.vaccineName +
                              (im.doseNumber
                                ? ` ${t(
                                    "nurseVisit.page.immunizations.doseSuffix",
                                    { number: im.doseNumber }
                                  )}`
                                : "")
                            }
                          />
                          <InfoCard
                            icon={FaRegCalendarAlt}
                            title={t(
                              "nurseVisit.page.immunizations.administered"
                            )}
                            value={
                              im.administeredDate
                                ? formatShortDate(im.administeredDate)
                                : "--"
                            }
                          />
                          <InfoCard
                            icon={FaRegCalendarAlt}
                            title={t("nurseVisit.page.immunizations.nextDue")}
                            value={
                              im.nextDueDate
                                ? formatShortDate(im.nextDueDate)
                                : "--"
                            }
                          />
                          <InfoCard
                            icon={FaRegEnvelope}
                            title={t("nurseVisit.page.immunizations.siteRoute")}
                            value={
                              [im.site, im.route].filter(Boolean).join(" · ") ||
                              "--"
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── Past Visits ── */}
              {activeTab === "Past Visits" && (
                <div>
                  {pastVisits.length === 0 ? (
                    <p className="text-sm text-gray-400">
                      {t("nurseVisit.page.pastVisits.empty")}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200 text-start text-gray-500">
                            <th className="pb-3 pe-4">
                              {t("nurseVisit.page.pastVisits.date")}
                            </th>
                            <th className="pb-3 pe-4">
                              {t("nurseVisit.page.pastVisits.visitNumber")}
                            </th>
                            <th className="pb-3 pe-4">
                              {t("nurseVisit.page.pastVisits.provider")}
                            </th>
                            <th className="pb-3 pe-4">
                              {t("nurseVisit.page.pastVisits.diagnoses")}
                            </th>
                            <th className="pb-3">
                              {t("nurseVisit.page.pastVisits.status")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {pastVisits.map((v) => (
                            <tr
                              key={v.visitId ?? v.id}
                              className="border-b border-gray-100 hover:bg-gray-50"
                            >
                              <td className="py-3 pe-4">
                                {v.visitDate
                                  ? formatShortDate(v.visitDate)
                                  : "—"}
                              </td>
                              <td className="py-3 pe-4 font-mono text-xs">
                                <bdi>{v.visitNumber ?? "—"}</bdi>
                              </td>
                              <td className="py-3 pe-4">
                                {v.providerName ?? "—"}
                              </td>
                              <td className="py-3 pe-4">
                                {(() => {
                                  const diagnoses = v.diagnoses;
                                  if (Array.isArray(diagnoses))
                                    return diagnoses.join(", ") || "—";
                                  if (typeof diagnoses === "string")
                                    return diagnoses || "—";
                                  return "—";
                                })()}
                              </td>
                              <td className="py-3">
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                  {v.visitStatus
                                    ? t(
                                        `nurseVisit.visits.status.${keySlug(
                                          v.visitStatus
                                        )}`,
                                        { defaultValue: v.visitStatus }
                                      )
                                    : "—"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpdPatientDetailPage;
