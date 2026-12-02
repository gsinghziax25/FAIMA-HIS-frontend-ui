"use client";
import { useRouter } from "next/navigation";
import React, { use, useState } from "react";
import { FaArrowLeftLong, FaCheck } from "react-icons/fa6";
import { FiMail, FiPhone, FiSmartphone, FiTag } from "react-icons/fi";
import { RiUser3Line } from "react-icons/ri";
import { MdModeEditOutline, MdOutlineCalendarToday } from "react-icons/md";
import { HiOutlineChartBar } from "react-icons/hi";
import { BsHospital } from "react-icons/bs";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/tabs";
import {
  useConvertLeadMutation,
  useLeadByIdQuery,
} from "@/features/api/leadApi";
import { Button } from "@/components/ui/button";
import {
  useDealStagesByPipelineQuery,
  usePipelinesQuery,
} from "@/features/api/pipelineApi";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/Dialog";
import { useAccountsQuery } from "@/features/api/crmApi";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import LeadNotes from "./components/LeadNotes";
import Activities from "./components/Activities";
import CustomFields from "./components/CustomFields";
import LeadTags from "./components/LeadTags";
import Appointment from "./components/Appointment";
import History from "./components/History";
import ClinicalTimeline from "./components/ClinicalTimeline";
import { useGetUserByIdQuery } from "@/features/api/authApi";
import { useTagsByLeadIdQuery } from "@/features/api/tagApi";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const LeadDetailPage = ({ params }) => {
  const { id } = use(params);
  const router = useRouter();
  const t = useT("crm");
  const { direction } = useDirection();
  const { lang } = useLocaleFormat();
  // Fixed enum values (sent to / returned by the API in English) -> translated display label.
  const enumLabel = (group, value) =>
    value
      ? t(`leadsB.detail.${group}.${keySlug(value)}`, { defaultValue: value })
      : value;
  const { data, isLoading } = useLeadByIdQuery({ id });
  const leadData = data?.data;
  const ownerId = leadData?.ownerId;

  const isLeadConverted = leadData?.isConverted === true;
  const convertedAccountId = leadData?.convertedAccountId;

  const { data: ownerData } = useGetUserByIdQuery(ownerId, { skip: !ownerId });
  const ownerName =
    ownerData?.data?.firstname + " " + ownerData?.data?.lastname || "Unknown";

  const { data: tagsRes } = useTagsByLeadIdQuery({ leadId: id }, { skip: !id });
  const tags = tagsRes?.data || [];

  const { data: pipeline } = usePipelinesQuery();
  const { data: account } = useAccountsQuery();

  const pipelineList = pipeline?.data || [];
  const accountList = account?.data || [];

  const [convertLead, { isLoading: isConverting }] = useConvertLeadMutation();
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);

  // ── Convert form state ──
  const [convertForm, setConvertForm] = useState({
    createContact: true,
    createAccount: true,
    createDeal: true,
    createPatient: false,
    scheduleAppointment: false,
    existingAccountId: "",
    newAccountName: "",
    dealName: "",
    dealAmount: "",
    pipelineId: "",
    dealStageId: "",
  });

  // Cascading: fetch deal stages when pipeline is selected
  const { data: stageData } = useDealStagesByPipelineQuery(
    { pipelineId: convertForm.pipelineId },
    { skip: !convertForm.pipelineId }
  );
  const dealStageList = stageData?.data || [];

  const pipelineOptions = pipelineList.map((item) => ({
    label: item.pipelineName,
    value: item.id,
  }));

  const dealStageOptions = dealStageList.map((item) => ({
    label: item.stageName,
    value: item.id,
  }));

  const accountOptions = accountList.map((item) => ({
    label: item.accountName,
    value: item.id,
  }));

  // ── Get user from localStorage ──────────────────────────────────────────────
  const getUserId = () => {
    try {
      const raw = localStorage.getItem("hisuser");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (
        parsed?.userData?.user?.id || parsed?.userData?.user?.nameid || null
      );
    } catch {
      return null;
    }
  };

  const handleConvertFormChange = (key, value) => {
    setConvertForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleConvertSubmit = async () => {
    try {
      const payload = {
        leadId: id,
        createContact: convertForm.createContact,
        createAccount: convertForm.createAccount,
        createDeal: convertForm.createDeal,
        existingAccountId: convertForm.existingAccountId || null,
        newAccountName: convertForm.newAccountName || null,
        ...(convertForm.createDeal && {
          dealName: convertForm.dealName || null,
          dealAmount: parseFloat(convertForm.dealAmount) || 0,
          pipelineId: convertForm.pipelineId || null,
          dealStageId: convertForm.dealStageId || null,
        }),
        convertedBy: getUserId(),
      };
      await convertLead(payload).unwrap();
      setIsConvertDialogOpen(false);
    } catch (err) {
      console.error("Convert lead error:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="relative ps-5">
        <div className="absolute start-1 top-0 bottom-0 w-0.5 bg-gray-200" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative">
              <div className="absolute -start-1.25 top-2 w-2.5 h-2.5 bg-gray-300 rounded-full animate-pulse" />
              <div className="border rounded-md p-3 bg-white space-y-2">
                <div className="flex justify-between">
                  <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-28 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="h-3 w-40 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-52 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-36 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-2">
      {/* ── Convert Lead Dialog ── */}
      <Dialog
        open={isConvertDialogOpen}
        onOpenChange={setIsConvertDialogOpen}
        modal={false}
      >
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => router.back()}
            className="text-md text-gray-600 cursor-pointer flex items-center gap-1"
          >
            <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />{" "}
            {t("common.back")}
          </button>
        </div>
        <h1 className="text-2xl font-semibold mb-4">
          {t("leadsB.detail.title")}
        </h1>

        <div className="w-full border-2 border-[#648096] rounded-lg overflow-hidden m-0 p-0 min-h-96">
          {/* Header bar */}
          <div className="bg-[#446986] p-6">
            <div className="flex items-center justify-between text-white">
              <div className="flex gap-4 items-center">
                <h2 className="text-2xl">{leadData?.fullName}</h2>
                <div className="h-5 w-[0.5px] bg-gray-400"></div>
                <p className="text-sm">
                  {t("leadsB.detail.scoreLabel")}:{" "}
                  <bdi>{leadData?.leadScore || 0}</bdi>
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={"danger"}
                  className={"hover:translate-y-0"}
                  onClick={() =>
                    router.push(
                      `/crm/dashboard/leads/create-lead?leadId=${leadData?.id}`
                    )
                  }
                >
                  <MdModeEditOutline /> {t("common.edit")}
                </Button>

                {!isLeadConverted ? (
                  <Button
                    variant="danger"
                    onClick={() =>
                      router.push(
                        `/crm/dashboard/leads/convert/${leadData?.id}`
                      )
                    }
                  >
                    {t("leadsB.detail.convertLead")}
                  </Button>
                ) : (
                  <div className="bg-green-500 text-white px-4 py-2 rounded-md flex items-center gap-1">
                    {t("leadsB.detail.converted")} <FaCheck />
                  </div>
                )}

                {/* <div>
                                    {!isLeadConverted && (
                                        <DialogTrigger asChild>
                                            <Button variant="danger">
                                                <PiUserSwitch className='w-6 h-6' />
                                                Convert Lead
                                            </Button>
                                        </DialogTrigger>
                                    )}
                                </div> */}
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="grid grid-cols-5 gap-5 p-4">
            {/* Patient info sidebar */}
            <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
              <div className="bg-[#18354A] text-white px-5 py-4 font-semibold text-lg">
                {t("leadsB.detail.patientInfo")}
              </div>
              <div className="px-5">
                {[
                  {
                    icon: <FiMail className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.email"),
                    value: leadData?.email ?? "-",
                  },
                  {
                    icon: <FiPhone className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.phone"),
                    value: leadData?.phone,
                  },
                  {
                    icon: <FiSmartphone className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.mobile"),
                    value: leadData?.mobile,
                  },
                  {
                    icon: <FiMail className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.stage"),
                    value: enumLabel("lifecycle", leadData?.lifecycleStage),
                  },
                  {
                    icon: (
                      <HiOutlineChartBar className="text-red-500 text-lg" />
                    ),
                    label: t("leadsB.detail.side.score"),
                    value: leadData?.leadScore ?? "-",
                  },
                  {
                    icon: <BsHospital className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.source"),
                    value: leadData?.leadSourceName || "-",
                  },
                  {
                    icon: <BsHospital className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.campaign"),
                    value: leadData?.campaign || "-",
                  },
                  {
                    icon: (
                      <MdOutlineCalendarToday className="text-red-500 text-lg" />
                    ),
                    label: t("leadsB.detail.side.created"),
                    value: leadData?.createdOn
                      ? new Date(leadData.createdOn).toLocaleDateString(
                          dateLocale(lang),
                          { month: "short", day: "numeric", year: "numeric" }
                        )
                      : "-",
                  },
                  {
                    icon: <RiUser3Line className="text-red-500 text-lg" />,
                    label: t("leadsB.detail.side.owner"),
                    value: ownerName,
                  },
                ].map(({ icon, label, value }, i, arr) => (
                  <div
                    key={label}
                    className={`flex items-center justify-between py-4 ${
                      i < arr.length - 1 ? "border-b border-gray-200" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 text-gray-500">
                      {icon}
                      <span className="text-sm">{label}:</span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      <bdi>{value ?? "-"}</bdi>
                    </span>
                  </div>
                ))}

                <div className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-3 text-gray-500">
                    <FiTag className="text-red-500 text-lg" />
                    <span className="text-sm">
                      {t("leadsB.detail.side.tags")}
                    </span>
                  </div>

                  <div className="flex gap-2 flex-wrap justify-end">
                    {tags.length > 0 ? (
                      tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="px-3 py-1 text-[10px] rounded-xl"
                          style={{
                            backgroundColor: `${tag.tagColor}20`,
                            color: tag.tagColor,
                            border: `1px solid ${tag.tagColor}40`,
                          }}
                        >
                          {tag.tagName}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">
                        {t("leadsB.detail.side.noTags")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="w-full col-span-4">
              <Tabs defaultValue="overview" dir={direction}>
                <TabsList>
                  <TabsTrigger value="overview">
                    {t("leadsB.detail.tabs.overview")}
                  </TabsTrigger>
                  <TabsTrigger value="notes">
                    {t("leadsB.detail.tabs.notes")}
                  </TabsTrigger>
                  <TabsTrigger value="activities">
                    {t("leadsB.detail.tabs.activities")}
                  </TabsTrigger>
                  <TabsTrigger value="custom-fields">
                    {t("leadsB.detail.tabs.customFields")}
                  </TabsTrigger>
                  <TabsTrigger value="tags">
                    {t("leadsB.detail.tabs.tags")}
                  </TabsTrigger>
                  {isLeadConverted && (
                    <TabsTrigger value="appointment">
                      {t("leadsB.detail.tabs.appointment")}
                    </TabsTrigger>
                  )}
                  {isLeadConverted && (
                    <TabsTrigger value="clinical-timeline">
                      {t("leadsB.detail.tabs.clinicalTimeline")}
                    </TabsTrigger>
                  )}
                  <TabsTrigger value="history">
                    {t("leadsB.detail.tabs.history")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <div className="text-gray-900 font-sans">
                    <h2 className="text-xl font-bold mb-6">
                      {t("leadsB.detail.tabs.overview")}
                    </h2>
                    <div className="grid grid-col-2 md:grid-cols-3 gap-x-10 mb-6">
                      <div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.firstName")}:
                          </span>
                          <span className="font-semibold capitalize">
                            {leadData?.firstName || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.phone")}:
                          </span>
                          <span className="font-semibold">
                            <bdi>{leadData?.phone || "-"}</bdi>
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.status")}:
                          </span>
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
                      <div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.lastName")}:
                          </span>
                          <span className="font-semibold capitalize">
                            {leadData?.lastName || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.address")}:
                          </span>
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
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.lifecycle")}:
                          </span>
                          <span className="font-semibold">
                            {enumLabel("lifecycle", leadData?.lifecycleStage) ||
                              "-"}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.email")}:
                          </span>
                          <span className="font-semibold">
                            <bdi>{leadData?.email || "-"}</bdi>
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.source")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.leadSourceName || "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold mb-4">
                      {t("leadsB.detail.overview.clinicalInfo")}
                    </h3>
                    <div className="grid grid-cols-3 gap-x-10">
                      <div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.leadType")}:
                          </span>
                          <span className="font-semibold">
                            {enumLabel("leadTypes", leadData?.leadType) || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.chiefComplaint")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.chiefComplaint || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.insuranceProvider")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.insuranceProviderName || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.preferredLanguage")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.preferredLanguage || "-"}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.gender")}:
                          </span>
                          <span className="font-semibold">
                            {enumLabel("genders", leadData?.gender) || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.specialtyInterest")}:
                          </span>
                          <span className="font-semibold">
                            {enumLabel(
                              "specialties",
                              leadData?.specialtyInterest
                            ) || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.policyNumber")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.insurancePolicyNumber || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.estTreatmentValue")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.estimatedTreatmentValue != null ? (
                              <bdi>{`SAR ${leadData.estimatedTreatmentValue.toLocaleString()}`}</bdi>
                            ) : (
                              "-"
                            )}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.dateOfBirth")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.dateOfBirth
                              ? new Date(
                                  leadData.dateOfBirth
                                ).toLocaleDateString(dateLocale(lang), {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "-"}
                            {leadData?.age != null && (
                              <span className="text-gray-600">
                                {" "}
                                ({t("leadsB.detail.overview.age")}:{" "}
                                <bdi>{leadData.age}</bdi>)
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-3">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.referringDoctor")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.referringDoctorName || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-300 py-4">
                          <span className="text-gray-500">
                            {t("leadsB.detail.overview.nationality")}:
                          </span>
                          <span className="font-semibold">
                            {leadData?.nationality || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes">
                  <LeadNotes leadId={id} />
                </TabsContent>

                <TabsContent value="activities">
                  <Activities id={id} />
                </TabsContent>

                <TabsContent value="custom-fields">
                  <CustomFields leadId={id} />
                </TabsContent>

                <TabsContent value="tags">
                  <LeadTags leadId={id} />
                </TabsContent>
                <TabsContent value="appointment">
                  <Appointment
                    leadId={id}
                    convertedAccountId={convertedAccountId}
                  />
                </TabsContent>

                <TabsContent value="history">
                  <History leadId={id} />
                </TabsContent>

                <TabsContent value="clinical-timeline">
                  <ClinicalTimeline leadId={id} />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {/* ── Convert Lead Dialog Content ── */}
        <DialogContent className="max-w-4xl outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{t("leadsB.detail.convertLead")}</h2>jfhk.
            </div>
          </DialogHeader>

          <div className="p-6 space-y-6">
            {/* What to create */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3">
                {t("leadsB.detail.convert.createFrom")}
              </p>
              <div className="flex flex-wrap gap-6">
                {[
                  {
                    key: "createContact",
                    label: t("leadsB.detail.convert.contact"),
                  },
                  {
                    key: "createAccount",
                    label: t("leadsB.detail.convert.account"),
                  },
                  { key: "createDeal", label: t("leadsB.detail.convert.deal") },
                  {
                    key: "createPatient",
                    label: t("leadsB.detail.convert.createPatient"),
                  },
                  {
                    key: "scheduleAppointment",
                    label: t("leadsB.detail.convert.scheduleAppointment"),
                  },
                ].map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 cursor-pointer text-sm text-gray-700"
                  >
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-red-500 cursor-pointer"
                      checked={convertForm[key]}
                      onChange={(e) =>
                        handleConvertFormChange(key, e.target.checked)
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Account section */}
            {convertForm.createAccount && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-gray-700 border-b pb-2">
                  {t("leadsB.detail.convert.accountDetails")}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {t("leadsB.detail.convert.newAccountName")}
                    </label>
                    <Input
                      placeholder={t(
                        "leadsB.detail.convert.newAccountPlaceholder"
                      )}
                      value={convertForm.newAccountName}
                      onChange={(e) =>
                        handleConvertFormChange(
                          "newAccountName",
                          e.target.value
                        )
                      }
                    />
                  </div>
                  <CustomSelect
                    label={t("leadsB.detail.convert.existingAccount")}
                    name="existingAccountId"
                    options={accountOptions}
                    value={convertForm.existingAccountId}
                    onChange={(val) =>
                      handleConvertFormChange("existingAccountId", val)
                    }
                  />
                </div>
              </div>
            )}

            {/* Deal section – shown only when createDeal is true */}
            {convertForm.createDeal && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-gray-700 border-b pb-2">
                  {t("leadsB.detail.convert.dealDetails")}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {t("leadsB.detail.convert.dealName")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder={t(
                        "leadsB.detail.convert.dealNamePlaceholder"
                      )}
                      value={convertForm.dealName}
                      onChange={(e) =>
                        handleConvertFormChange("dealName", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {t("leadsB.detail.convert.dealAmount")}
                    </label>
                    <div className="flex">
                      <span className="flex items-center px-3 border border-e-0 rounded-s-md bg-gray-100 text-gray-600 text-sm">
                        SAR
                      </span>
                      <Input
                        type="number"
                        placeholder="0.00"
                        className="rounded-s-none"
                        value={convertForm.dealAmount}
                        onChange={(e) =>
                          handleConvertFormChange("dealAmount", e.target.value)
                        }
                      />
                    </div>
                  </div>
                  <CustomSelect
                    label={t("leadsB.detail.convert.pipeline")}
                    name="pipelineId"
                    options={pipelineOptions}
                    value={convertForm.pipelineId}
                    onChange={(val) => {
                      handleConvertFormChange("pipelineId", val);
                      handleConvertFormChange("dealStageId", ""); // reset stage
                    }}
                  />
                  <CustomSelect
                    label={t("leadsB.detail.convert.dealStage")}
                    name="dealStageId"
                    options={dealStageOptions}
                    value={convertForm.dealStageId}
                    onChange={(val) =>
                      handleConvertFormChange("dealStageId", val)
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t p-4">
            <div className="w-full flex justify-center gap-3">
              <DialogClose asChild>
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={handleConvertSubmit}
                disabled={isConverting}
              >
                {isConverting
                  ? t("leadsB.detail.convert.converting")
                  : t("leadsB.detail.convertLead")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeadDetailPage;
