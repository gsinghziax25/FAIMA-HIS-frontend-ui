import React, { useState } from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiTakeMyMoney } from "react-icons/gi";
import { FaFileInvoiceDollar } from "react-icons/fa6";
import { CgSandClock } from "react-icons/cg";
import { MdAddCircleOutline, MdOutlineAssignmentInd } from "react-icons/md";
import { PiUploadSimpleBold } from "react-icons/pi";
import { TbRefresh } from "react-icons/tb";
import { TbCashBanknoteOff } from "react-icons/tb";
import { FaMoneyCheckDollar } from "react-icons/fa6";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Area,
} from "recharts";
import { PieChart, Pie, Cell, Legend } from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Revenue Data (all three lines for comparison)
const revenueDataDay = [
  { time: "12AM", day: 500, week: 3000, month: 4000 },
  { time: "4AM", day: 800, week: 3200, month: 4200 },
  { time: "8AM", day: 200, week: 3500, month: 3800 },
  { time: "12PM", day: 900, week: 4000, month: 4500 },
  { time: "4PM", day: 600, week: 4200, month: 4700 },
  { time: "8PM", day: 1000, week: 4800, month: 5000 },
];

const revenueDataWeek = [
  { day: "Mon", day: 500, week: 3000, month: 4000 },
  { day: "Tue", day: 700, week: 3200, month: 4200 },
  { day: "Wed", day: 600, week: 3500, month: 3800 },
  { day: "Thu", day: 800, week: 4000, month: 4500 },
  { day: "Fri", day: 750, week: 4200, month: 4700 },
  { day: "Sat", day: 900, week: 4800, month: 5000 },
  { day: "Sun", day: 850, week: 5000, month: 5200 },
];

const revenueDataMonth = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  day: Math.floor(Math.random() * 1000 + 200),
  week: Math.floor(Math.random() * 5000 + 2000),
  month: Math.floor(Math.random() * 6000 + 3000),
}));

// Claim Status
const claimStatus = [
  { name: "Approved", value: 50, color: "#4ade80" },
  { name: "Pending", value: 30, color: "#E8A82C" },
  { name: "Rejected", value: 15, color: "#f87171" },
];
const fallbackValue =
  100 - claimStatus.reduce((acc, curr) => acc + curr.value, 0);

// Transactions Table
const allTransactions = [
  {
    id: "INV001",
    patient: "John Doe",
    amount: "$500",
    mode: "Cash",
    status: "Paid",
    date: "2025-10-16",
  },
  {
    id: "INV002",
    patient: "Jane Roe",
    amount: "$800",
    mode: "Insurance",
    status: "Pending",
    date: "2025-10-15",
  },
  {
    id: "INV003",
    patient: "Ali Khan",
    amount: "$300",
    mode: "Cash",
    status: "Claim",
    date: "2025-10-14",
  },
  {
    id: "INV004",
    patient: "Mary Jane",
    amount: "$1200",
    mode: "Insurance",
    status: "Paid",
    date: "2025-10-16",
  },
  {
    id: "INV001",
    patient: "John Doe",
    amount: "$500",
    mode: "Cash",
    status: "Paid",
    date: "2025-10-16",
  },
  {
    id: "INV002",
    patient: "Jane Roe",
    amount: "$800",
    mode: "Insurance",
    status: "Pending",
    date: "2025-10-15",
  },
  {
    id: "INV003",
    patient: "Ali Khan",
    amount: "$300",
    mode: "Cash",
    status: "Claim",
    date: "2025-10-14",
  },
  {
    id: "INV004",
    patient: "Mary Jane",
    amount: "$1200",
    mode: "Insurance",
    status: "Paid",
    date: "2025-10-16",
  },
  {
    id: "INV001",
    patient: "John Doe",
    amount: "$500",
    mode: "Cash",
    status: "Paid",
    date: "2025-10-16",
  },
  {
    id: "INV002",
    patient: "Jane Roe",
    amount: "$800",
    mode: "Insurance",
    status: "Pending",
    date: "2025-10-15",
  },
  {
    id: "INV003",
    patient: "Ali Khan",
    amount: "$300",
    mode: "Cash",
    status: "Claim",
    date: "2025-10-14",
  },
  {
    id: "INV004",
    patient: "Mary Jane",
    amount: "$1200",
    mode: "Insurance",
    status: "Paid",
    date: "2025-10-16",
  },
];

// Claims Activity Data
const claimsActivityData = [
  {
    type: "Hospitalization",
    total: 50,
    approved: 30,
    pending: 15,
    rejected: 5,
  },
  { type: "OPD", total: 20, approved: 10, pending: 5, rejected: 5 },
  {
    type: "Hospitalization",
    total: 50,
    approved: 30,
    pending: 15,
    rejected: 5,
  },
  { type: "OPD", total: 20, approved: 10, pending: 5, rejected: 5 },
  {
    type: "Hospitalization",
    total: 50,
    approved: 30,
    pending: 15,
    rejected: 5,
  },
  { type: "OPD", total: 20, approved: 10, pending: 5, rejected: 5 },
  {
    type: "Hospitalization",
    total: 50,
    approved: 30,
    pending: 15,
    rejected: 5,
  },
  { type: "OPD", total: 20, approved: 10, pending: 5, rejected: 5 },
];

const BillingComponent = () => {
  const t = useT("dashboard");
  const [period, setPeriod] = useState("week"); // graph filter
  const [filteredTransactions, setFilteredTransactions] =
    useState(allTransactions);
  const [statusFilter, setStatusFilter] = useState("");

  const lineColors = { day: "#446986", week: "#E8A82C", month: "#4ade80" };

  // Transactions filter handler
  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    const filtered = allTransactions.filter((tx) =>
      value ? tx.status === value : true,
    );
    setFilteredTransactions(filtered);
  };

  // Chart axis/tooltip category labels (days, hours) come from code constants.
  const axisLabel = (v) =>
    typeof v === "string" ? t(`dashboardComponentsA.shared.axis.${v}`, { defaultValue: v }) : v;

  const recentTransactionsColumns = [
    {
      header: t("dashboardComponentsA.billing.columns.invoiceId"),
      accessor: "id",
      render: (row) => <bdi>{row.id}</bdi>,
    },
    { header: t("dashboardComponentsA.shared.patientName"), accessor: "patient" },
    {
      header: t("dashboardComponentsA.shared.amount"),
      accessor: "amount",
      render: (row) => <bdi>{row.amount}</bdi>,
    },
    {
      header: t("dashboardComponentsA.billing.columns.mode"),
      accessor: "mode",
      render: (row) =>
        t(`dashboardComponentsA.billing.mode.${keySlug(row.mode)}`, { defaultValue: row.mode }),
    },
    {
      header: t("dashboardComponentsA.shared.status"),
      accessor: "status",
      render: (row) => {
        const color =
          row.status === "Paid"
            ? "text-green-500"
            : row.status === "Pending"
              ? "text-red-500"
              : "text-yellow-500";
        return (
          <span className={`${color} font-semibold`}>
            {t(`dashboardComponentsA.billing.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
    {
      header: t("dashboardComponentsA.shared.date"),
      accessor: "date",
      render: (row) => <bdi>{row.date}</bdi>,
    },
    {
      header: t("dashboardComponentsA.shared.action"),
      accessor: "action",
      render: () => (
        <button className="text-blue-500 underline">{t("common.view")}</button>
      ),
    },
  ];

  const claimsActivityColumns = [
    {
      header: t("dashboardComponentsA.billing.columns.claimType"),
      accessor: "type",
      render: (row) =>
        t(`dashboardComponentsA.billing.claimType.${keySlug(row.type)}`, { defaultValue: row.type }),
    },
    { header: t("dashboardComponentsA.shared.total"), accessor: "total" },
    { header: t("dashboardComponentsA.billing.status.approved"), accessor: "approved" },
    { header: t("dashboardComponentsA.billing.status.pending"), accessor: "pending" },
    { header: t("dashboardComponentsA.billing.status.rejected"), accessor: "rejected" },
  ];

  const claimStatusData = [
    ...claimStatus,
    ...(fallbackValue > 0
      ? [{ name: "Other", value: fallbackValue, color: "#ccc" }]
      : []),
  ].map((entry) => ({
    ...entry,
    label: t(`dashboardComponentsA.billing.status.${keySlug(entry.name)}`, {
      defaultValue: entry.name,
    }),
  }));

  const getRevenueData = () => {
    if (period === "day") return revenueDataDay;
    if (period === "week") return revenueDataWeek;
    return revenueDataMonth;
  };

  const xKey = period === "day" ? "time" : "day";

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h2 className="text-xl font-semibold mb-2">{t("dashboardComponentsA.shared.welcome")}</h2>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex items-center gap-1 cursor-pointer">
            <MdAddCircleOutline />
            <p>{t("dashboardComponentsA.billing.actions.admitIcu")}</p>
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <MdOutlineAssignmentInd />
            <p>{t("dashboardComponentsA.billing.actions.assignStaff")}</p>
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <PiUploadSimpleBold />
            <p>{t("dashboardComponentsA.billing.actions.generateReport")}</p>
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <TbRefresh />
            <p>{t("dashboardComponentsA.billing.actions.refresh")}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <StatsGrid
        cards={[
          {
            icon: GiTakeMyMoney,
            title: t("dashboardComponentsA.billing.stats.totalRevenue"),
            value: <bdi>$5,00,000</bdi>,
          },
          {
            icon: FaFileInvoiceDollar,
            title: t("dashboardComponentsA.billing.stats.totalClaims"),
            value: 10,
          },
          {
            icon: CgSandClock,
            title: t("dashboardComponentsA.billing.stats.pendingClaims"),
            value: 12,
          },
          {
            icon: TbCashBanknoteOff,
            title: t("dashboardComponentsA.billing.stats.rejectedClaims"),
            value: 3,
          },
          {
            icon: FaMoneyCheckDollar,
            title: t("dashboardComponentsA.billing.stats.outstanding"),
            value: <bdi>$40,000</bdi>,
          },
        ]}
      />

      {/* Revenue & Claims */}
      <div className="flex flex-col lg:flex-row gap-6 w-full">
        {/* Revenue */}
        <div className="w-full lg:w-2/3 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">
              {t("dashboardComponentsA.billing.revenueOverview")}
            </h3>
            <select
              className="border rounded p-1"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="day">{t("dashboardComponentsA.shared.period.day")}</option>
              <option value="week">{t("dashboardComponentsA.shared.period.week")}</option>
              <option value="month">{t("dashboardComponentsA.shared.period.month")}</option>
            </select>
          </div>
          <div className="bg-white rounded-lg p-5 shadow-md w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getRevenueData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={xKey} tickFormatter={axisLabel} />
                <YAxis />
                <Tooltip labelFormatter={axisLabel} />
                <Line
                  type="monotone"
                  dataKey="day"
                  name={t("dashboardComponentsA.shared.period.day")}
                  stroke={lineColors.day}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="week"
                  name={t("dashboardComponentsA.shared.period.week")}
                  stroke={lineColors.week}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Area
                  type="monotone"
                  dataKey="month"
                  name={t("dashboardComponentsA.shared.period.month")}
                  stroke={lineColors.month}
                  fill={lineColors.month}
                  fillOpacity={0.2}
                />
                <Line
                  type="monotone"
                  dataKey="month"
                  name={t("dashboardComponentsA.shared.period.month")}
                  stroke={lineColors.month}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Claims Status */}
        <div className="w-full lg:w-1/3 space-y-6 mt-6 lg:mt-0">
          <h3 className="font-semibold mb-2">{t("dashboardComponentsA.billing.claimsStatus")}</h3>
          <div className="bg-white rounded-lg p-5 shadow-md w-full h-80 mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={claimStatusData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {claimStatusData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Transactions & Claims Activity */}
      <div className="flex flex-col lg:flex-row gap-5 w-full ">
        {/* Transactions */}
        <div className="w-full lg:w-2/3 ">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">
              {t("dashboardComponentsA.billing.recentTransactions")}
            </h3>
            <select
              className="border rounded p-1"
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
            >
              <option value="">{t("dashboardComponentsA.billing.allStatus")}</option>
              <option value="Paid">{t("dashboardComponentsA.billing.status.paid")}</option>
              <option value="Pending">{t("dashboardComponentsA.billing.status.pending")}</option>
              <option value="Claim">{t("dashboardComponentsA.billing.status.claim")}</option>
            </select>
          </div>
          <div className="">
            <DataTable
              columns={recentTransactionsColumns}
              data={filteredTransactions}
              height="300px"
            />
          </div>
        </div>

        {/* Claims Activity */}
        <div className="w-full lg:w-1/2  mt-6 md:mt-0">
          <h3 className="font-semibold mb-2">{t("dashboardComponentsA.billing.claimsActivity")}</h3>
          <div className="mt-8">
            <DataTable
              columns={claimsActivityColumns}
              data={claimsActivityData}
              height="300px"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingComponent;
