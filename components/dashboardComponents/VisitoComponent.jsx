import React, { useState } from "react";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import { RiUserCommunityLine } from "react-icons/ri";
import { FaCarTunnel } from "react-icons/fa6";
import { MdDisabledVisible } from "react-icons/md";
import { LuFileChartPie } from "react-icons/lu";
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from "recharts";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Dummy Data
const visitorData = [
  {
    name: "John Doe",
    purpose: "Meeting",
    department: "HR",
    host: "Alice",
    checkIn: "10:00 AM",
    checkOut: "12:00 PM",
    status: "Waiting",
  },
  {
    name: "Jane Roe",
    purpose: "Delivery",
    department: "Logistics",
    host: "Bob",
    checkIn: "09:00 AM",
    checkOut: "10:30 AM",
    status: "Checked-In",
  },
  {
    name: "Ali Khan",
    purpose: "Consultation",
    department: "IT",
    host: "Charlie",
    checkIn: "11:00 AM",
    checkOut: "12:00 PM",
    status: "Completed",
  },
  {
    name: "John Doe",
    purpose: "Meeting",
    department: "HR",
    host: "Alice",
    checkIn: "10:00 AM",
    checkOut: "12:00 PM",
    status: "Waiting",
  },
  {
    name: "Jane Roe",
    purpose: "Delivery",
    department: "Logistics",
    host: "Bob",
    checkIn: "09:00 AM",
    checkOut: "10:30 AM",
    status: "Checked-In",
  },
  {
    name: "Ali Khan",
    purpose: "Consultation",
    department: "IT",
    host: "Charlie",
    checkIn: "11:00 AM",
    checkOut: "12:00 PM",
    status: "Completed",
  },
  {
    name: "John Doe",
    purpose: "Meeting",
    department: "HR",
    host: "Alice",
    checkIn: "10:00 AM",
    checkOut: "12:00 PM",
    status: "Waiting",
  },
  {
    name: "Jane Roe",
    purpose: "Delivery",
    department: "Logistics",
    host: "Bob",
    checkIn: "09:00 AM",
    checkOut: "10:30 AM",
    status: "Checked-In",
  },
  {
    name: "Ali Khan",
    purpose: "Consultation",
    department: "IT",
    host: "Charlie",
    checkIn: "11:00 AM",
    checkOut: "12:00 PM",
    status: "Completed",
  },
];

const reservationsData = [
  {
    id: "RES001",
    visitor: "John Doe",
    vehicle: "MH12AB1234",
    date: "2025-10-16",
    time: "10:00 AM",
    status: "Active",
  },
  {
    id: "RES002",
    visitor: "Jane Roe",
    vehicle: "MH12CD5678",
    date: "2025-10-16",
    time: "11:00 AM",
    status: "Expired",
  },
  {
    id: "RES003",
    visitor: "Ali Khan",
    vehicle: "MH12EF9012",
    date: "2025-10-17",
    time: "09:00 AM",
    status: "Upcoming",
  },
  {
    id: "RES001",
    visitor: "John Doe",
    vehicle: "MH12AB1234",
    date: "2025-10-16",
    time: "10:00 AM",
    status: "Active",
  },
  {
    id: "RES002",
    visitor: "Jane Roe",
    vehicle: "MH12CD5678",
    date: "2025-10-16",
    time: "11:00 AM",
    status: "Expired",
  },
  {
    id: "RES003",
    visitor: "Ali Khan",
    vehicle: "MH12EF9012",
    date: "2025-10-17",
    time: "09:00 AM",
    status: "Upcoming",
  },
  {
    id: "RES001",
    visitor: "John Doe",
    vehicle: "MH12AB1234",
    date: "2025-10-16",
    time: "10:00 AM",
    status: "Active",
  },
  {
    id: "RES002",
    visitor: "Jane Roe",
    vehicle: "MH12CD5678",
    date: "2025-10-16",
    time: "11:00 AM",
    status: "Expired",
  },
  {
    id: "RES003",
    visitor: "Ali Khan",
    vehicle: "MH12EF9012",
    date: "2025-10-17",
    time: "09:00 AM",
    status: "Upcoming",
  },
];

const parkingZones = [
  { zone: "A", value: 200, color: "#4ade80" },
  { zone: "B", value: 200, color: "#E8A82C" },
  { zone: "C", value: 100, color: "#f87171" },
];

const VisitoComponent = () => {
  const t = useT("dashboard");
  const [passesFilter, setPassesFilter] = useState("today");

  const parkingData = parkingZones.map((z) => ({
    ...z,
    name: t("dashboardComponentsB.visitor.parking.zone", { zone: z.zone }),
  }));
  const remainingLabel = t("dashboardComponentsB.visitor.passes.remaining");

  // Dummy data for passes, separate for today and week for demo
  const passesDataToday = [
    { name: t("dashboardComponentsB.visitor.passes.todayEntry"), value: 70, color: "#446986" },
    { name: remainingLabel, value: 30, color: "#ccc" },
  ];
  const passesDataWeek = [
    { name: t("dashboardComponentsB.visitor.passes.weekEntry"), value: 400, color: "#446986" },
    { name: remainingLabel, value: 100, color: "#ccc" },
  ];

  const filteredPassesData =
    passesFilter === "today" ? passesDataToday : passesDataWeek;

  // Columns for tables
  const visitorColumns = [
    { header: t("dashboardComponentsB.visitor.visitors.columns.name"), accessor: "name" },
    { header: t("dashboardComponentsB.visitor.visitors.columns.purpose"), accessor: "purpose" },
    { header: t("dashboardComponentsB.visitor.visitors.columns.department"), accessor: "department" },
    { header: t("dashboardComponentsB.visitor.visitors.columns.host"), accessor: "host" },
    { header: t("dashboardComponentsB.visitor.visitors.columns.checkIn"), accessor: "checkIn" },
    { header: t("dashboardComponentsB.visitor.visitors.columns.checkOut"), accessor: "checkOut" },
    {
      header: t("dashboardComponentsB.visitor.visitors.columns.status"),
      accessor: "status",
      render: (row) => {
        const color =
          row.status === "Waiting"
            ? "text-red-500"
            : row.status === "Checked-In"
              ? "text-yellow-500"
              : "text-green-500";
        return (
          <span className={`${color} font-semibold`}>
            {t(`dashboardComponentsB.visitor.visitors.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
  ];

  const reservationColumns = [
    { header: t("dashboardComponentsB.visitor.reservations.columns.id"), accessor: "id" },
    { header: t("dashboardComponentsB.visitor.reservations.columns.visitor"), accessor: "visitor" },
    { header: t("dashboardComponentsB.visitor.reservations.columns.vehicle"), accessor: "vehicle" },
    { header: t("dashboardComponentsB.visitor.reservations.columns.date"), accessor: "date" },
    { header: t("dashboardComponentsB.visitor.reservations.columns.time"), accessor: "time" },
    {
      header: t("dashboardComponentsB.visitor.reservations.columns.status"),
      accessor: "status",
      render: (row) => {
        const color =
          row.status === "Active"
            ? "text-green-500"
            : row.status === "Upcoming"
              ? "text-yellow-500"
              : "text-red-500";
        return (
          <span className={`${color} font-semibold`}>
            {t(`dashboardComponentsB.visitor.reservations.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8">
      <h2 className="text-xl md:text-2xl font-semibold mb-2">
        {t("dashboardComponentsB.visitor.welcome")}
      </h2>

      <StatsGrid
        cards={[
          {
            icon: RiUserCommunityLine,
            title: t("dashboardComponentsB.visitor.cards.registeredVisitors"),
            value: 500,
          },
          { icon: FaCarTunnel, title: t("dashboardComponentsB.visitor.cards.parkingSpaces"), value: 500 },
          { icon: MdDisabledVisible, title: t("dashboardComponentsB.visitor.cards.ongoingVisits"), value: 12 },
          { icon: LuFileChartPie, title: t("dashboardComponentsB.visitor.cards.todaysReservations"), value: 32 },
        ]}
      />

      <div className="flex flex-col xl:flex-row gap-6 w-full">
        {/* Left Section */}
        <div className="w-full xl:w-2/3 space-y-6">
          {/* Visitors Table */}
          <div>
            <h3 className="font-semibold text-lg mb-2">
              {t("dashboardComponentsB.visitor.visitors.title")}
            </h3>
            <DataTable columns={visitorColumns} data={visitorData} />
          </div>

          {/* Reservations Table */}
          <div>
            <h3 className="font-semibold text-lg mb-2">
              {t("dashboardComponentsB.visitor.reservations.title")}
            </h3>
            <DataTable columns={reservationColumns} data={reservationsData} />
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full xl:w-1/3 space-y-6">
          {/* Passes Donut */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold mb-2">{t("dashboardComponentsB.visitor.passes.title")}</h3>
              <select
                value={passesFilter}
                onChange={(e) => setPassesFilter(e.target.value)}
                className="border rounded p-1"
              >
                <option value="today">{t("dashboardComponentsB.visitor.passes.today")}</option>
                <option value="week">{t("dashboardComponentsB.visitor.passes.week")}</option>
              </select>
            </div>
            <div className="bg-white rounded-lg p-5 shadow-md mt-2 w-full h-72 mt-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={filteredPassesData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {filteredPassesData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Parking Donut */}
          <div>
            <h3 className="font-semibold mb-2">{t("dashboardComponentsB.visitor.parking.title")}</h3>
            <div className="bg-white rounded-lg p-5 shadow-md mt-2 w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={parkingData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {parkingData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Alerts */}
          <div>
            <h3 className="font-semibold mb-2">{t("dashboardComponentsB.visitor.alerts.title")}</h3>
            <div className="bg-white rounded-lg p-5 shadow-md mt-2 w-full">
              <ul className=" ps-5 space-y-2">
                <li className="text-gray-800 p-3 border border-red-600 rounded-lg bg-gray-200">
                  {t("dashboardComponentsB.visitor.alerts.accessExpiring", { name: "John Doe" })}
                </li>
                <li className="text-gray-800 p-3 border border-red-600 rounded-lg bg-gray-200">
                  {t("dashboardComponentsB.visitor.alerts.zoneNearlyFull", { zone: "B" })}
                </li>
                <li className="text-gray-800 p-3 border border-red-600 rounded-lg bg-gray-200">
                  {t("dashboardComponentsB.visitor.alerts.unauthorizedVehicle")}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitoComponent;
