import React from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { MdOutlineManageAccounts } from "react-icons/md";
import { GiDiploma, GiTakeMyMoney } from "react-icons/gi";
import { GoUnverified } from "react-icons/go";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  XAxis,
  YAxis,
  Legend,
  Line,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const claimData = [
  {
    claimNo: "C-101",
    patient: "John Doe",
    provider: "ABC Insurance",
    amount: 200,
    status: "Pending",
  },
  {
    claimNo: "C-102",
    patient: "Jane Roe",
    provider: "XYZ Insurance",
    amount: 500,
    status: "Approved",
  },
  {
    claimNo: "C-103",
    patient: "Ali Khan",
    provider: "ABC Insurance",
    amount: 300,
    status: "Rejected",
  },
  {
    claimNo: "C-104",
    patient: "Sara Lee",
    provider: "XYZ Insurance",
    amount: 450,
    status: "Pending",
  },
  {
    claimNo: "C-101",
    patient: "John Doe",
    provider: "ABC Insurance",
    amount: 200,
    status: "Pending",
  },
  {
    claimNo: "C-102",
    patient: "Jane Roe",
    provider: "XYZ Insurance",
    amount: 500,
    status: "Approved",
  },
  {
    claimNo: "C-103",
    patient: "Ali Khan",
    provider: "ABC Insurance",
    amount: 300,
    status: "Rejected",
  },
  {
    claimNo: "C-104",
    patient: "Sara Lee",
    provider: "XYZ Insurance",
    amount: 450,
    status: "Pending",
  },
  {
    claimNo: "C-101",
    patient: "John Doe",
    provider: "ABC Insurance",
    amount: 200,
    status: "Pending",
  },
  {
    claimNo: "C-102",
    patient: "Jane Roe",
    provider: "XYZ Insurance",
    amount: 500,
    status: "Approved",
  },
  {
    claimNo: "C-103",
    patient: "Ali Khan",
    provider: "ABC Insurance",
    amount: 300,
    status: "Rejected",
  },
  {
    claimNo: "C-104",
    patient: "Sara Lee",
    provider: "XYZ Insurance",
    amount: 450,
    status: "Pending",
  },
];

const statusColors = {
  Approved: "text-green-600 bg-green-100",
  Pending: "text-yellow-600 bg-yellow-100",
  Rejected: "text-red-600 bg-red-100",
};

const donutColors = {
  Approved: "#22c55e", // green
  Pending: "#eab308", // yellow
  Rejected: "#ef4444", // red
  Fallback: "#d1d5db", // gray
};

const InsuranceComponent = () => {
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const statusLabel = (status) =>
    t(`dashboardComponentsB.insurance.status.${keySlug(status)}`, { defaultValue: status });
  // Short Gregorian month names in the UI language (chart categories are display-only).
  const monthLabel = (monthIndex) =>
    new Date(2025, monthIndex, 1).toLocaleDateString(dateLocale(lang), {
      month: "short",
    });
  // Calculate percentages for donut chart
  const total = claimData.length;
  const approved = claimData.filter((c) => c.status === "Approved").length;
  const pending = claimData.filter((c) => c.status === "Pending").length;
  const rejected = claimData.filter((c) => c.status === "Rejected").length;
  const filled = approved + pending + rejected;
  const fallback = total - filled;

  const donutData = [
    { key: "Approved", name: statusLabel("Approved"), value: approved },
    { key: "Pending", name: statusLabel("Pending"), value: pending },
    { key: "Rejected", name: statusLabel("Rejected"), value: rejected },
  ];
  if (fallback > 0)
    donutData.push({
      key: "Remaining",
      name: t("dashboardComponentsB.insurance.status.remaining"),
      value: fallback,
    });

  const columns = [
    { header: t("dashboardComponentsB.insurance.columns.claimNo"), accessor: "claimNo" },
    { header: t("dashboardComponentsB.insurance.columns.patientName"), accessor: "patient" },
    { header: t("dashboardComponentsB.insurance.columns.provider"), accessor: "provider" },
    { header: t("dashboardComponentsB.insurance.columns.amount"), accessor: "amount" },
    {
      header: t("dashboardComponentsB.insurance.columns.status"),
      accessor: "status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full font-semibold ${statusColors[row.status]}`}
        >
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      header: t("dashboardComponentsB.insurance.columns.action"),
      accessor: "action",
      render: (row) => {
        if (row.status === "Rejected")
          return (
            <button className="px-3 py-1 rounded bg-red-600 text-white">
              {t("dashboardComponentsB.insurance.actions.details")}
            </button>
          );
        if (row.status === "Pending")
          return (
            <button className="px-3 py-1 rounded bg-yellow-300 text-black">
              {t("dashboardComponentsB.insurance.actions.verify")}
            </button>
          );
        if (row.status === "Approved")
          return (
            <button className="px-3 py-1 rounded bg-green-600 text-white">
              {t("common.view")}
            </button>
          );
        return null;
      },
    },
  ];
  // Top 5 Providers claims
  const providerData = [
    { month: monthLabel(0), ICICI: 30, "Star Health": 20, HDFC: 25 },
    { month: monthLabel(1), ICICI: 40, "Star Health": 25, HDFC: 30 },
    { month: monthLabel(2), ICICI: 35, "Star Health": 30, HDFC: 28 },
    { month: monthLabel(3), ICICI: 50, "Star Health": 35, HDFC: 40 },
    { month: monthLabel(4), ICICI: 45, "Star Health": 40, HDFC: 38 },
  ];

  // Monthly claim trends
  const monthlyTrends = [
    { month: monthLabel(0), claims: 70 },
    { month: monthLabel(1), claims: 95 },
    { month: monthLabel(2), claims: 85 },
    { month: monthLabel(3), claims: 125 },
    { month: monthLabel(4), claims: 120 },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsB.insurance.welcome")}
      </h2>

      <StatsGrid
        cards={[
          {
            icon: MdOutlineManageAccounts,
            title: t("dashboardComponentsB.insurance.cards.pendingClaims"),
            value: 100,
          },
          { icon: GiDiploma, title: t("dashboardComponentsB.insurance.cards.approvedToday"), value: 12 },
          { icon: GoUnverified, title: t("dashboardComponentsB.insurance.cards.rejectedClaims"), value: 32 },
          {
            icon: GiTakeMyMoney,
            title: t("dashboardComponentsB.insurance.cards.totalClaimValue"),
            value: `$255.00`,
          },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Claims Table */}
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsB.insurance.activeClaims")}
          </h3>
          <div className="overflow-x-auto">
            <DataTable columns={columns} data={claimData} />
          </div>
        </div>

        {/* Donut Chart */}
        <div className="w-full xl:w-1/3 flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsB.insurance.analytics.title")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full h-94 mt-5">
            <p>{t("dashboardComponentsB.insurance.analytics.claimsByStatus")}</p>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  label={(entry) => entry.name} // shows the name on the slice itself
                >
                  {donutData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={donutColors[entry.key] || donutColors.Fallback}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => {
                    const percent = ((value / total) * 100).toFixed(1);
                    return [`${value} (${percent}%)`, name];
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Test Queue Table */}
        <div className="w-full ">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsB.insurance.topProviders")}
          </h3>
          <div className="overflow-x-auto">
            <div className="overflow-x-auto bg-white p-4 sm:p-5 rounded-xl shadow-md">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={providerData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ICICI"
                    stroke="#22c55e"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="Star Health"
                    stroke="#facc15"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="HDFC"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Workflow Timeline */}
        <div className="w-full flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsB.insurance.monthlyTrends")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full space-y-4 overflow-x-auto">
            <div className="relative flex flex-col items-start ms-4 me-5">
              <div className=" w-full ">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={monthlyTrends}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="claims"
                      name={t("dashboardComponentsB.insurance.claimsSeries")}
                      stroke="#ef4444"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceComponent;
