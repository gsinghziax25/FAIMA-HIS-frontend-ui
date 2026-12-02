"use client";
import React, { useState, useMemo } from "react";
import { IoAddCircleOutline } from "react-icons/io5";
import { TbDisabled } from "react-icons/tb";
import { ImBin } from "react-icons/im";
import { MdRemoveRedEye } from "react-icons/md";
import { useRouter } from "next/navigation";
import DataTable from "@/components/reuseableComponents/DataTable";
import Swal from "sweetalert2";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import Pagination from "@/components/reuseableComponents/Pagination";

const ComingSoonPage = () => {
  const t = useT("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const patientData = [
    {
      id: 1,
      name: "John Doe",
      age: 32,
      gender: "Male",
      phone: "9876543210",
      guardian: "Jane Doe",
      address: "New Delhi",
      dead: "No",
    },
    {
      id: 2,
      name: "Rita Sharma",
      age: 28,
      gender: "Female",
      phone: "9123456780",
      guardian: "Amit Sharma",
      address: "Mumbai",
      dead: "No",
    },
    {
      id: 3,
      name: "Arjun Patel",
      age: 45,
      gender: "Male",
      phone: "9822112233",
      guardian: "Seema Patel",
      address: "Ahmedabad",
      dead: "Yes",
    },
    {
      id: 4,
      name: "Priya Singh",
      age: 36,
      gender: "Female",
      phone: "9090909090",
      guardian: "Raj Singh",
      address: "Jaipur",
      dead: "No",
    },
    {
      id: 5,
      name: "Mohit Verma",
      age: 39,
      gender: "Male",
      phone: "9812345678",
      guardian: "Sunita Verma",
      address: "Lucknow",
      dead: "No",
    },
    {
      id: 6,
      name: "Neha Gupta",
      age: 29,
      gender: "Female",
      phone: "9876500000",
      guardian: "Vijay Gupta",
      address: "Chandigarh",
      dead: "No",
    },
    {
      id: 7,
      name: "Vikas Rao",
      age: 41,
      gender: "Male",
      phone: "9812312312",
      guardian: "Kiran Rao",
      address: "Hyderabad",
      dead: "No",
    },
    {
      id: 8,
      name: "Deepak Mehta",
      age: 50,
      gender: "Male",
      phone: "9898989898",
      guardian: "Sita Mehta",
      address: "Pune",
      dead: "Yes",
    },
    {
      id: 9,
      name: "Anjali Das",
      age: 35,
      gender: "Female",
      phone: "9091919191",
      guardian: "Arun Das",
      address: "Kolkata",
      dead: "No",
    },
    {
      id: 10,
      name: "Sameer Khan",
      age: 27,
      gender: "Male",
      phone: "9222222222",
      guardian: "Rehana Khan",
      address: "Bhopal",
      dead: "No",
    },
    {
      id: 11,
      name: "Rohit Yadav",
      age: 33,
      gender: "Male",
      phone: "9111111111",
      guardian: "Suman Yadav",
      address: "Patna",
      dead: "No",
    },
    {
      id: 12,
      name: "Kavita Joshi",
      age: 42,
      gender: "Female",
      phone: "9333333333",
      guardian: "Nilesh Joshi",
      address: "Indore",
      dead: "No",
    },
    {
      id: 13,
      name: "Harish Nair",
      age: 38,
      gender: "Male",
      phone: "9444444444",
      guardian: "Rekha Nair",
      address: "Kochi",
      dead: "No",
    },
    {
      id: 14,
      name: "Sonal Kapoor",
      age: 31,
      gender: "Female",
      phone: "9555555555",
      guardian: "Anil Kapoor",
      address: "Delhi",
      dead: "No",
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
  const startItem = startIndex + 1;
  const endItem = Math.min(
    startIndex + currentData.length,
    filteredData.length,
  );
  const totalItems = filteredData.length;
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
    {
      header: t("allPatients.columns.name"),
      accessor: "name",
      sortable: true,
      columnSearchable: true,
    },
    { header: t("allPatients.columns.age"), accessor: "age" },
    {
      header: t("allPatients.columns.gender"),
      accessor: "gender",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("allPatients.columns.phone"),
      accessor: "phone",
      sortable: true,
      columnSearchable: true,
      render: (row) => <bdi>{row.phone}</bdi>,
    },
    {
      header: t("allPatients.columns.guardian"),
      accessor: "guardian",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("allPatients.columns.address"),
      accessor: "address",
      sortable: true,
      columnSearchable: true,
    },
    { header: t("allPatients.columns.dead"), accessor: "dead" },
    {
      header: t("allPatients.columns.action"),
      accessor: "action",
      render: (row) => (
        <button
          className="font-semibold"
          onClick={() => router.push(`/dashboard/allPatients/${row.id}`)}
        >
          <MdRemoveRedEye className="w-5 h-5 cursor-pointer buttononly buttononlyhover" />
        </button>
      ),
    },
  ];

  return (
    <div className="p-5">
      {/* Header */}
      <div className="mt-5 grid grid-cols-1">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          <h1 className="text-2xl font-medium">{t("allPatients.title")}</h1>

          <div className="flex flex-wrap items-center gap-3">
            {/* Add Patient */}
            <div className="flex items-center gap-2 rounded-full buttonclasscss text-white cursor-pointer px-3 py-2">
              <IoAddCircleOutline />
              <span>{t("allPatients.addPatient")}</span>
            </div>

            {/* Disabled Patient List */}
            <div className="flex items-center gap-2 rounded-full buttonclasscss text-white cursor-pointer px-3 py-2">
              <TbDisabled />
              <span>{t("allPatients.disabledList")}</span>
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
                  text: t("allPatients.deleteConfirm", {
                    count: selectedPatients.length,
                  }),
                  // icon: 'warning',
                  showCancelButton: true,
                  confirmButtonColor: "#446986",
                  cancelButtonColor: "#D9D9D9",
                  confirmButtonText: t("allPatients.confirmDelete"),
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
                      title: t("allPatients.deletedTitle"),
                      text: t("allPatients.deletedText"),
                      icon: "success",
                      confirmButtonText: t("allPatients.ok"),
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
          <CustomSelect
            // label="Rows per page"
            name="rowsPerPage"
            value={rowsPerPage}
            options={[
              { label: "5", value: 5 },
              { label: "12", value: 12 },
              { label: "15", value: 15 },
            ]}
            onChange={(value) => {
              setRowsPerPage(parseInt(value));
              setCurrentPage(1); // reset to first page
            }}
          />
        </div>

        {/* Data Table */}
        <div className="mt-5">
          <DataTable
            height={"auto"}
            columns={patientColumns}
            data={currentData}
            pageName={t("allPatients.searchName")}
          />
        </div>

        {/* Pagination Controls */}
        <div className="mt-6 flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="text-sm text-gray-600">
            <Trans
              t={t}
              i18nKey="allPatients.showing"
              values={{ from: startItem, to: endItem, total: totalItems }}
              components={{ strong: <strong /> }}
            />
          </div>

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPrev={() => setCurrentPage((prev) => prev - 1)}
            onNext={() => setCurrentPage((prev) => prev + 1)}
            onPage={(p) => setCurrentPage(p)}
          />
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;
