"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GoPlus } from "react-icons/go";
import { RxExit } from "react-icons/rx";
import { useT } from "@/lib/i18n/useT";

const ReportsLayout = ({ children }) => {
    const pathname = usePathname();
    const t = useT("crm");
    const router = useRouter();

    const TABS = [
    { label: t("reports.layout.tabLeads"), href: "/crm/dashboard/reports/leads" },
    { label: t("reports.layout.tabSales"), href: "/crm/dashboard/reports/sales" },
    { label: t("reports.layout.tabActivities"), href: "/crm/dashboard/reports/activities" },
];

    return (
        <div className="w-full p-2">
            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-6">
                <p className="text-2xl font-semibold text-gray-700">{t("reports.layout.title")}</p>
                <div className="flex gap-3">
                    {/* <Button variant="danger" onClick={() => router.push("/crm/dashboard/activities/create")}>
                        <GoPlus size={16} />
                        <span>{t("reports.layout.newActivity")}</span>
                    </Button> */}
                    <Button variant="outline" className="border-gray-300" onClick={() => router.push("/crm/dashboard")}>
                        <RxExit size={16} className="rtl:rotate-180" />
                        <span>{t("reports.layout.exit")}</span>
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
                                className={`pb-2 text-sm font-medium transition-all whitespace-nowrap ${isActive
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
        </div>
    );
};

export default ReportsLayout;