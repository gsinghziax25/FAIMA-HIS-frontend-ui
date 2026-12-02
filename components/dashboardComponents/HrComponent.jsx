import React from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { FaCalendarAlt } from "react-icons/fa";
import { FaClipboardUser } from "react-icons/fa6";
import { BsFillCalendarEventFill } from "react-icons/bs";
import { GiReceiveMoney } from "react-icons/gi";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const HrComponent = () => {
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const deptLabel = (name) =>
    t(`dashboardComponentsB.hr.departments.${keySlug(name)}`, { defaultValue: name });
  const shiftLabel = (name) =>
    t(`dashboardComponentsB.hr.shifts.${keySlug(name)}`, { defaultValue: name });
  // Short weekday names (Mon..Fri) in the UI language; 6 Jan 2025 is a Monday.
  const weekdayLabel = (offset) =>
    new Date(2025, 0, 6 + offset).toLocaleDateString(dateLocale(lang), {
      weekday: "short",
    });

  // ✅ Department Attendance Table
  const departmentColumns = [
    {
      header: t("dashboardComponentsB.hr.overview.columns.department"),
      accessor: "department",
      render: (row) => deptLabel(row.department),
    },
    { header: t("dashboardComponentsB.hr.overview.columns.total"), accessor: "total" },
    { header: t("dashboardComponentsB.hr.overview.columns.present"), accessor: "present" },
    { header: t("dashboardComponentsB.hr.overview.columns.absent"), accessor: "absent" },
  ];
  const departmentData = [
    { department: "Doctors", total: 50, present: 45, absent: 5 },
    { department: "Nursing", total: 120, present: 115, absent: 5 },
    { department: "Lab", total: 40, present: 37, absent: 3 },
    { department: "Admin", total: 30, present: 28, absent: 2 },
    { department: "Doctors", total: 50, present: 45, absent: 5 },
    { department: "Nursing", total: 120, present: 115, absent: 5 },
    { department: "Lab", total: 40, present: 37, absent: 3 },
    { department: "Admin", total: 30, present: 28, absent: 2 },
    { department: "Doctors", total: 50, present: 45, absent: 5 },
    { department: "Nursing", total: 120, present: 115, absent: 5 },
    { department: "Lab", total: 40, present: 37, absent: 3 },
    { department: "Admin", total: 30, present: 28, absent: 2 },
  ];

  // ✅ Donut Chart for Staff by Department
  const deptDonutData = [
    { name: deptLabel("Doctors"), value: 35, color: "#446986" },
    { name: deptLabel("Lab"), value: 25, color: "green" },
    { name: deptLabel("Nursing"), value: 30, color: "#E8A82C" },
    { name: deptLabel("Other"), value: 10, color: "#ccc" },
  ];

  // ✅ Employee Directory Table
  const employeeColumns = [
    { header: t("dashboardComponentsB.hr.directory.columns.name"), accessor: "name" },
    { header: t("dashboardComponentsB.hr.directory.columns.role"), accessor: "role" },
    { header: t("dashboardComponentsB.hr.directory.columns.department"), accessor: "department" },
    {
      header: t("dashboardComponentsB.hr.directory.columns.status"),
      accessor: "status",
      render: (row) => {
        const colorClass =
          row.status === "Active"
            ? "text-green-600"
            : "text-yellow-600 font-semibold";
        return (
          <span className={`px-3 py-1 rounded-full ${colorClass}`}>
            {t(`dashboardComponentsB.hr.directory.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
    {
      header: t("dashboardComponentsB.hr.directory.columns.action"),
      accessor: "action",
      render: (row) => {
        if (row.status === "Leave Request") {
          return (
            <input
              type="checkbox"
              defaultChecked
              className="accent-green-600 w-5 h-5 cursor-pointer"
            />
          );
        }
        return (
          <button className="px-3 py-1 rounded-full bg-blue-600 text-white">
            {t("common.view")}
          </button>
        );
      },
    },
  ];
  const employeeData = [
    {
      name: "John Doe",
      role: "Doctor",
      department: "Cardiology",
      status: "Active",
    },
    {
      name: "Jane Roe",
      role: "Nurse",
      department: "Nursing",
      status: "Leave Request",
    },
    {
      name: "Ali Khan",
      role: "Lab Technician",
      department: "Lab",
      status: "Active",
    },
    {
      name: "Sara Lee",
      role: "Admin",
      department: "Administration",
      status: "Active",
    },
    {
      name: "John Doe",
      role: "Doctor",
      department: "Cardiology",
      status: "Active",
    },
    {
      name: "Jane Roe",
      role: "Nurse",
      department: "Nursing",
      status: "Leave Request",
    },
    {
      name: "Ali Khan",
      role: "Lab Technician",
      department: "Lab",
      status: "Active",
    },
    {
      name: "Sara Lee",
      role: "Admin",
      department: "Administration",
      status: "Active",
    },
    {
      name: "John Doe",
      role: "Doctor",
      department: "Cardiology",
      status: "Active",
    },
    {
      name: "Jane Roe",
      role: "Nurse",
      department: "Nursing",
      status: "Leave Request",
    },
    {
      name: "Ali Khan",
      role: "Lab Technician",
      department: "Lab",
      status: "Active",
    },
    {
      name: "Sara Lee",
      role: "Admin",
      department: "Administration",
      status: "Active",
    },
  ];

  // ✅ Attendance Overview (Grouped Bar Chart)
  const attendanceData = [
    { day: weekdayLabel(0), onTime: 60, late: 30, absent: 10 },
    { day: weekdayLabel(1), onTime: 70, late: 20, absent: 10 },
    { day: weekdayLabel(2), onTime: 65, late: 25, absent: 10 },
    { day: weekdayLabel(3), onTime: 75, late: 15, absent: 10 },
    { day: weekdayLabel(4), onTime: 68, late: 20, absent: 12 },
  ];

  // ✅ Shift Overview Table
  const shiftColumns = [
    {
      header: t("dashboardComponentsB.hr.shiftOverview.columns.shift"),
      accessor: "shift",
      render: (row) => shiftLabel(row.shift),
    },
    {
      header: t("dashboardComponentsB.hr.shiftOverview.columns.time"),
      accessor: "time",
      render: (row) => <bdi>{row.time}</bdi>,
    },
    { header: t("dashboardComponentsB.hr.shiftOverview.columns.assigned"), accessor: "assigned" },
    { header: t("dashboardComponentsB.hr.shiftOverview.columns.vacancies"), accessor: "vacancies" },
  ];
  const shiftData = [
    { shift: "Morning", time: "8 AM - 2 PM", assigned: 80, vacancies: 5 },
    { shift: "Evening", time: "2 PM - 8 PM", assigned: 70, vacancies: 3 },
    { shift: "Night", time: "8 PM - 8 AM", assigned: 50, vacancies: 2 },
    { shift: "Morning", time: "8 AM - 2 PM", assigned: 80, vacancies: 5 },
    { shift: "Evening", time: "2 PM - 8 PM", assigned: 70, vacancies: 3 },
    { shift: "Night", time: "8 PM - 8 AM", assigned: 50, vacancies: 2 },
    { shift: "Morning", time: "8 AM - 2 PM", assigned: 80, vacancies: 5 },
    { shift: "Evening", time: "2 PM - 8 PM", assigned: 70, vacancies: 3 },
    { shift: "Night", time: "8 PM - 8 AM", assigned: 50, vacancies: 2 },
  ];

  // ✅ Payroll Summary Donut Chart
  const payrollData = [
    { name: t("dashboardComponentsB.hr.payroll.pendingDeductions"), value: 20, color: "#446986" },
    { name: t("dashboardComponentsB.hr.payroll.upcomingPayments"), value: 50, color: "#E8A82C" },
    { name: t("dashboardComponentsB.hr.payroll.incentives"), value: 25, color: "red" },
    { name: t("dashboardComponentsB.hr.payroll.remaining"), value: 5, color: "#ccc" },
  ];

  // ✅ Function for % Label in Donuts
  const renderPercentage = ({ percent, name }) =>
    `${name}: ${(percent * 100).toFixed(0)}%`;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsB.hr.welcome")}
      </h2>

      <StatsGrid
        cards={[
          { icon: FaClipboardUser, title: t("dashboardComponentsB.hr.cards.totalEmployees"), value: 500 },
          {
            icon: BsFillCalendarEventFill,
            title: t("dashboardComponentsB.hr.cards.attendanceToday"),
            value: 100,
          },
          { icon: GiReceiveMoney, title: t("dashboardComponentsB.hr.cards.payrollProcessed"), value: `80%` },
          { icon: FaCalendarAlt, title: t("dashboardComponentsB.hr.cards.leaveRequestsPending"), value: 32 },
        ]}
      />

      {/* Department Attendance + Donut */}
      <div className="flex flex-col xl:flex-row gap-6 w-full">
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsB.hr.overview.title")}
          </h3>
          <div className="">
            <DataTable columns={departmentColumns} data={departmentData} />
          </div>
        </div>

        <div className="w-full xl:w-1/3 ">
          <h3 className="font-semibold mb-2">{t("dashboardComponentsB.hr.staffByDepartment")}</h3>
          <div className="bg-white p-4 rounded-xl shadow-md mt-5">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={deptDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  label={renderPercentage}
                >
                  {deptDonutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Employee Directory + Attendance Overview */}
      <div className="flex flex-col xl:flex-row gap-6 w-full">
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsB.hr.directory.title")}
          </h3>
          <div className="">
            <DataTable columns={employeeColumns} data={employeeData} />
          </div>
        </div>

        <div className="w-full xl:w-1/3">
          <h3 className="font-semibold mb-2">{t("dashboardComponentsB.hr.attendance.title")}</h3>
          <div className="bg-white p-4 rounded-xl shadow-md mt-5">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={attendanceData} barGap={6}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="onTime"
                  name={t("dashboardComponentsB.hr.attendance.onTime")}
                  fill="#446986" radius={[10, 10, 0, 0]}>
                  <LabelList dataKey="onTime" position="top" />
                </Bar>
                <Bar
                  dataKey="late"
                  name={t("dashboardComponentsB.hr.attendance.late")}
                  fill="#E8A82C" radius={[10, 10, 0, 0]}>
                  <LabelList dataKey="late" position="top" />
                </Bar>
                <Bar
                  dataKey="absent"
                  name={t("dashboardComponentsB.hr.attendance.absent")}
                  fill="red" radius={[10, 10, 0, 0]}>
                  <LabelList dataKey="absent" position="top" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Shift Overview + Payroll Summary */}
      <div className="flex flex-col xl:flex-row gap-6 w-full">
        <div className="w-full xl:w-2/3">
          <h3 className="font-semibold text-lg mb-2">
            {t("dashboardComponentsB.hr.shiftOverview.title")}
          </h3>
          <div className="">
            <DataTable columns={shiftColumns} data={shiftData} />
          </div>
        </div>

        <div className="w-full xl:w-1/3">
          <h3 className="font-semibold mb-2">{t("dashboardComponentsB.hr.payroll.title")}</h3>
          <div className="bg-white p-4 rounded-xl shadow-md mt-5">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={payrollData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  label={renderPercentage}
                >
                  {payrollData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HrComponent;
