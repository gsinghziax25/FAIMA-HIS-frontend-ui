"use client";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { useState } from "react";
import { FiDownload } from "react-icons/fi";
import { GoPlus } from "react-icons/go";
import { RxExit } from "react-icons/rx";
import ImportLeadDialog from "./components/ImportLeadDialog";

const LeadLayout = ({ children }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useT("crm");

  const [importOpen, setImportOpen] = useState(false);

  const hideLayoutRoutes = [
    "/crm/dashboard/leads/create-lead",
    "/crm/dashboard/leads/facebook",
    "/crm/dashboard/leads/instagram",
  ];

  const isDynamicLeadId =
    pathname.startsWith("/crm/dashboard/leads/") &&
    ![
      "/crm/dashboard/leads",
      "/crm/dashboard/leads/kanban",
      "/crm/dashboard/leads/allLeads",
      "/crm/dashboard/leads/facebook",
      "/crm/dashboard/leads/instagram",
    ].includes(pathname) &&
    pathname.split("/").length === 5;

  const isConvertLead =
    pathname.startsWith("/crm/dashboard/leads/convert/") &&
    pathname.split("/").length === 6;

  const isFacebookOrInstagram =
    pathname.startsWith("/crm/dashboard/leads/facebook") ||
    pathname.startsWith("/crm/dashboard/leads/instagram");

  const hideLayout =
    hideLayoutRoutes.includes(pathname) ||
    isDynamicLeadId ||
    isConvertLead ||
    isFacebookOrInstagram;

  if (hideLayout) {
    return children;
  }

  const TABS = [
    { label: t("leadsD.layout.list"), href: "/crm/dashboard/leads/allLeads" },
    { label: t("leadsD.layout.kanban"), href: "/crm/dashboard/leads/kanban" },
  ];

  const showImportButton = pathname === "/crm/dashboard/leads";

  return (
    <div className="p-2 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-2xl font-semibold text-gray-700">{t("leadsD.layout.title")}</p>

        <div className="flex gap-3">
          <Button
            variant="danger"
            onClick={() => router.push("/crm/dashboard/leads/create-lead")}
          >
            <GoPlus size={16} />
            <span>{t("leadsD.layout.newLead")}</span>
          </Button>

          {/* {showImportButton && (
            <Button
              variant="outline"
              className="border-gray-300"
              onClick={() => setImportOpen(true)}
            >
              <FiDownload size={16} />
              <span>Import</span>
            </Button>
          )} */}

          <Button
            variant="outline"
            className="border-gray-300"
            onClick={() => router.push("/crm/dashboard")}
          >
            <RxExit size={16} className="rtl:-scale-x-100" />
            <span>{t("leadsD.layout.exit")}</span>
          </Button>
        </div>
      </div>

      {/* ── Nav Tabs ── */}
      <div className="border-b border-gray-200 mb-2">
        <div className="flex gap-6 px-4">
          {TABS.map((tab) => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`pb-2 text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "text-red-500 border-b-2 border-red-500"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Page Content ── */}
      {children}

      <ImportLeadDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
};

export default LeadLayout;
