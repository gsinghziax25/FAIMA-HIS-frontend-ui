"use client";
import React, { useState, useMemo } from "react";
import { IoAddCircleOutline } from "react-icons/io5";
import { ImBin } from "react-icons/im";
import { MdRemoveRedEye } from "react-icons/md";
import { useRouter } from "next/navigation";
import DataTable from "@/components/reuseableComponents/DataTable";
import Swal from "sweetalert2";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const ComingSoonPage = () => {
  const t = useT("dashboard");
  const { lang } = useLocaleFormat();
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const nowLabel = new Date().toLocaleString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const patientData = [
    {
      id: 1,
      name: "John Doe",
      age: 32,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 2,
      name: "Rita Sharma",
      age: 28,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
    {
      id: 3,
      name: "Arjun Patel",
      age: 45,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 4,
      name: "Priya Singh",
      age: 36,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
    {
      id: 5,
      name: "Mohit Verma",
      age: 39,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 6,
      name: "Neha Gupta",
      age: 29,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
    {
      id: 7,
      name: "Vikas Rao",
      age: 41,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 8,
      name: "Deepak Mehta",
      age: 50,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
    {
      id: 9,
      name: "Anjali Das",
      age: 35,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 10,
      name: "Sameer Khan",
      age: 27,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
    {
      id: 11,
      name: "Rohit Yadav",
      age: 33,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 12,
      name: "Kavita Joshi",
      age: 42,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
    {
      id: 13,
      name: "Harish Nair",
      age: 38,
      gender: "Male",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "pending",
    },
    {
      id: 14,
      name: "Sonal Kapoor",
      age: 31,
      gender: "Female",
      room: "Ward 2",
      doctor: "Mr. Smith",
      date: nowLabel,
      diagnose: "Lorem ipsum dolor sit amet",
      status: "complete",
    },
  ];

  // 🔍 Filter data based on search term
  const filteredData = useMemo(() => {
    return patientData.filter(
      (patient) =>
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.phone.includes(searchTerm),
    );
  }, [searchTerm, patientData]);

  // 📄 Pagination calculations
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  // 🧩 Columns
  const patientColumns = [
    {
      header: (
        <input
          type="checkbox"
          className="cursor-pointer"
          checked={
            selectedPatients.length === currentData.length &&
            currentData.length > 0
          }
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedPatients(currentData.map((p) => p.id));
            } else {
              setSelectedPatients([]);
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
    { header: t("nurse.columns.patientName"), accessor: "name" },
    { header: t("nurse.columns.roomNo"), accessor: "room" },
    {
      header: t("nurse.columns.gender"),
      accessor: "gender",
      render: (row) =>
        t(`nurse.gender.${keySlug(row.gender)}`, { defaultValue: row.gender }),
    },
    {
      header: t("nurse.columns.dateTime"),
      accessor: "date",
      render: (row) => <bdi>{row.date}</bdi>,
    },
    { header: t("nurse.columns.diagnose"), accessor: "diagnose" },
    { header: t("nurse.columns.consultDoctor"), accessor: "doctor" },
    {
      header: t("nurse.columns.taskStatus"),
      accessor: "status",
      render: (row) => (
        <div
          className={`font-medium ${
            row.status === "complete" ? "text-green-600" : "text-yellow-500"
          }`}
        >
          {t(`nurse.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          })}
        </div>
      ),
    },
    {
      header: t("nurse.columns.action"),
      accessor: "action",
      render: (row) => (
        <button
          className="font-semibold"
          onClick={() => router.push(`/dashboard/nurse/${row.id}`)}
        >
          <MdRemoveRedEye className="w-5 h-5 cursor-pointer buttononly buttononlyhover" />
        </button>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      {/* Header */}
      <div className="mt-5">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          <h1 className="text-2xl font-medium">{t("nurse.title")}</h1>

          <div className="flex flex-wrap items-center gap-3">
            {/* Disabled Patient List */}
            <div className="">
              <input
                type="text"
                className="rounded-full px-4 py-2 border border-gray-400 w-full  md:max-w-[270px] focus:border-[#446986] focus:ring-1 focus:ring-[#446986] outline-none transition-colors "
                placeholder={t("nurse.searchPlaceholder")}
              />
            </div>
            {/* Add Patient */}
            <div className="flex items-center gap-2 rounded-full buttonclasscss text-white cursor-pointer px-3 py-2">
              <IoAddCircleOutline />
              <span>{t("nurse.addPatient")}</span>
            </div>

            {/* Delete Icon */}
            <div
              className={`inline-flex items-center justify-center rounded-full px-3 py-2 ${
                selectedPatients.length > 0
                  ? "bg-red-500 text-white  cursor-pointer "
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
              onClick={() => {
                if (selectedPatients.length === 0) return;

                Swal.fire({
                  // title: 'Are you sure?',
                  text: t("nurse.delete.confirm", {
                    count: selectedPatients.length,
                  }),
                  // icon: 'warning',
                  showCancelButton: true,
                  confirmButtonColor: "#446986",
                  cancelButtonColor: "#D9D9D9",
                  confirmButtonText: t("nurse.delete.confirmButton"),
                  cancelButtonText: t("common.cancel"),
                }).then((result) => {
                  if (result.isConfirmed) {
                    // Do your deletion logic here
                    // For example, remove selected patients from the state
                    const remainingPatients = patientData.filter(
                      (p) => !selectedPatients.includes(p.id),
                    );
                    setSelectedPatients([]);
                    Swal.fire({
                      title: t("nurse.delete.doneTitle"),
                      text: t("nurse.delete.doneText"),
                      icon: "success",
                      confirmButtonText: t("nurse.delete.ok"),
                      confirmButtonColor: "#446986",
                      customClass: {
                        title: "swal-title-custom",
                      },
                    });
                    // If using API call to delete, call your API here
                  }
                });
              }}
            >
              <ImBin />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-end items-center gap-3 mt-8">
          <select
            className="border border-gray-300 px-4 py-2 rounded-full cursor-pointer"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(parseInt(e.target.value));
              setCurrentPage(1); // reset to first page on change
            }}
          >
            <option value={10}>10</option>
            <option value={12}>12</option>
            <option value={15}>15</option>
          </select>
        </div>

        {/* Data Table */}
        <div className="mt-5">
          <DataTable
            height={"auto"}
            columns={patientColumns}
            data={currentData}
          />
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-center  items-center mt-8 text-sm text-gray-700">
          <div className="flex gap-2 justify-center  items-center">
            <button
              className={`px-4 py-2 rounded-lg border ${
                currentPage === 1
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-200 text-black border-black cursor-pointer"
              }`}
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              {t("nurse.pagination.prev")}
            </button>
            <span>
              <Trans
                t={t}
                i18nKey="nurse.pagination.pageOf"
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
              {t("nurse.pagination.next")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;
