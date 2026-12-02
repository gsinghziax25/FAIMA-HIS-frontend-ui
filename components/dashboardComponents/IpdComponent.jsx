import React from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { TbUrgent } from "react-icons/tb";
import { FcHome } from "react-icons/fc";
import { FaBed, FaBuilding } from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { PieChart, Pie, Cell as PieCell, Legend } from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Dummy data
const totalbeds = 200;

const getPatientColumns = (t) => [
  {
    header: t("dashboardComponentsA.shared.patientId"),
    accessor: "id",
    render: (row) => <bdi>{row.id}</bdi>,
  },
  { header: t("dashboardComponentsA.shared.patientName"), accessor: "name" },
  { header: t("dashboardComponentsA.ipd.columns.wardRoom"), accessor: "ward" },
  { header: t("dashboardComponentsA.shared.doctor"), accessor: "doctor" },
  { header: t("dashboardComponentsA.shared.department"), accessor: "department" },
  {
    header: t("dashboardComponentsA.shared.status"),
    accessor: "status",
    render: (row) => {
      let colorClass = "";
      if (row.status === "Recovering")
        colorClass = "text-yellow-500 font-semibold";
      else if (row.status === "Admitting")
        colorClass = "text-green-500 font-semibold";
      else if (row.status === "Critical")
        colorClass = "text-red-600 font-semibold";
      return (
        <span className={colorClass}>
          {t(`dashboardComponentsA.ipd.status.${keySlug(row.status)}`, { defaultValue: row.status })}
        </span>
      );
    },
  },
  {
    header: t("dashboardComponentsA.shared.action"),
    accessor: "action",
    render: () => (
      <button className="text-blue-500 underline">{t("common.view")}</button>
    ),
  },
];

const patientData = [
  {
    id: "P001",
    name: "John Doe",
    ward: "A1",
    doctor: "Dr. Smith",
    department: "Cardiology",
    status: "Recovering",
  },
  {
    id: "P002",
    name: "Jane Roe",
    ward: "B2",
    doctor: "Dr. Adams",
    department: "Neurology",
    status: "Admitting",
  },
  {
    id: "P003",
    name: "Ali Khan",
    ward: "C3",
    doctor: "Dr. Lee",
    department: "ICU",
    status: "Critical",
  },
  {
    id: "P001",
    name: "John Doe",
    ward: "A1",
    doctor: "Dr. Smith",
    department: "Cardiology",
    status: "Recovering",
  },
  {
    id: "P002",
    name: "Jane Roe",
    ward: "B2",
    doctor: "Dr. Adams",
    department: "Neurology",
    status: "Admitting",
  },
  {
    id: "P003",
    name: "Ali Khan",
    ward: "C3",
    doctor: "Dr. Lee",
    department: "ICU",
    status: "Critical",
  },
  {
    id: "P001",
    name: "John Doe",
    ward: "A1",
    doctor: "Dr. Smith",
    department: "Cardiology",
    status: "Recovering",
  },
  {
    id: "P002",
    name: "Jane Roe",
    ward: "B2",
    doctor: "Dr. Adams",
    department: "Neurology",
    status: "Admitting",
  },
  {
    id: "P003",
    name: "Ali Khan",
    ward: "C3",
    doctor: "Dr. Lee",
    department: "ICU",
    status: "Critical",
  },
];

const getRoundColumns = (t) => [
  { header: t("dashboardComponentsA.shared.doctor"), accessor: "doctor" },
  { header: t("dashboardComponentsA.shared.department"), accessor: "department" },
  {
    header: t("dashboardComponentsA.ipd.columns.nextRound"),
    accessor: "nextRound",
    render: (row) => <bdi>{row.nextRound}</bdi>,
  },
  { header: t("dashboardComponentsA.ipd.columns.currentWard"), accessor: "ward" },
  {
    header: t("dashboardComponentsA.shared.status"),
    accessor: "status",
    render: (row) => {
      let colorClass = "";
      if (row.status === "Ongoing") colorClass = "text-blue-500 font-semibold";
      else if (row.status === "Scheduled")
        colorClass = "text-yellow-500 font-semibold";
      else if (row.status === "Completed")
        colorClass = "text-green-500 font-semibold";
      return (
        <span className={colorClass}>
          {t(`dashboardComponentsA.ipd.status.${keySlug(row.status)}`, { defaultValue: row.status })}
        </span>
      );
    },
  },
];

const patientData2 = [
  {
    doctor: "Dr. Smith",
    department: "Cardiology",
    nextRound: "10:00 AM",
    ward: "A1",
    status: "Ongoing",
  },
  {
    doctor: "Dr. Adams",
    department: "Neurology",
    nextRound: "12:00 PM",
    ward: "B2",
    status: "Scheduled",
  },
  {
    doctor: "Dr. Lee",
    department: "ICU",
    nextRound: "2:00 PM",
    ward: "C3",
    status: "Completed",
  },
  {
    doctor: "Dr. Smith",
    department: "Cardiology",
    nextRound: "10:00 AM",
    ward: "A1",
    status: "Ongoing",
  },
  {
    doctor: "Dr. Adams",
    department: "Neurology",
    nextRound: "12:00 PM",
    ward: "B2",
    status: "Scheduled",
  },
  {
    doctor: "Dr. Lee",
    department: "ICU",
    nextRound: "2:00 PM",
    ward: "C3",
    status: "Completed",
  },
  {
    doctor: "Dr. Smith",
    department: "Cardiology",
    nextRound: "10:00 AM",
    ward: "A1",
    status: "Ongoing",
  },
  {
    doctor: "Dr. Adams",
    department: "Neurology",
    nextRound: "12:00 PM",
    ward: "B2",
    status: "Scheduled",
  },
  {
    doctor: "Dr. Lee",
    department: "ICU",
    nextRound: "2:00 PM",
    ward: "C3",
    status: "Completed",
  },
  {
    doctor: "Dr. Smith",
    department: "Cardiology",
    nextRound: "10:00 AM",
    ward: "A1",
    status: "Ongoing",
  },
  {
    doctor: "Dr. Adams",
    department: "Neurology",
    nextRound: "12:00 PM",
    ward: "B2",
    status: "Scheduled",
  },
  {
    doctor: "Dr. Lee",
    department: "ICU",
    nextRound: "2:00 PM",
    ward: "C3",
    status: "Completed",
  },
];

// Ward-wise data
const wardData = [
  { ward: "Ward 1", patients: 30 },
  { ward: "Ward 2", patients: 20 },
  { ward: "Ward 3", patients: 50 },
  { ward: "Ward 4", patients: 15 },
  { ward: "Ward 5", patients: 40 },
];

// Bed occupancy
const bedOccupancy = [
  { label: "Occupied", value: 120, color: "#E8A82C" },
  { label: "Available", value: 60, color: "#4ade80" },
  { label: "Maintenance", value: 20, color: "#f87171" },
];

// Billing summary
const billingData = [
  { name: "Collected", value: 5000, color: "#446986" },
  { name: "Pending", value: 2000, color: "#E8A82C" },
  { name: "Insurance Claims", value: 1000, color: "#f87171" },
];

const IpdComponent = () => {
  const t = useT("dashboard");
  const patientColumns = getPatientColumns(t);
  const patientColumns2 = getRoundColumns(t);
  const translatedBillingData = billingData.map((item) => ({
    ...item,
    name: t(`dashboardComponentsA.ipd.billing.${keySlug(item.name)}`, { defaultValue: item.name }),
  }));

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsA.shared.welcome")}
      </h2>

      <StatsGrid
        cards={[
          { icon: FaBed, title: t("dashboardComponentsA.ipd.stats.totalAdmitted"), value: 500 },
          {
            icon: FaBuilding,
            title: t("dashboardComponentsA.ipd.stats.newAdmissions"),
            value: 100,
          },
          { icon: FcHome, title: t("dashboardComponentsA.ipd.stats.discharges"), value: 12 },
          { icon: TbUrgent, title: t("dashboardComponentsA.ipd.stats.critical"), value: 32 },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Left Section */}
        <div className="w-full xl:w-2/3 space-y-6">
          {/* Patient Table */}
          <div>
            <h3 className="font-semibold text-lg mb-2">
              {t("dashboardComponentsA.ipd.patientAdmission")}
            </h3>
            <DataTable
              columns={patientColumns}
              data={patientData}
              height="300px"
            />
          </div>

          {/* Doctor Rounds */}
          <div>
            <h3 className="font-semibold text-lg mb-2">
              {t("dashboardComponentsA.ipd.doctorRounds")}
            </h3>
            <DataTable
              columns={patientColumns2}
              data={patientData2}
              height="300px"
            />
          </div>

          {/* Ward-wise Patient Distribution */}
          <div>
            <h3 className="font-semibold text-lg mb-2">
              {t("dashboardComponentsA.ipd.wardDistribution")}
            </h3>

            <div className="bg-white rounded-lg p-5 shadow-md mt-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={wardData}
                  margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                >
                  <XAxis dataKey="ward" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="patients"
                    radius={[50, 50, 0, 0]}
                    fill="#446986"
                    barSize={40}
                  >
                    {wardData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#446986" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full xl:w-1/3 space-y-6">
          {/* Bed Occupancy */}
          <div>
            <h3 className="font-semibold mb-2">
              <div className="flex items-center justify-between">
                {" "}
                {t("dashboardComponentsA.ipd.bedOccupancy")}
                <div className="text-[#446986]">
                  {" "}
                  {t("dashboardComponentsA.ipd.totalBeds")}: <bdi>{totalbeds}</bdi>
                </div>
              </div>
            </h3>
            <div className="bg-white rounded-lg p-5 shadow-md mt-6 overflow-hidden">
              {bedOccupancy.map((item, idx) => (
                <div key={idx} className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span>
                      {t(`dashboardComponentsA.ipd.bed.${keySlug(item.label)}`, {
                        defaultValue: item.label,
                      })}
                    </span>
                    <span>{item.value}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full`}
                      style={{
                        width: `${(item.value / totalbeds) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Alerts */}
          <div>
            <h3 className="font-semibold mb-2  mt-8">
              {t("dashboardComponentsA.ipd.alerts.title")}
            </h3>
            <div className="bg-white rounded-lg p-5 shadow-md  mt-5">
              <div className="space-y-2">
                <div className="p-3 bg-gray-100 rounded-md text-gray-500 border border-red-500">
                  {t("dashboardComponentsA.ipd.alerts.criticalPatient")}
                </div>
                <div className="p-3 bg-gray-100 rounded-md text-gray-500 border border-red-500">
                  {t("dashboardComponentsA.ipd.alerts.pendingDischarge", { count: 3 })}
                </div>
                <div className="p-3 bg-gray-100 rounded-md text-gray-500 border border-red-500">
                  {t("dashboardComponentsA.ipd.alerts.insuranceClaim")}
                </div>
                <div className="p-3 bg-gray-100 rounded-md text-gray-500 border border-red-500">
                  {t("dashboardComponentsA.ipd.alerts.bedsMaintenance", { count: 4 })}
                </div>
              </div>
            </div>
          </div>

          {/* Billing */}
          <div>
            <h3 className="font-semibold mb-2  mt-8">
              {t("dashboardComponentsA.ipd.billingSummary")}
            </h3>
            <div className="bg-white rounded-lg p-5 shadow-md  mt-5 overflow-hidden">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={translatedBillingData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    label={({ name, value }) => `${name}: $${value}`}
                  >
                    {translatedBillingData.map((entry, index) => (
                      <PieCell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IpdComponent;
