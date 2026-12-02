"use client";

import React from "react";
import { Dialog, DialogContent } from "@/components/ui/Dialog";

import { Button } from "@/components/ui/button";

import { FiMail, FiPhone, FiSmartphone, FiTag } from "react-icons/fi";

import { RiUser3Line } from "react-icons/ri";
import { MdModeEditOutline, MdOutlineCalendarToday } from "react-icons/md";
import { HiOutlineChartBar } from "react-icons/hi";
import { BsHospital } from "react-icons/bs";

import { useLeadByIdQuery } from "@/features/api/leadApi";

import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useDirection } from "@/context/DirectionContext";
import LeadNotes from "../[id]/components/LeadNotes";
import Activities from "../[id]/components/Activities";
import CustomFields from "../[id]/components/CustomFields";
import LeadTags from "../[id]/components/LeadTags";
import Appointment from "../[id]/components/Appointment";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/tabs";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const LeadDetailDialog = ({ open, onOpenChange, leadId }) => {
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const router = useRouter();

  const { data, isLoading } = useLeadByIdQuery(
    { id: leadId },
    { skip: !leadId }
  );

  const leadData = data?.data;

  const convertedAccountId = leadData?.convertedAccountId || null;

  if (!leadId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange} model={false}>
      <DialogContent className="max-w-7xl mx-auto outline-0 p-0 overflow-hidden">
        {/* HEADER */}

        <div className="bg-[#446986] px-6 py-5 flex items-center justify-between pe-20">
          <div className="flex items-center gap-4 text-white">
            <h2 className="text-2xl">{leadData?.fullName || t("leadsC.detail.leadFallback")}</h2>
            <div className="h-5 w-[0.5px] bg-gray-300" />
            <p className="text-sm">{t("leadsC.detail.fields.score")}: <bdi>{leadData?.leadScore ?? 0}</bdi></p>
          </div>

          <Button
            variant="danger"
            onClick={() =>
              router.push(
                `/crm/dashboard/leads/create-lead?leadId=${leadData?.id}`
              )
            }
          >
            <MdModeEditOutline />
            {t("common.edit")}
          </Button>
        </div>

        {/* BODY */}
        <div className="grid grid-cols-7 gap-5 p-4 max-h-[75vh] overflow-y-auto">
          {/* LEFT SIDEBAR */}
          <div className="col-span-2 bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
            <div className="bg-[#18354A] text-white px-5 py-4 font-semibold text-lg">
              {t("leadsC.detail.patientInfo")}
            </div>

            <div className="px-5">
              {[
                {
                  icon: <FiMail />,
                  label: t("leadsC.detail.fields.email"),
                  value: leadData?.email ? <bdi>{leadData.email}</bdi> : null,
                },

                {
                  icon: <FiPhone />,
                  label: t("leadsC.detail.fields.phone"),
                  value: leadData?.phone ? <bdi>{leadData.phone}</bdi> : null,
                },

                {
                  icon: <FiSmartphone />,
                  label: t("leadsC.detail.fields.mobile"),
                  value: leadData?.mobile ? <bdi>{leadData.mobile}</bdi> : null,
                },

                {
                  icon: <HiOutlineChartBar />,
                  label: t("leadsC.detail.fields.score"),
                  value: leadData?.leadScore,
                },

                {
                  icon: <BsHospital />,
                  label: t("leadsC.detail.fields.source"),
                  value: leadData?.leadSourceName,
                },

                {
                  icon: <MdOutlineCalendarToday />,
                  label: t("leadsC.detail.fields.created"),
                  value: leadData?.createdOn
                    ? <bdi>{new Date(leadData.createdOn).toLocaleDateString(dateLocale(lang))}</bdi>
                    : "-",
                },

                {
                  icon: <RiUser3Line />,
                  label: t("leadsC.detail.fields.owner"),
                  value: leadData?.ownerName,
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-4 border-b"
                >
                  <span className="text-gray-500 text-sm flex items-center gap-2">
                    {item.icon}

                    {item.label}
                  </span>

                  <span className="text-sm font-medium">
                    {item.value || "-"}
                  </span>
                </div>
              ))}

              {/* TAGS */}
              <div className="py-4 flex justify-between">
                <span className="flex items-center gap-2 text-sm text-gray-500">
                  <FiTag />
                  {t("leadsC.detail.fields.tags")}
                </span>

                <div className="flex gap-2 flex-wrap">
                  {leadData?.tags?.length > 0 ? (
                    leadData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400">{t("leadsC.detail.noTags")}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CONTENT */}
          <div className="col-span-5">
            <Tabs defaultValue="overview" dir={direction}>
              <TabsList>
                <TabsTrigger value="overview">{t("leadsC.detail.tabs.overview")}</TabsTrigger>

                <TabsTrigger value="notes">{t("leadsC.detail.tabs.notes")}</TabsTrigger>

                <TabsTrigger value="activities">{t("leadsC.detail.tabs.activities")}</TabsTrigger>

                <TabsTrigger value="custom-fields">{t("leadsC.detail.tabs.customFields")}</TabsTrigger>

                <TabsTrigger value="tags">{t("leadsC.detail.tabs.tags")}</TabsTrigger>

                <TabsTrigger value="appointment">{t("leadsC.detail.tabs.appointment")}</TabsTrigger>
              </TabsList>

              {/* OVERVIEW */}
              <TabsContent value="overview">
                <div className="text-gray-900 font-sans">
                  <h2 className="text-xl font-bold mb-6">{t("leadsC.detail.tabs.overview")}</h2>

                  {/* BASIC INFO */}

                  <div className="grid grid-cols-3 gap-x-10 mb-6">
                    {/* column 1 */}

                    <div>
                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.firstName")}:</span>

                        <span className="font-semibold">
                          {leadData?.firstName || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.phone")}:</span>

                        <span className="font-semibold">
                          {leadData?.phone ? <bdi>{leadData.phone}</bdi> : "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.status")}:</span>

                        <span
                          className="font-semibold"
                          style={{
                            color: leadData?.leadStatusColor || "#3b82f6",
                          }}
                        >
                          {leadData?.leadStatusName || "-"}
                        </span>
                      </div>
                    </div>

                    {/* column 2 */}

                    <div>
                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.lastName")}:</span>

                        <span className="font-semibold">
                          {leadData?.lastName || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.address")}:</span>

                        <span className="font-semibold text-end">
                          {[
                            leadData?.addressLine1,
                            leadData?.city,
                            leadData?.state,
                          ]

                            .filter(Boolean)

                            .join(", ") || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.lifecycle")}:</span>

                        <span className="font-semibold">
                          {leadData?.lifecycleStage || "-"}
                        </span>
                      </div>
                    </div>

                    {/* column 3 */}

                    <div>
                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.email")}:</span>

                        <span className="font-semibold">
                          {leadData?.email ? <bdi>{leadData.email}</bdi> : "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.source")}:</span>

                        <span className="font-semibold">
                          {leadData?.leadSourceName || "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* PATIENT INFO */}

                  <h3 className="text-lg font-bold mb-4">
                    {t("leadsC.detail.clinicalInfo")}
                  </h3>

                  <div className="grid grid-cols-3 gap-x-10">
                    {/* column 1 */}

                    <div>
                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.leadType")}:</span>

                        <span className="font-semibold">
                          {leadData?.leadType || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.chiefComplaint")}:</span>

                        <span className="font-semibold">
                          {leadData?.chiefComplaint || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">
                          {t("leadsC.detail.fields.insuranceProvider")}:
                        </span>

                        <span className="font-semibold">
                          {leadData?.insuranceProviderName || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">
                          {t("leadsC.detail.fields.preferredLanguage")}:
                        </span>

                        <span className="font-semibold">
                          {leadData?.preferredLanguage || "-"}
                        </span>
                      </div>
                    </div>

                    {/* column 2 */}

                    <div>
                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.gender")}:</span>

                        <span className="font-semibold">
                          {leadData?.gender || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">
                          {t("leadsC.detail.fields.specialtyInterest")}:
                        </span>

                        <span className="font-semibold">
                          {leadData?.specialtyInterest || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.policyNumber")}:</span>

                        <span className="font-semibold">
                          {leadData?.insurancePolicyNumber || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">
                          {t("leadsC.detail.fields.estTreatmentValue")}:
                        </span>

                        <span className="font-semibold">
                          {leadData?.estimatedTreatmentValue != null
                            ? <bdi>{`SAR ${leadData.estimatedTreatmentValue.toLocaleString("en-US")}`}</bdi>
                            : "-"}
                        </span>
                      </div>
                    </div>

                    {/* column 3 */}

                    <div>
                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.dateOfBirth")}:</span>

                        <span className="font-semibold">
                          {leadData?.dateOfBirth
                            ? new Date(leadData.dateOfBirth).toLocaleDateString(
                                dateLocale(lang),
                                {
                                  year: "numeric",

                                  month: "short",

                                  day: "numeric",
                                }
                              )
                            : "-"}

                          {leadData?.age != null && (
                            <span className="text-gray-600">
                              ({t("leadsC.detail.age", { age: leadData.age })})
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-3">
                        <span className="text-gray-500">{t("leadsC.detail.fields.referringDoctor")}:</span>

                        <span className="font-semibold">
                          {leadData?.referringDoctorName || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between border-b border-gray-300 py-4">
                        <span className="text-gray-500">{t("leadsC.detail.fields.nationality")}:</span>

                        <span className="font-semibold">
                          {leadData?.nationality || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* NOTES */}
              <TabsContent value="notes">
                <LeadNotes leadId={leadId} />
              </TabsContent>

              {/* ACTIVITIES */}
              <TabsContent value="activities">
                <Activities id={leadId} />
              </TabsContent>

              {/* CUSTOM FIELDS */}
              <TabsContent value="custom-fields">
                <CustomFields leadId={leadId} />
              </TabsContent>

              {/* TAGS */}
              <TabsContent value="tags">
                <LeadTags leadId={leadId} />
              </TabsContent>

              {/* APPOINTMENT */}
              <TabsContent value="appointment">
                <Appointment
                  leadId={leadId}
                  convertedAccountId={convertedAccountId}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Info = ({ label, value }) => (
  <div className="flex justify-between border-b py-3">
    <span className="text-gray-500">{label}</span>
    <span className="font-semibold">{value || "-"}</span>
  </div>
);

export default LeadDetailDialog;
