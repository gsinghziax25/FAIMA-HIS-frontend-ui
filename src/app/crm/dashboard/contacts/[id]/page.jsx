"use client";
import { useRouter } from "next/navigation";
import React, { use } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiMail, FiPhone, FiSmartphone } from "react-icons/fi";
import { RiUser3Line } from "react-icons/ri";
import { MdOutlineCalendarToday } from "react-icons/md";
import { HiOutlineChartBar } from "react-icons/hi";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/tabs";
import { useContactByIdQuery } from "@/features/api/contactApi";
import Activities from "../../leads/[id]/components/Activities";
import { useGetUserByIdQuery } from "@/features/api/authApi";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const ContactDetail = ({ params }) => {
  const { id } = use(params);
  const router = useRouter();
  const t = useT("crm");
  const { direction } = useDirection();
  const { date } = useLocaleFormat();

  const { data, isLoading } = useContactByIdQuery({ id });
  const contact = data?.data;

  const ownerId = contact?.ownerId;

  const { data: ownerData } = useGetUserByIdQuery(ownerId, { skip: !ownerId });
  const ownerName =
    ownerData?.data?.firstname + " " + ownerData?.data?.lastname || t("contacts.detail.unknown");

  // Loading UI
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-75">
        <div className="animate-spin h-8 w-8 border-b-2 border-red-500 rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="p-2">
      {/* Back */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => router.back()}
          className="text-md text-gray-600 cursor-pointer flex items-center gap-1"
        >
          <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" /> {t("common.back")}
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">{t("contacts.detail.title")}</h1>

      <div className="w-full border-2 border-[#648096] rounded-lg overflow-hidden min-h-96">
        {/* Header */}
        <div className="bg-[#446986] p-6">
          <div className="flex items-center justify-between text-white">
            <div className="flex gap-4 items-center flex-wrap">
              <h2 className="text-2xl">
                {contact?.fullName ||
                  `${contact?.firstName || ""} ${contact?.lastName || ""}`}
              </h2>
              <div className="h-5 w-[0.5px] bg-gray-400 hidden sm:block"></div>
              <p className="text-sm">{t("contacts.detail.score")}: <bdi>87</bdi></p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 p-4">
          {/* LEFT CARD */}
          <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden lg:col-span-1">
            <div className="bg-[#18354A] text-white px-5 py-4 font-semibold text-lg">
              {t("contacts.detail.contactInformation")}
            </div>

            <div className="px-5">
              {/* Email */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiMail className="text-red-500" />
                  <span>{t("contacts.detail.email")}:</span>
                </div>
                <span className="truncate ms-2 text-gray-700">
                  <bdi>{contact?.email || "-"}</bdi>
                </span>
              </div>

              {/* Phone */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiPhone className="text-red-500" />
                  <span>{t("contacts.detail.phone")}:</span>
                </div>
                <span className="text-gray-700"><bdi>{contact?.phone || "-"}</bdi></span>
              </div>

              {/* Account */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiSmartphone className="text-red-500" />
                  <span>{t("contacts.detail.account")}:</span>
                </div>
                <span className="text-gray-700">
                  {contact?.accountName || "-"}
                </span>
              </div>

              {/* Job Title */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiSmartphone className="text-red-500" />
                  <span>{t("contacts.detail.jobTitle")}:</span>
                </div>
                <span className="text-gray-700">
                  {contact?.jobTitle || "-"}
                </span>
              </div>

              {/* Department */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <HiOutlineChartBar className="text-red-500" />
                  <span>{t("contacts.detail.department")}:</span>
                </div>
                <span className="text-gray-700">
                  {contact?.department || "-"}
                </span>
              </div>

              {/* Created */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <MdOutlineCalendarToday className="text-red-500" />
                  <span>{t("contacts.detail.created")}:</span>
                </div>
                <span className="text-gray-700">
                  {contact?.createdOn
                    ? date(contact.createdOn)
                    : "-"}
                </span>
              </div>

              {/* Owner */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <RiUser3Line className="text-red-500" />
                  <span>{t("contacts.detail.owner")}:</span>
                </div>
                <span className="text-gray-700">{ownerName || t("contacts.detail.na")}</span>
              </div>
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="w-full lg:col-span-4">
            <Tabs defaultValue="overview" dir={direction}>
              <TabsList>
                <TabsTrigger value="overview">{t("contacts.detail.tabOverview")}</TabsTrigger>
                <TabsTrigger value="activities">{t("contacts.detail.tabActivities")}</TabsTrigger>
              </TabsList>

              {/* OVERVIEW */}
              <TabsContent value="overview">
                <h2 className="text-xl font-bold mb-6">{t("contacts.detail.tabOverview")}</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Column 1 */}
                  <div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.firstName")}:</span>
                      <span className="capitalize">
                        {contact?.firstName || "-"}
                      </span>
                    </div>

                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.phone")}:</span>
                      <span><bdi>{contact?.phone || "-"}</bdi></span>
                    </div>

                    {/* <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-600'>LinkedIn:</span>
                                            <a
                                                href={contact?.linkedInUrl ? `https://${contact.linkedInUrl}` : "#"}
                                                className="text-blue-500"
                                            >
                                                {contact?.linkedInUrl || "-"}
                                            </a>
                                        </div> */}
                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.linkedIn")}:</span>

                      {contact?.linkedInUrl ? (
                        <a
                          href={`${contact.linkedInUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500"
                        >
                          {t("contacts.detail.viewProfile")}
                        </a>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                  </div>

                  {/* Column 2 */}
                  <div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.lastName")}:</span>
                      <span className="capitalize">
                        {contact?.lastName || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.lifecycle")}:</span>
                      <span>
                        {contact?.lifecycleStage
                          ? t(`contacts.lifecycle.${keySlug(contact.lifecycleStage)}`, { defaultValue: contact.lifecycleStage })
                          : "-"}
                      </span>
                    </div>
                  </div>

                  {/* Column 3 */}
                  <div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.email")}:</span>
                      <span><bdi>{contact?.email || "-"}</bdi></span>
                    </div>

                    <div className="flex justify-between border-b py-4">
                      <span className="text-gray-600">{t("contacts.detail.department")}:</span>
                      <span>{contact?.department || "-"}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ACTIVITIES */}
              <TabsContent value="activities">
                {/* <ContactActivities id={id} /> */}
                <Activities id={id} relatedToType="Contact" />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactDetail;
