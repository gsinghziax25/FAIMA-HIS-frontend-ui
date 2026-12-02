import React from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { FaFileInvoiceDollar } from "react-icons/fa6";
import { TbTax } from "react-icons/tb";
import { FcDepartment } from "react-icons/fc";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// ---------------- Dummy Data ----------------
const revenueDataByDepartment = [
  {
    month: "Jan",
    OPD: 50000,
    LPD: 40000,
    Pharmacy: 60000,
    Lab: 30000,
    Insurance: 20000,
  },
  {
    month: "Feb",
    OPD: 52000,
    LPD: 42000,
    Pharmacy: 58000,
    Lab: 35000,
    Insurance: 25000,
  },
  {
    month: "Mar",
    OPD: 55000,
    LPD: 43000,
    Pharmacy: 60000,
    Lab: 36000,
    Insurance: 28000,
  },
  {
    month: "Apr",
    OPD: 57000,
    LPD: 45000,
    Pharmacy: 62000,
    Lab: 38000,
    Insurance: 30000,
  },
  {
    month: "May",
    OPD: 60000,
    LPD: 47000,
    Pharmacy: 65000,
    Lab: 40000,
    Insurance: 32000,
  },
  {
    month: "Jun",
    OPD: 62000,
    LPD: 49000,
    Pharmacy: 67000,
    Lab: 42000,
    Insurance: 35000,
  },
  {
    month: "Jul",
    OPD: 64000,
    LPD: 50000,
    Pharmacy: 69000,
    Lab: 43000,
    Insurance: 36000,
  },
  {
    month: "Aug",
    OPD: 63000,
    LPD: 48000,
    Pharmacy: 68000,
    Lab: 41000,
    Insurance: 34000,
  },
  {
    month: "Sep",
    OPD: 65000,
    LPD: 50000,
    Pharmacy: 70000,
    Lab: 42000,
    Insurance: 36000,
  },
  {
    month: "Oct",
    OPD: 67000,
    LPD: 52000,
    Pharmacy: 72000,
    Lab: 44000,
    Insurance: 38000,
  },
  {
    month: "Nov",
    OPD: 69000,
    LPD: 54000,
    Pharmacy: 74000,
    Lab: 46000,
    Insurance: 40000,
  },
  {
    month: "Dec",
    OPD: 71000,
    LPD: 56000,
    Pharmacy: 76000,
    Lab: 48000,
    Insurance: 42000,
  },
];

const dummyAppointments = [
  {
    date: "2025-10-01",
    description: "Invoice OPD",
    type: "Revenue",
    status: "completed",
    amount: 12000,
  },
  {
    date: "2025-10-02",
    description: "Invoice Lab",
    type: "Revenue",
    status: "pending",
    amount: 8000,
  },
  {
    date: "2025-10-03",
    description: "Equipment Purchase",
    type: "Expense",
    status: "completed",
    amount: 15000,
  },
  {
    date: "2025-10-04",
    description: "Medicine Purchase",
    type: "Expense",
    status: "completed",
    amount: 20000,
  },
  {
    date: "2025-10-05",
    description: "Insurance Payment",
    type: "Revenue",
    status: "completed",
    amount: 5000,
  },
];

const totalRevenue = Object.values(revenueDataByDepartment[11]).reduce(
  (sum, val) => (typeof val === "number" ? sum + val : sum),
  0,
);

const departmentData = Object.keys(revenueDataByDepartment[11])
  .filter((key) => key !== "month")
  .map((dept) => {
    const value = revenueDataByDepartment[11][dept];
    const percent = Math.min((value / totalRevenue) * 100, 100);
    return { name: dept, value: percent };
  });

const expenseData = [
  {
    department: "OPD",
    Salaries: 15000,
    Equipment: 5000,
    Medicine: 8000,
    Utilities: 2000,
    Maintenance: 1000,
  },
  {
    department: "LPD",
    Salaries: 12000,
    Equipment: 4000,
    Medicine: 7000,
    Utilities: 1500,
    Maintenance: 1200,
  },
  {
    department: "Pharmacy",
    Salaries: 10000,
    Equipment: 6000,
    Medicine: 15000,
    Utilities: 1000,
    Maintenance: 800,
  },
  {
    department: "Lab",
    Salaries: 9000,
    Equipment: 5000,
    Medicine: 4000,
    Utilities: 800,
    Maintenance: 500,
  },
  {
    department: "Insurance",
    Salaries: 5000,
    Equipment: 2000,
    Medicine: 3000,
    Utilities: 500,
    Maintenance: 300,
  },
];

const colors = {
  OPD: "#3B82F6",
  LPD: "#FACC15",
  Pharmacy: "#EF4444",
  Lab: "#10B981",
  Insurance: "#8B5CF6",
  Salaries: "#6366F1",
  Equipment: "#F43F5E",
  Medicine: "#14B8A6",
  Utilities: "#F59E0B",
  Maintenance: "#8B5CF6",
};

const getAppointmentColumns = (t) => [
  {
    header: t("dashboardComponentsA.shared.date"),
    accessor: "date",
    render: (row) => <bdi>{row.date}</bdi>,
  },
  { header: t("dashboardComponentsA.accountant.columns.description"), accessor: "description" },
  {
    header: t("dashboardComponentsA.accountant.columns.type"),
    accessor: "type",
    render: (row) =>
      t(`dashboardComponentsA.accountant.type.${keySlug(row.type)}`, { defaultValue: row.type }),
  },
  {
    header: t("dashboardComponentsA.shared.status"),
    accessor: "status",
    render: (row) => (
      <span
        className={`px-3 py-1 rounded-full font-semibold ${row.status === "completed" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
      >
        {t(`dashboardComponentsA.accountant.status.${keySlug(row.status)}`, {
          defaultValue: row.status,
        })}
      </span>
    ),
  },
  { header: t("dashboardComponentsA.shared.amount"), accessor: "amount" },
];

const AccountantComponent = () => {
  const t = useT("dashboard");
  const appointmentColumns = getAppointmentColumns(t);

  // Series / category names are code constants that double as chart dataKeys,
  // so only their displayed label is translated.
  const seriesLabel = (key) =>
    t(`dashboardComponentsA.accountant.series.${keySlug(key)}`, { defaultValue: key });
  // Chart axis/tooltip labels (months) come from code constants.
  const axisLabel = (v) =>
    typeof v === "string" ? t(`dashboardComponentsA.shared.axis.${v}`, { defaultValue: v }) : v;
  const departmentChartData = departmentData.map((d) => ({
    ...d,
    label: seriesLabel(d.name),
  }));

  return (
    <div className="p-4 space-y-8 max-w-full overflow-x-hidden">
      <h2 className="text-xl font-semibold mb-2">{t("dashboardComponentsA.shared.welcome")}</h2>
      {/* Dashboard Cards */}
      <StatsGrid
        cards={[
          { icon: TbTax, title: t("dashboardComponentsA.accountant.stats.totalRevenue"), value: 500000 },
          {
            icon: FaFileInvoiceDollar,
            title: t("dashboardComponentsA.accountant.stats.pendingInvoices"),
            value: 20,
          },
          {
            icon: FcDepartment,
            title: t("dashboardComponentsA.accountant.stats.deptExpenses"),
            value: 100000,
          },
          {
            icon: RiMoneyDollarCircleFill,
            title: t("dashboardComponentsA.accountant.stats.profit"),
            value: 400000,
          },
        ]}
      />

      {/* Revenue Trends + Donut */}
      <div className="flex flex-col lg:flex-row gap-6 w-full">
        <div className="w-full lg:w-2/3">
          <div className="flex flex-col sm:flex-row justify-between mb-3">
            <h3 className="font-semibold text-lg">
              {t("dashboardComponentsA.accountant.monthlyTrends")}
            </h3>
            <span className="text-sm text-gray-500 cursor-pointer hover:underline mt-2 sm:mt-0">
              {t("dashboardComponentsA.accountant.filter")}
            </span>
          </div>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full h-[300px] sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenueDataByDepartment}
                margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tickFormatter={axisLabel} />
                <YAxis />
                <Tooltip
                  formatter={(value) => `$${value.toLocaleString()}`}
                  labelFormatter={axisLabel}
                />
                <Legend verticalAlign="top" height={36} />
                {Object.keys(colors)
                  .slice(0, 5)
                  .map((dept) => (
                    <Line
                      key={dept}
                      type="monotone"
                      dataKey={dept}
                      name={seriesLabel(dept)}
                      stroke={colors[dept]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="w-full lg:w-1/3 flex flex-col gap-4 sm:gap-6">
          <h3 className="font-semibold">{t("dashboardComponentsA.accountant.revenueSources")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full h-[300px] sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentChartData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                >
                  {departmentChartData.map((entry, index) => (
                    <Cell key={index} fill={colors[entry.name]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Transactions + Expenses */}
      <div className="flex flex-col lg:flex-row gap-6 w-full">
        <div className="w-full lg:w-2/3">
          <div className="flex flex-col sm:flex-row justify-between mb-3">
            <h3 className="font-semibold text-lg">
              {t("dashboardComponentsA.accountant.recentTransactions")}
            </h3>
            <span className="text-sm text-gray-500 cursor-pointer hover:underline mt-2 sm:mt-0">
              {t("dashboardComponentsA.accountant.seeAll")}
            </span>
          </div>
          <div className="  w-full overflow-x-auto">
            <DataTable columns={appointmentColumns} data={dummyAppointments} />
          </div>
        </div>

        <div className="w-full lg:w-1/3">
          <h3 className="font-semibold mb-3">{t("dashboardComponentsA.accountant.expenseAnalytics")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full h-[300px] sm:h-80 ">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={expenseData}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }} // top margin gives space for Legend
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" tickFormatter={seriesLabel} />
                <YAxis />
                <Tooltip
                  formatter={(value) => `$${value.toLocaleString()}`}
                  labelFormatter={seriesLabel}
                />
                <Legend verticalAlign="top" height={70} />
                {[
                  "Salaries",
                  "Equipment",
                  "Medicine",
                  "Utilities",
                  "Maintenance",
                ].map((key) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={seriesLabel(key)}
                    stackId="a"
                    fill={colors[key]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountantComponent;
