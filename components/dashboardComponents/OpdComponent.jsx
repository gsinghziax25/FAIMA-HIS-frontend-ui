import React from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { MdOutlineManageAccounts } from "react-icons/md";
import { FaRegCalendarPlus } from "react-icons/fa";
import { BsFillPatchCheckFill } from "react-icons/bs";
import { FaUserDoctor } from "react-icons/fa6";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const OpdComponent = () => {
  const t = useT("dashboard");

  // Chart axis/tooltip category labels (weekdays) come from code constants.
  const axisLabel = (v) =>
    typeof v === "string" ? t(`dashboardComponentsA.shared.axis.${v}`, { defaultValue: v }) : v;

  const patientQueueColumns = [
    {
      header: t("dashboardComponentsA.shared.patientId"),
      accessor: "patientId",
      render: (row) => <bdi>{row.patientId}</bdi>,
    },
    { header: t("dashboardComponentsA.shared.patientName"), accessor: "patient" },
    { header: t("dashboardComponentsA.shared.doctor"), accessor: "doctor" },
    { header: t("dashboardComponentsA.shared.department"), accessor: "department" },
    {
      header: t("dashboardComponentsA.shared.time"),
      accessor: "time",
      render: (row) => <bdi>{row.time}</bdi>,
    },
    {
      header: t("dashboardComponentsA.shared.status"),
      accessor: "status",
      render: (row) => {
        let colorClass = "";
        if (row.status === "In Consultation") colorClass = "text-yellow-600 ";
        else if (row.status === "Completed") colorClass = "text-green-600 ";
        else if (row.status === "Waiting") colorClass = "text-red-600 ";
        return (
          <span
            className={`px-3 py-1 rounded-full font-semibold ${colorClass}`}
          >
            {t(`dashboardComponentsA.opd.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
    {
      header: t("dashboardComponentsA.shared.action"),
      accessor: "action",
      render: () => (
        <button className="px-3 py-1 rounded-full bg-blue-600 text-white">
          {t("common.view")}
        </button>
      ),
    },
  ];

  const patientQueueData = [
    {
      patientId: "P-101",
      patient: "John Doe",
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 11:30 AM",
      status: "In Consultation",
    },
    {
      patientId: "P-102",
      patient: "Jane Roe",
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "11:30 AM - 12:00 PM",
      status: "Waiting",
    },
    {
      patientId: "P-103",
      patient: "Ali Khan",
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "12:00 PM - 12:30 PM",
      status: "Completed",
    },
    {
      patientId: "P-104",
      patient: "Sara Lee",
      doctor: "Dr. White",
      department: "Dermatology",
      time: "12:30 PM - 1:00 PM",
      status: "In Consultation",
    },
    {
      patientId: "P-101",
      patient: "John Doe",
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 11:30 AM",
      status: "In Consultation",
    },
    {
      patientId: "P-102",
      patient: "Jane Roe",
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "11:30 AM - 12:00 PM",
      status: "Waiting",
    },
    {
      patientId: "P-103",
      patient: "Ali Khan",
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "12:00 PM - 12:30 PM",
      status: "Completed",
    },
    {
      patientId: "P-104",
      patient: "Sara Lee",
      doctor: "Dr. White",
      department: "Dermatology",
      time: "12:30 PM - 1:00 PM",
      status: "In Consultation",
    },
    {
      patientId: "P-101",
      patient: "John Doe",
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 11:30 AM",
      status: "In Consultation",
    },
    {
      patientId: "P-102",
      patient: "Jane Roe",
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "11:30 AM - 12:00 PM",
      status: "Waiting",
    },
    {
      patientId: "P-103",
      patient: "Ali Khan",
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "12:00 PM - 12:30 PM",
      status: "Completed",
    },
    {
      patientId: "P-104",
      patient: "Sara Lee",
      doctor: "Dr. White",
      department: "Dermatology",
      time: "12:30 PM - 1:00 PM",
      status: "In Consultation",
    },
  ];

  const departmentData = [
    { name: "Cardiology", value: 25 },
    { name: "Orthopedics", value: 20 },
    { name: "Neurology", value: 15 },
    { name: "Dermatology", value: 10 },
    { name: "Dental", value: 5 },
  ];

  const departmentColors = {
    Cardiology: "#22c55e",
    Orthopedics: "#facc15",
    Neurology: "#3b82f6",
    Dermatology: "#ef4444",
    Dental: "#8b5cf6",
  };

  const doctorColumns = [
    { header: t("dashboardComponentsA.shared.doctor"), accessor: "doctor" },
    { header: t("dashboardComponentsA.shared.department"), accessor: "department" },
    {
      header: t("dashboardComponentsA.opd.columns.availability"),
      accessor: "time",
      render: (row) => <bdi>{row.time}</bdi>,
    },
    {
      header: t("dashboardComponentsA.opd.columns.currentStatus"),
      accessor: "status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full font-semibold ${
            row.status === "Available" ? "text-green-600 " : "text-red-600"
          }`}
        >
          {t(`dashboardComponentsA.opd.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          })}
        </span>
      ),
    },
  ];
  // Calculate total of department values
  const totalDept = departmentData.reduce((sum, d) => sum + d.value, 0);

  // Add a fallback slice if total < 100
  const donutDataWithFallback = [...departmentData];
  if (totalDept < 100) {
    donutDataWithFallback.push({
      name: "Remaining",
      value: 100 - totalDept,
    });
  }

  const doctorData = [
    {
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 3:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "12:00 PM - 4:00 PM",
      status: "Busy",
    },
    {
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "10:00 AM - 2:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 3:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "12:00 PM - 4:00 PM",
      status: "Busy",
    },
    {
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "10:00 AM - 2:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 3:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "12:00 PM - 4:00 PM",
      status: "Busy",
    },
    {
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "10:00 AM - 2:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Smith",
      department: "Cardiology",
      time: "11:00 AM - 3:00 PM",
      status: "Available",
    },
    {
      doctor: "Dr. Adams",
      department: "Neurology",
      time: "12:00 PM - 4:00 PM",
      status: "Busy",
    },
    {
      doctor: "Dr. Lee",
      department: "Orthopedics",
      time: "10:00 AM - 2:00 PM",
      status: "Available",
    },
  ];

  const billingData = [
    { day: "Mon", collected: 5000, pending: 2000, claims: 1500 },
    { day: "Tue", collected: 4500, pending: 1500, claims: 1200 },
    { day: "Wed", collected: 6000, pending: 2500, claims: 1800 },
    { day: "Thu", collected: 5500, pending: 2000, claims: 1600 },
    { day: "Fri", collected: 6200, pending: 1800, claims: 1700 },
    { day: "Sat", collected: 4000, pending: 1000, claims: 900 },
    { day: "Sun", collected: 3000, pending: 800, claims: 600 },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsA.shared.welcome")}
      </h2>

      <StatsGrid
        cards={[
          {
            icon: MdOutlineManageAccounts,
            title: t("dashboardComponentsA.opd.stats.totalToday"),
            value: 100,
          },
          {
            icon: FaRegCalendarPlus,
            title: t("dashboardComponentsA.opd.stats.upcoming"),
            value: 100,
          },
          {
            icon: BsFillPatchCheckFill,
            title: t("dashboardComponentsA.opd.stats.completed"),
            value: 12,
          },
          { icon: FaUserDoctor, title: t("dashboardComponentsA.opd.stats.doctorsOnDuty"), value: 32 },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Patient Queue */}
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">{t("dashboardComponentsA.opd.patientQueue")}</h3>
          <div className="overflow-x-auto">
            <DataTable columns={patientQueueColumns} data={patientQueueData} />
          </div>
        </div>

        {/* Department Donut */}
        <div className="w-full xl:w-1/3 flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsA.opd.deptDistribution")}</h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl shadow-md w-full h-94 mt-5">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={donutDataWithFallback}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  label={(entry) =>
                    entry.name !== "Remaining"
                      ? `${entry.name} ${entry.value}%`
                      : ""
                  } // Don't label fallback
                >
                  {donutDataWithFallback.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={departmentColors[entry.name] || "#d1d5db"} // fallback gray
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) =>
                    name !== "Remaining"
                      ? [`${value}%`, name]
                      : [`${value}%`, t("dashboardComponentsA.shared.other")]
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Doctor Availability */}
        <div className="w-full flex flex-col gap-4">
          <h3 className="font-semibold">{t("dashboardComponentsA.opd.doctorAvailability")}</h3>
          <DataTable columns={doctorColumns} data={doctorData} />
        </div>

        {/* Billing Overview */}
        <div className="w-full">
          <h3 className="font-semibold text-lg mb-4 ">
            {t("dashboardComponentsA.opd.billingOverview")}
          </h3>
          <div className="bg-white p-4 sm:p-5 rounded-xl mt-8 shadow-md space-y-4">
            <ResponsiveContainer width="100%" height={340}>
              <BarChart
                data={billingData}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <XAxis dataKey="day" tickFormatter={axisLabel} />
                <YAxis />
                <Tooltip labelFormatter={axisLabel} />
                <Legend />
                <Bar
                  dataKey="collected"
                  name={t("dashboardComponentsA.opd.billing.collected")}
                  fill="#446986"
                  radius={[50, 50, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  name={t("dashboardComponentsA.opd.billing.pending")}
                  fill="#E8A82C"
                  radius={[50, 50, 0, 0]}
                />
                <Bar
                  dataKey="claims"
                  name={t("dashboardComponentsA.opd.billing.claims")}
                  fill="#ef4444"
                  radius={[50, 50, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpdComponent;
