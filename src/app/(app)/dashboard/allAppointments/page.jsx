"use client";
import React, { useState, useMemo } from "react";
import { IoAddCircleOutline } from "react-icons/io5";
import DataTable from "@/components/reuseableComponents/DataTable";
import { MdRemoveRedEye } from "react-icons/md";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const Page = () => {
  const t = useT("dashboard");
  const [activeTab, setActiveTab] = useState("today");
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  // Base Data
  const patientData = [
    {
      id: 1,
      name: "John Doe",
      appointmentDateTime: "2025-10-22 10:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Confirmed",
    },
    {
      id: 2,
      name: "Rita Sharma",
      appointmentDateTime: "2025-10-22 11:30 AM",
      department: "Dermatology",
      doctor: "Dr. Kapoor",
      status: "Pending",
    },
    {
      id: 3,
      name: "Arjun Patel",
      appointmentDateTime: "2025-10-22 12:15 PM",
      department: "ENT",
      doctor: "Dr. Nair",
      status: "Cancelled",
    },
    {
      id: 4,
      name: "Priya Singh",
      appointmentDateTime: "2025-10-22 02:00 PM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 5,
      name: "Mohit Verma",
      appointmentDateTime: "2025-10-22 03:00 PM",
      department: "Neurology",
      doctor: "Dr. Joshi",
      status: "Pending",
    },
    {
      id: 6,
      name: "Neha Gupta",
      appointmentDateTime: "2025-10-22 04:00 PM",
      department: "Orthopedic",
      doctor: "Dr. Patel",
      status: "Confirmed",
    },
    {
      id: 7,
      name: "Vikas Rao",
      appointmentDateTime: "2025-10-22 05:15 PM",
      department: "General",
      doctor: "Dr. Khan",
      status: "Cancelled",
    },
    {
      id: 8,
      name: "Deepak Mehta",
      appointmentDateTime: "2025-10-22 06:30 PM",
      department: "Pediatrics",
      doctor: "Dr. Das",
      status: "Confirmed",
    },
    {
      id: 9,
      name: "John Doe",
      appointmentDateTime: "2025-10-22 10:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Confirmed",
    },
    {
      id: 10,
      name: "Rita Sharma",
      appointmentDateTime: "2025-10-22 11:30 AM",
      department: "Dermatology",
      doctor: "Dr. Kapoor",
      status: "Pending",
    },
    {
      id: 11,
      name: "Arjun Patel",
      appointmentDateTime: "2025-10-22 12:15 PM",
      department: "ENT",
      doctor: "Dr. Nair",
      status: "Cancelled",
    },
    {
      id: 12,
      name: "Priya Singh",
      appointmentDateTime: "2025-10-22 02:00 PM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 13,
      name: "Mohit Verma",
      appointmentDateTime: "2025-10-22 03:00 PM",
      department: "Neurology",
      doctor: "Dr. Joshi",
      status: "Pending",
    },
    {
      id: 14,
      name: "Neha Gupta",
      appointmentDateTime: "2025-10-22 04:00 PM",
      department: "Orthopedic",
      doctor: "Dr. Patel",
      status: "Confirmed",
    },
    {
      id: 15,
      name: "Vikas Rao",
      appointmentDateTime: "2025-10-22 05:15 PM",
      department: "General",
      doctor: "Dr. Khan",
      status: "Cancelled",
    },
    {
      id: 16,
      name: "Deepak Mehta",
      appointmentDateTime: "2025-10-22 06:30 PM",
      department: "Pediatrics",
      doctor: "Dr. Das",
      status: "Confirmed",
    },
  ];

  const todayData = patientData;
  const upcomingData = [
    {
      id: 101,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
    },
    {
      id: 102,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 103,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
    },
    {
      id: 104,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 105,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
    },
    {
      id: 106,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 107,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
    },
    {
      id: 108,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 109,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
    },
    {
      id: 110,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 111,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
    {
      id: 112,
      name: "Rahul Jain",
      appointmentDateTime: "2025-10-24 09:00 AM",
      department: "Cardiology",
      doctor: "Dr. Mehta",
      status: "Pending",
    },
    {
      id: 113,
      name: "Simran Kaur",
      appointmentDateTime: "2025-10-25 11:00 AM",
      department: "Dental",
      doctor: "Dr. Gupta",
      status: "Confirmed",
    },
  ];
  const oldData = [
    {
      id: 201,
      name: "Aman Tiwari",
      appointmentDateTime: "2025-09-15 02:30 PM",
      department: "Neurology",
      doctor: "Dr. Joshi",
      status: "Cancelled",
    },
    {
      id: 202,
      name: "Sneha Reddy",
      appointmentDateTime: "2025-09-14 01:00 PM",
      department: "Orthopedic",
      doctor: "Dr. Patel",
      status: "Confirmed",
    },
  ];

  // Get current tab's data
  const currentData = useMemo(() => {
    let data;
    if (activeTab === "today") data = todayData;
    else if (activeTab === "upcoming") data = upcomingData;
    else data = oldData;

    // Filter by search
    return data.filter((patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [activeTab, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(currentData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = currentData.slice(startIndex, startIndex + rowsPerPage);

  const columns = [
    {
      header: (
        <input
          type="checkbox"
          className="cursor-pointer"
          checked={
            paginatedData.every((p) => selectedPatients.includes(p.id)) &&
            paginatedData.length > 0
          }
          onChange={(e) => {
            if (e.target.checked) {
              // Add all rows on current page
              const newSelected = [
                ...selectedPatients,
                ...paginatedData
                  .filter((p) => !selectedPatients.includes(p.id))
                  .map((p) => p.id),
              ];
              setSelectedPatients(newSelected);
            } else {
              // Remove all rows on current page
              const newSelected = selectedPatients.filter(
                (id) => !paginatedData.some((p) => p.id === id),
              );
              setSelectedPatients(newSelected);
            }
          }}
        />
      ),
      accessor: "select",
      render: (row) => (
        <input
          type="checkbox"
          className="cursor-pointer"
          checked={selectedPatients.includes(row.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedPatients((prev) => [...prev, row.id]);
            } else {
              setSelectedPatients((prev) => prev.filter((id) => id !== row.id));
            }
          }}
        />
      ),
    },
    { header: t("allAppointments.columns.patientName"), accessor: "name" },
    {
      header: t("allAppointments.columns.dateTime"),
      accessor: "appointmentDateTime",
      render: (row) => <bdi>{row.appointmentDateTime}</bdi>,
    },
    { header: t("allAppointments.columns.department"), accessor: "department" },
    { header: t("allAppointments.columns.doctor"), accessor: "doctor" },
    {
      header: t("allAppointments.columns.status"),
      accessor: "status",
      render: (row) => {
        let colorClass = "";
        if (row.status === "Confirmed") colorClass = "text-green-600";
        else if (row.status === "Pending") colorClass = "text-yellow-500";
        else if (row.status === "Cancelled") colorClass = "text-red-600";

        return (
          <span className={`${colorClass}`}>
            {t(`allAppointments.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        );
      },
    },
    {
      header: t("allAppointments.columns.action"),
      accessor: "action",
      render: (row) => (
        <button
          className="font-semibold"
          onClick={() => router.push(`/dashboard/allAppointments/${row.id}`)}
        >
          <MdRemoveRedEye className="w-5 h-5 cursor-pointer buttononly buttononlyhover" />
        </button>
      ),
    },
  ];

  return (
    <div className="p-3 bg-[#F5F5F5] min-h-screen">
      <h2 className="text-2xl font-semibold">{t("allAppointments.title")}</h2>

      {/* Tabs */}
      <div className="mt-8 flex flex-col lg:flex-row items-center justify-between gap-5">
        <div className="gap-4 grid grid-cols-1 md:grid-cols-3  ">
          {[
            { id: "today", label: t("allAppointments.tabs.today") },
            { id: "upcoming", label: t("allAppointments.tabs.upcoming") },
            { id: "old", label: t("allAppointments.tabs.old") },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
              className={`text-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "underline underline-offset-10 text-[#162b40]"
                  : " text-gray-600 hover:bg-gray-100 cursor-pointer hover:underline hover:underline-offset-10 hover:text-[#162b40]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-full buttonclasscss text-white cursor-pointer px-3 py-2">
          <IoAddCircleOutline size={25} />
          <span>{t("allAppointments.addAppointment")}</span>
        </div>
      </div>

      {/* Search + Rows per page */}
      <div className="flex flex-col md:flex-row justify-end items-center gap-3 mt-8">
        <select
          className="border border-gray-300 px-4 py-2 rounded-full cursor-pointer"
          value={rowsPerPage}
          onChange={(e) => {
            setRowsPerPage(parseInt(e.target.value));
            setCurrentPage(1);
          }}
        >
          <option value={10}>10</option>
          <option value={12}>12</option>
          <option value={15}>15</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="mt-5">
        {paginatedData.length > 0 ? (
          <DataTable height={"auto"} columns={columns} data={paginatedData} />
        ) : (
          <>
            <DataTable height={"auto"} columns={columns} data={paginatedData} />
            <div className="flex justify-center py-4">
              {t("allAppointments.empty")}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-8 text-sm text-gray-700">
        <div className="flex gap-2 justify-center items-center">
          <button
            className={`px-4 py-2 rounded-lg border ${
              currentPage === 1
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-gray-200 text-black border-black cursor-pointer"
            }`}
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            {t("allAppointments.pagination.prev")}
          </button>
          <span>
            <Trans
              t={t}
              i18nKey="allAppointments.pagination.pageOf"
              values={{ current: currentPage, total: totalPages }}
              components={{ strong: <strong /> }}
            />
          </span>
          <button
            className={`px-4 py-2 rounded-lg border ${
              currentPage === totalPages
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-gray-200 text-black border-black cursor-pointer"
            }`}
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
          >
            {t("allAppointments.pagination.next")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Page;
