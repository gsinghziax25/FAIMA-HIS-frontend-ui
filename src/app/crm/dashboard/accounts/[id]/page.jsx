"use client";
import { useRouter } from "next/navigation";
import React, { use } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiMail, FiPhone, FiSmartphone } from "react-icons/fi";
import { RiUser3Line } from "react-icons/ri";
import { HiOutlineChartBar } from "react-icons/hi";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/tabs";
import { useAccountByIdQuery } from "@/features/api/crmApi";
import Activities from "../../leads/[id]/components/Activities";
import AccountDeal from "./components/AccountDeal";
import AccountContact from "./components/AccountContact";
import { useGetUserByIdQuery } from "@/features/api/authApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useDirection } from "@/context/DirectionContext";

const AccountDetail = ({ params }) => {
  const { id } = use(params);
  const t = useT("crm");
  const { direction } = useDirection();
  const enumLabel = (group, value) =>
    value ? t(`accounts.${group}.${keySlug(value)}`, { defaultValue: value }) : value;
  const router = useRouter();

  const { data: accounData, isLoading: isLoadingAccount } = useAccountByIdQuery(
    { id }
  );
  const account = accounData?.data;

  const ownerId = account?.ownerId;

  const { data: ownerData } = useGetUserByIdQuery(ownerId, { skip: !ownerId });
  const ownerName =
    ownerData?.data?.firstname + " " + ownerData?.data?.lastname || t("accounts.detail.unknown");

  // Loading UI
  if (isLoadingAccount) {
    return (
      <div className="flex items-center justify-center h-100">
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

      <h1 className="text-2xl font-semibold mb-4">{t("accounts.detail.title")}</h1>

      <div className="w-full border-2 border-[#648096] rounded-lg overflow-hidden min-h-96">
        {/* Header */}
        <div className="bg-[#446986] p-6">
          <div className="flex items-center justify-between text-white">
            <div className="flex gap-4 items-center flex-wrap">
              <h2 className="text-2xl capitalize">
                {account?.accountName || "-"}
              </h2>
              <div className="h-5 w-[0.5px] bg-gray-400 hidden sm:block"></div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 p-4">
          {/* Left Card */}
          <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden lg:col-span-1">
            <div className="bg-[#18354A] text-white px-5 py-4 font-semibold text-lg">
              {t("accounts.detail.infoTitle")}
            </div>

            <div className="px-5">
              {/* Industry */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiMail className="text-red-500" />
                  <span>{t("accounts.detail.industry")}:</span>
                </div>
                <span>{enumLabel("industry", account?.industry) || "-"}</span>
              </div>

              {/* Type */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiMail className="text-red-500" />
                  <span>{t("accounts.detail.type")}:</span>
                </div>
                <span>{enumLabel("type", account?.accountType) || "-"}</span>
              </div>

              {/* Revenue */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiMail className="text-red-500" />
                  <span>{t("accounts.detail.revenue")}:</span>
                </div>
                <span><bdi>SAR {account?.annualRevenue || 0}</bdi></span>
              </div>

              {/* Employees */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiSmartphone className="text-red-500" />
                  <span>{t("accounts.detail.employees")}:</span>
                </div>
                <span><bdi>{account?.numberOfEmployees || 0}</bdi></span>
              </div>

              {/* Phone */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <FiPhone className="text-red-500" />
                  <span>{t("accounts.detail.phone")}:</span>
                </div>
                <span>{account?.phone ? <bdi>{account.phone}</bdi> : "-"}</span>
              </div>

              {/* Website */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <HiOutlineChartBar className="text-red-500" />
                  <span>{t("accounts.detail.website")}:</span>
                </div>
                <span>{account?.website ? <bdi>{account.website}</bdi> : "-"}</span>
              </div>

              {/* Owner */}
              <div className="flex justify-between py-4 border-b">
                <div className="flex gap-3 text-gray-500">
                  <RiUser3Line className="text-red-500" />
                  <span>{t("accounts.detail.owner")}:</span>
                </div>
                <span>{ownerName || t("accounts.detail.notAvailable")}</span>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="w-full lg:col-span-4">
            <Tabs defaultValue="overview" dir={direction}>
              <TabsList>
                <TabsTrigger value="overview">{t("accounts.detail.tabs.overview")}</TabsTrigger>
                <TabsTrigger value="contact">{t("accounts.detail.tabs.contacts")}</TabsTrigger>
                <TabsTrigger value="activity">{t("accounts.detail.tabs.activity")}</TabsTrigger>
                <TabsTrigger value="deal">{t("accounts.detail.tabs.deals")}</TabsTrigger>
              </TabsList>

              {/* OVERVIEW */}
              <TabsContent value="overview">
                <h2 className="text-xl font-bold mb-6">{t("accounts.detail.tabs.overview")}</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Column 1 */}
                  <div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-sm text-gray-500">
                        {t("accounts.detail.accountName")}:
                      </span>
                      <span>{account?.accountName}</span>
                    </div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-sm text-gray-500">{t("accounts.detail.employees")}:</span>
                      <span><bdi>{account?.numberOfEmployees}</bdi></span>
                    </div>
                  </div>

                  {/* Column 2 */}
                  <div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-sm text-gray-500">{t("accounts.detail.industry")}:</span>
                      <span>{enumLabel("industry", account?.industry)}</span>
                    </div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-sm text-gray-500">{t("accounts.detail.website")}:</span>
                      <a
                        href={`https://${account?.website}`}
                        className="text-blue-500"
                      >
                        <bdi>{account?.website}</bdi>
                      </a>
                    </div>
                  </div>

                  {/* Column 3 */}
                  <div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-sm text-gray-500">{t("accounts.detail.annualRev")}:</span>
                      <span><bdi>SAR {account?.annualRevenue}</bdi></span>
                    </div>
                    <div className="flex justify-between border-b py-4">
                      <span className="text-sm text-gray-500">{t("accounts.detail.address")}:</span>
                      <span>
                        {account?.addressLine1}, {account?.city},{" "}
                        {account?.country}
                      </span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* CONTACT */}
              <TabsContent value="contact">
                <AccountContact accountId={id} />
              </TabsContent>

              <TabsContent value="activity">
                <Activities id={id} relatedToType="Account" />
              </TabsContent>

              {/* DEAL */}
              <TabsContent value="deal">
                {/* <h2 className="text-xl font-semibold mb-4">Deals</h2>

                                <div className="bg-gray-100 rounded-lg p-4">
                                    <span>No deals available</span>
                                </div> */}
                <AccountDeal accountId={id} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountDetail;
