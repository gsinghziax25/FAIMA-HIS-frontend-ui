"use client";
import React from "react";
import StatCard from "./components/StatCard";
import {
  Users,
  TrendingUp,
  Megaphone,
  Link,
  ClipboardList,
} from "lucide-react";
import TopLeadsCard from "../components/TopLeadsCard";
import ActivitiesCard from "../components/ActivitiesCard";
import { Button } from "@/components/ui/button";
import { GoPlus } from "react-icons/go";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { useDashboardMetricsQuery } from "@/features/api/crmApi";
import { useActivitiesQuery } from "@/features/api/activityApi";
import { useRouter } from "next/navigation";
import MonthlyTrendChart from "./components/MonthlyTrendChart";
import LeadSource from "./components/LeadSource";
import AgentPerformance from "./components/AgentPerformance";
import TopReferringDoctors from "./components/Topreferringdoctors";
import RecentCampaignsCard from "../components/RecentCampaignsCard";
import LeadFunnelUI from "./components/LeadFunnelChart";
import SummaryCard from "./components/SummaryCard";
import PipelineStage from "./components/PipelineStage";
import { LuSpline } from "react-icons/lu";

const translations = {
  en: {
    welcomeBack: "Welcome Back! Admin",
    newLead: "New Lead",
    // newDeal: "New Deal",
    logCall: "Log Call",
    reports: "Reports",
    addActivity: "Add Activity",
  },
  ar: {
    welcomeBack: "مرحبًا بعودتك! المشرف",
    newLead: "عميل جديد",
    // newDeal: "صفقة جديدة",
    logCall: "تسجيل مكالمة",
    reports: "التقارير",
    addActivity: "إضافة نشاط",
  },
};

const CRMDashboard = () => {
  const today = new Date();
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  const { data: activity } = useActivitiesQuery();
  const activityData = activity?.data || [];

  const getTodayActivityCount = (activities) => {
    const today = new Date();

    return activities.filter((item) => {
      const dueDate = new Date(item.dueDate);
      return (
        dueDate.getDate() === today.getDate() &&
        dueDate.getMonth() === today.getMonth() &&
        dueDate.getFullYear() === today.getFullYear()
      );
    }).length;
  };

  const todayCount = getTodayActivityCount(activityData);

  const getUserData = () => {
    try {
      const raw = localStorage.getItem("hisuser");
      if (!raw) return {};

      const parsed = JSON.parse(raw);
      const user = parsed?.userData?.user || {};

      return {
        tenantId: user.tenantId || "",
        entityId: user.selectedEntityId || "",
        ownerId: user.id || user.nameid || "",
        ownerName: user.userName || user.firstname || "",
        userId: user.id || user.nameid || "",
      };
    } catch {
      return {};
    }
  };

  const { tenantId, entityId } = getUserData();

  const { data, isLoading } = useDashboardMetricsQuery(
    { tenantId, entityId },
    {
      skip: !tenantId || !entityId,
    }
  );
  const metrics = data?.data;
  const lifecycleFunnel = metrics?.lifecycleFunnel || [];
  const pipelineByStage = metrics?.pipelineByStage || [];
  const bySource = metrics?.bySource || [];
  const monthlyTrend = metrics?.monthlyTrend || [];
  const agentPerformance = metrics?.agentPerformance || [];
  const topReferringDoctors = metrics?.topReferringDoctors || [];

  // console.log("pipelineByStage", pipelineByStage)

  const formattedDate = today.toLocaleDateString(dateLocale(lang), {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <div className="w-full P-2 md:p-4">
      <h1 className="text-md text-gray-500">{formattedDate}</h1>
      <p className="text-3xl font-medium text-gray-700">
        {t("dashboardHome.welcomeBack")}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Megaphone}
          iconBg="bg-blue-500"
          borderColor="border-blue-500"
          label={t("dashboardHome.stats.activeCampaigns")}
          value={metrics?.activeCampaigns ?? 0}
        />

        <StatCard
          icon={Users}
          iconBg="bg-emerald-500"
          borderColor="border-emerald-500"
          label={t("dashboardHome.stats.totalLeads")}
          value={metrics?.totalLeads ?? 0}
        />

        <StatCard
          icon={Link}
          iconBg="bg-violet-500"
          borderColor="border-violet-500"
          label={t("dashboardHome.stats.connectedAccounts")}
          value={metrics?.connectedAccounts ?? 0}
        />

        <StatCard
          icon={TrendingUp}
          iconBg="bg-teal-500"
          borderColor="border-teal-500"
          label={t("dashboardHome.stats.newThisMonth")}
          value={metrics?.newLeadsThisMonth ?? 0}
        />

        <StatCard
          icon={LuSpline}
          iconBg="bg-amber-500"
          borderColor="border-amber-500"
          label={{ en: "Pipeline Value", ar: "قيمة خط المبيعات" }}
          value={`SAR ${Number(metrics?.totalPipelineValue ?? 0).toLocaleString(
            "en-US"
          )}`}
        />

        <StatCard
          icon={ClipboardList}
          iconBg="bg-indigo-500"
          borderColor="border-indigo-500"
          label={{ en: "Open Deals", ar: "الصفقات المفتوحة" }}
          value={metrics?.openDeals ?? 0}
        />

        <StatCard
          icon={Users}
          iconBg="bg-sky-500"
          borderColor="border-sky-500"
          label={{ en: "Converted Leads", ar: "العملاء المحتملون المحولون" }}
          value={metrics?.convertedLeads ?? 0}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-baseline">
        <div className="col-span-3">
          <MonthlyTrendChart data={monthlyTrend} />
        </div>
        <div className="col-span-2">
          <LeadSource data={bySource} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
        <AgentPerformance data={agentPerformance} />
        <TopReferringDoctors data={topReferringDoctors} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-8 gap-6 mt-10">
        <div className="col-span-1 min-w-0 lg:col-span-3 flex">
          <LeadFunnelUI value={lifecycleFunnel} />
        </div>

        <div className="col-span-1 min-w-0 lg:col-span-3 flex">
          <PipelineStage value={pipelineByStage} />
        </div>

        <div className="col-span-1 min-w-0 lg:col-span-2 flex">
          <SummaryCard
            todayCount={todayCount}
            openDeals={metrics?.openDeals ?? 0}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-10">
        <RecentCampaignsCard
          campaigns={metrics?.recentCampaigns ?? []}
          isLoading={isLoading}
        />
        <TopLeadsCard />
        <ActivitiesCard />
      </div>
    </div>
  );
};

export default CRMDashboard;
