import React from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { FaPrescriptionBottleMedical } from "react-icons/fa6";
import { RiMedicineBottleLine } from "react-icons/ri";
import { FaFlaskVial } from "react-icons/fa6";
import { GiMedicines } from "react-icons/gi";
import { BsCardChecklist } from "react-icons/bs";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";

const drugUsageData = [
  { month: "Jan", Paracetamol: 50, Amoxicillin: 30, Ibuprofen: 20 },
  { month: "Feb", Paracetamol: 40, Amoxicillin: 25, Ibuprofen: 35 },
  { month: "Mar", Paracetamol: 60, Amoxicillin: 35, Ibuprofen: 25 },
  { month: "Apr", Paracetamol: 55, Amoxicillin: 30, Ibuprofen: 40 },
  { month: "May", Paracetamol: 70, Amoxicillin: 45, Ibuprofen: 30 },
  { month: "Jun", Paracetamol: 65, Amoxicillin: 50, Ibuprofen: 20 },
  { month: "Jul", Paracetamol: 80, Amoxicillin: 40, Ibuprofen: 50 },
  { month: "Aug", Paracetamol: 75, Amoxicillin: 35, Ibuprofen: 45 },
  { month: "Sep", Paracetamol: 60, Amoxicillin: 30, Ibuprofen: 25 },
  { month: "Oct", Paracetamol: 85, Amoxicillin: 55, Ibuprofen: 35 },
  { month: "Nov", Paracetamol: 90, Amoxicillin: 50, Ibuprofen: 40 },
  { month: "Dec", Paracetamol: 95, Amoxicillin: 60, Ibuprofen: 50 },
];
const overallDrugUsage = [
  {
    name: "Paracetamol",
    value: drugUsageData.reduce((sum, d) => sum + d.Paracetamol, 0),
  },
  {
    name: "Amoxicillin",
    value: drugUsageData.reduce((sum, d) => sum + d.Amoxicillin, 0),
  },
  {
    name: "Ibuprofen",
    value: drugUsageData.reduce((sum, d) => sum + d.Ibuprofen, 0),
  },
];

const colors = {
  Paracetamol: "#162B40",
  Amoxicillin: "#FACC15",
  Ibuprofen: "#EF4444",
};
// ✅ Table column configurations
const getAppointmentColumns = (t) => [
  { header: t("dashboardComponentsC.pharmacist.cols.prescriptionId"), accessor: "id" },
  { header: t("dashboardComponentsC.pharmacist.cols.patient"), accessor: "patient" },
  { header: t("dashboardComponentsC.pharmacist.cols.doctor"), accessor: "doctor" },
  {
    header: t("dashboardComponentsC.shared.status"),
    accessor: "status",
    render: (row) => (
      <span
        className={`px-3 py-1 rounded-full font-semibold ${
          row.status === "Delivered"
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {t(`dashboardComponentsC.pharmacist.status.${keySlug(row.status)}`, {
          defaultValue: row.status,
        })}
      </span>
    ),
  },
  { header: t("dashboardComponentsC.pharmacist.cols.date"), accessor: "date" },
  {
    header: t("dashboardComponentsC.shared.action"),
    render: () => (
      <button className="text-sm text-blue-600 hover:underline cursor-pointer">
        {t("common.view")}
      </button>
    ),
  },
];

const getAppointmentColumns2 = (t) => [
  { header: t("dashboardComponentsC.pharmacist.cols.drug"), accessor: "drug" },
  { header: t("dashboardComponentsC.pharmacist.cols.currentStock"), accessor: "stock" },
  { header: t("dashboardComponentsC.pharmacist.cols.minLevel"), accessor: "minLevel" },
  {
    header: t("dashboardComponentsC.shared.status"),
    accessor: "status",
    render: (row) => (
      <span
        className={`px-3 py-1 rounded-full font-semibold ${
          row.status === "OK"
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {t(`dashboardComponentsC.pharmacist.status.${keySlug(row.status)}`, {
          defaultValue: row.status,
        })}
      </span>
    ),
  },
  {
    header: t("dashboardComponentsC.shared.action"),
    render: () => (
      <button className="text-sm text-[#162B40] px-3 py-1 hover:text-white bg-white hover:bg-[#162B40] border border-[#162B40] rounded-xl cursor-pointer">
        {t("dashboardComponentsC.pharmacist.record")}
      </button>
    ),
  },
];

// ✅ Dummy Prescriptions
const dummyAppointments = [
  {
    id: "RX-001",
    patient: "John Doe",
    doctor: "Dr. Smith",
    status: "Delivered",
    date: "2025-10-10",
  },
  {
    id: "RX-002",
    patient: "Jane Johnson",
    doctor: "Dr. Adams",
    status: "Pending",
    date: "2025-10-11",
  },
  {
    id: "RX-003",
    patient: "Robert Brown",
    doctor: "Dr. Lee",
    status: "Delivered",
    date: "2025-10-12",
  },
  {
    id: "RX-004",
    patient: "Emily White",
    doctor: "Dr. Clark",
    status: "Pending",
    date: "2025-10-13",
  },
];

// ✅ Dummy Low Stock Alerts
const dummyAppointments2 = [
  { drug: "Paracetamol 500mg", stock: 12, minLevel: 30, status: "Low" },
  { drug: "Amoxicillin 250mg", stock: 55, minLevel: 40, status: "OK" },
  { drug: "Cough Syrup 100ml", stock: 8, minLevel: 20, status: "Low" },
  { drug: "Ibuprofen 200mg", stock: 25, minLevel: 25, status: "OK" },
  { drug: "Vitamin D Tablets", stock: 5, minLevel: 15, status: "Low" },
];
const totalDrugUsagePerMonth = drugUsageData.map((item) => ({
  month: item.month,
  total: item.Paracetamol + item.Amoxicillin + item.Ibuprofen,
}));

const PharmacistComponent = () => {
  const t = useT("dashboard");
  const appointmentColumns = getAppointmentColumns(t);
  const appointmentColumns2 = getAppointmentColumns2(t);
  const tMonth = (month) =>
    t(`dashboardComponentsC.months.${keySlug(month)}`, { defaultValue: month });

  return (
    <>
      <div className="p-4">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h2 className="text-xl font-semibold mb-2 md:mb-0">
            {t("dashboardComponentsC.shared.welcomeBack")}
          </h2>
        </div>

        {/* Dashboard Cards */}
        <StatsGrid
          cards={[
            {
              icon: FaPrescriptionBottleMedical,
              title: t("dashboardComponentsC.pharmacist.stats.prescriptionsToday"),
              value: 10,
            },
            {
              icon: RiMedicineBottleLine,
              title: t("dashboardComponentsC.pharmacist.stats.pendingDispenses"),
              value: 20,
            },
            { icon: FaFlaskVial, title: t("dashboardComponentsC.pharmacist.stats.lowStock"), value: 1000 },
            { icon: GiMedicines, title: t("dashboardComponentsC.pharmacist.stats.expired"), value: 50 },
            {
              icon: BsCardChecklist,
              title: t("dashboardComponentsC.pharmacist.stats.ordersAwaiting"),
              value: 50,
            },
          ]}
        />
      </div>

      <div className="mt-8 px-4">
        {/* Prescriptions Table */}
        <div className="pt-3 w-full">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold text-lg">{t("dashboardComponentsC.pharmacist.recentPrescriptions")}</div>
            <div className="text-sm text-gray-500 cursor-pointer hover:underline">
              {t("dashboardComponentsC.shared.seeAll")}
            </div>
          </div>
          <DataTable columns={appointmentColumns} data={dummyAppointments} />
        </div>

        {/* Low Stock Table */}
        <div className="pt-8 w-full">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold text-lg">{t("dashboardComponentsC.pharmacist.lowStockAlerts")}</div>
            <div className="text-sm text-gray-500 cursor-pointer hover:underline">
              {t("dashboardComponentsC.shared.seeAll")}
            </div>
          </div>
          <DataTable columns={appointmentColumns2} data={dummyAppointments2} />
        </div>

        <div className="pt-8 w-full">
          <div className="mb-3">
            <div className="font-semibold text-lg">{t("dashboardComponentsC.pharmacist.analytics")}</div>
          </div>
          <div className="flex flex-col md:flex-row tems-center gap-5">
            <div className="mt-5 bg-white rounded-xl p-5 shadow-md w-full ">
              <p>{t("dashboardComponentsC.pharmacist.dispensedMedicines")}</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={drugUsageData}
                  margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickFormatter={tMonth} />
                  <YAxis />
                  <Tooltip labelFormatter={tMonth} />
                  <Bar
                    dataKey="Paracetamol"
                    fill={colors.Paracetamol}
                    radius={[50, 50, 0, 0]}
                  />
                  <Bar
                    dataKey="Amoxicillin"
                    fill={colors.Amoxicillin}
                    radius={[50, 50, 0, 0]}
                  />
                  <Bar
                    dataKey="Ibuprofen"
                    fill={colors.Ibuprofen}
                    radius={[50, 50, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="p-3 mt-5 bg-white rounded-xl shadow-md w-full h-92">
              <p>{t("dashboardComponentsC.pharmacist.prescriptionStatus")}</p>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={overallDrugUsage}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    label
                  >
                    {overallDrugUsage.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 mt-5 bg-white rounded-xl shadow-md w-full h-80 md:h-92">
              <p>{t("dashboardComponentsC.pharmacist.monthlyDrugUsage")}</p>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={totalDrugUsagePerMonth}
                  margin={{ top: 30, right: 20, left: 0, bottom: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickFormatter={tMonth} />
                  <YAxis />
                  <Tooltip labelFormatter={tMonth} />
                  <Bar
                    dataKey="total"
                    name={t("dashboardComponentsC.pharmacist.total")}
                    fill="#162B40"
                    radius={[10, 10, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PharmacistComponent;
