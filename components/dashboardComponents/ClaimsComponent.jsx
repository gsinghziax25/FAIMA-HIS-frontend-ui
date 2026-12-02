import React from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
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

const ClaimsComponent = () => {
  const t = useT("dashboard");
  const tStatus = (status) =>
    t(`dashboardComponentsC.claims.status.${keySlug(status)}`, {
      defaultValue: status,
    });
  const tMonth = (month) =>
    t(`dashboardComponentsC.months.${keySlug(month)}`, { defaultValue: month });
  // Calculate percentages for donut chart
  const total = claimData.length;
  const approved = claimData.filter((c) => c.status === "Approved").length;
  const pending = claimData.filter((c) => c.status === "Pending").length;
  const rejected = claimData.filter((c) => c.status === "Rejected").length;
  const filled = approved + pending + rejected;
  const fallback = total - filled;

  const donutData = [
    { name: "Approved", label: tStatus("Approved"), value: approved },
    { name: "Pending", label: tStatus("Pending"), value: pending },
    { name: "Rejected", label: tStatus("Rejected"), value: rejected },
  ];
  if (fallback > 0)
    donutData.push({
      name: "Remaining",
      label: t("dashboardComponentsC.claims.remaining"),
      value: fallback,
    });

  const columns = [
    { header: t("dashboardComponentsC.claims.cols.claimNo"), accessor: "claimNo" },
    { header: t("dashboardComponentsC.claims.cols.patientName"), accessor: "patient" },
    { header: t("dashboardComponentsC.claims.cols.provider"), accessor: "provider" },
    { header: t("dashboardComponentsC.claims.cols.amount"), accessor: "amount" },
    {
      header: t("dashboardComponentsC.shared.status"),
      accessor: "status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full font-semibold ${statusColors[row.status]}`}
        >
          {tStatus(row.status)}
        </span>
      ),
    },
    {
      header: t("dashboardComponentsC.shared.action"),
      accessor: "action",
      render: (row) => {
        if (row.status === "Rejected")
          return (
            <button className="px-3 py-1 rounded bg-red-600 text-white">
              {t("dashboardComponentsC.claims.details")}
            </button>
          );
        if (row.status === "Pending")
          return (
            <button className="px-3 py-1 rounded bg-yellow-300 text-black">
              {t("dashboardComponentsC.claims.verify")}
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

  // Monthly claim trends
  const monthlyTrends = [
    { month: "Jan", claims: 70 },
    { month: "Feb", claims: 95 },
    { month: "Mar", claims: 85 },
    { month: "Apr", claims: 125 },
    { month: "May", claims: 120 },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsC.shared.welcomeBack")}
      </h2>

      <StatsGrid
        cards={[
          { icon: GiDiploma, title: t("dashboardComponentsC.claims.stats.total"), value: 100 },
          {
            icon: MdOutlineManageAccounts,
            title: t("dashboardComponentsC.claims.stats.pending"),
            value: 100,
          },
          { icon: GiDiploma, title: t("dashboardComponentsC.claims.stats.approved"), value: 12 },
          { icon: GoUnverified, title: t("dashboardComponentsC.claims.stats.rejected"), value: 32 },
          {
            icon: GiTakeMyMoney,
            title: t("dashboardComponentsC.claims.stats.totalValue"),
            value: `$255.00`,
          },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Claims Table */}
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">{t("dashboardComponentsC.claims.activeClaims")}</h3>
          <div className="overflow-x-auto">
            <DataTable columns={columns} data={claimData} />
          </div>
        </div>

        {/* Donut Chart */}
        <div className="w-full xl:w-1/3 flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsC.claims.insuranceAnalytics")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full h-94 mt-5">
            <p>{t("dashboardComponentsC.claims.claimsByStatus")}</p>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  label={(entry) => entry.name} // shows the (translated) name on the slice itself
                >
                  {donutData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={donutColors[entry.name] || donutColors.Fallback}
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
        {/* Workflow Timeline */}
        <div className="w-full flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsC.claims.valueOverTime")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full space-y-4 overflow-x-auto">
            <div className="relative flex flex-col items-start ms-4 me-5">
              <div className=" w-full ">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={monthlyTrends}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <XAxis dataKey="month" tickFormatter={tMonth} />
                    <YAxis />
                    <Tooltip labelFormatter={tMonth} />
                    <Line
                      type="monotone"
                      dataKey="claims"
                      name={t("dashboardComponentsC.claims.claimsSeries")}
                      stroke="#ef4444"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Test Queue Table */}
        <div className="w-full">
          <h3 className="font-semibold text-lg mb-4">
            {t("dashboardComponentsC.claims.topDepartments")}
          </h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md space-y-4">
            {[
              { name: "Neurology", value: 80 },
              { name: "Surgery", value: 65 },
              { name: "Cardiology", value: 90 },
              { name: "Orthopedics", value: 70 },
              { name: "Radiology", value: 50 },
            ].map((dept, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between text-sm font-medium">
                  <span>{dept.name}</span>
                  <bdi>{dept.value}%</bdi>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded-full">
                  <div
                    className="h-4 rounded-full"
                    style={{
                      width: `${dept.value}%`,
                      backgroundColor: "#436885",
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimsComponent;
