"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FiPlus, FiEdit } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import DataTable from "@/components/reuseableComponents/DataTable";
import { RiDeleteBin6Line } from "react-icons/ri";
import { confirmDelete } from "@/utils/alertServices";
import { usePatientsQuery } from "@/features/api/patientApi";
import Pagination from "@/components/reuseableComponents/Pagination";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { useT } from "@/lib/i18n/useT";

const PatientMasterPage = () => {
  const t = useT("dashboard");
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(12);

  const {
    data: patients,
    isLoading,
    isError,
    error,
    refetch,
  } = usePatientsQuery();

  const filteredData =
    patients?.data?.filter((row) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        row.patientName?.toLowerCase().includes(q) ||
        row.patientLastName?.toLowerCase().includes(q) ||
        row.emailId?.toLowerCase().includes(q) ||
        row.contactNumber?.toString().includes(q)
      );
    }) || [];

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const columns = [
    {
      header: t("patientMaster.list.columns.name"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div>
          <p className="font-medium">
            {`${row.title || ""} ${row.patientName || ""} ${row.patientMiddleName || ""} ${row.patientLastName || ""}`.trim()}
          </p>
        </div>
      ),
    },
    {
      header: t("patientMaster.list.columns.contact"),
      accessor: "contactNumber",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div>
          <p>
            {row.contactNumber ? (
              <bdi>{row.contactNumber}</bdi>
            ) : (
              t("patientMaster.list.na")
            )}
          </p>
        </div>
      ),
    },
    {
      header: t("patientMaster.list.columns.email"),
      accessor: "emailId",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div>
          <p>
            {row.emailId ? <bdi>{row.emailId}</bdi> : t("patientMaster.list.na")}
          </p>
        </div>
      ),
    },
    {
      header: t("patientMaster.list.columns.gender"),
      accessor: "gender",
      sortable: true,
      render: (row) => (
        <div>
          <p className="capitalize">
            {row.gender === 0
              ? t("patientMaster.list.gender.male")
              : row.gender === 1
                ? t("patientMaster.list.gender.female")
                : row.gender === 2
                  ? t("patientMaster.list.gender.other")
                  : t("patientMaster.list.na")}
          </p>
        </div>
      ),
    },
    {
      header: t("patientMaster.list.columns.age"),
      accessor: "age",
      sortable: true,
      render: (row) => (
        <div>
          <p>{row.age || t("patientMaster.list.na")}</p>
        </div>
      ),
    },
    {
      header: t("patientMaster.list.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive
            ? t("patientMaster.list.active")
            : t("patientMaster.list.inactive")}
        </Button>
      ),
    },
    {
      header: t("common.actions"),
      accessor: "actions",
      render: (row) => (
        <div className="flex gap-2 items-center">
          <Button
            size="icon"
            variant="ghost"
            onClick={() =>
              router.push(`/dashboard/patientMaster/create?id=${row.id}`)
            }
          >
            <FiEdit className="text-blue-600" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handleDelete(row.id)}
          >
            <RiDeleteBin6Line className="text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  const handleDelete = async (id) => {
    const result = await confirmDelete();
    if (result.isConfirmed) {
      console.log("Delete patient:", id);
      // Add delete mutation here when available
    }
  };

  return (
    <div className="p-4 md:p-6 w-full bg-(--main-bg) min-h-[calc(100vh-72px)] mt-18">
      <Card className="border-0 shadow-lg">
        <div className="bg-(--primary) text-white rounded-t-lg p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl 2xl:text-2xl font-bold">
              {t("patientMaster.list.title")}
            </h2>
            <Button
              onClick={() => router.push("/dashboard/patientMaster/create")}
              className="bg-white text-primary hover:bg-gray-100"
            >
              <FiPlus className="me-2" /> {t("patientMaster.list.addPatient")}
            </Button>
          </div>
        </div>

        <div className="p-6">
          <DataTable
            columns={columns}
            data={paginatedData}
            isLoading={isLoading}
            isError={isError}
            error={error}
            pageName={t("patientMaster.list.searchName")}
          />

          <div className="mt-6 flex items-center justify-between">
            <div className="w-28 flex items-center gap-2">
              <span className="text-sm text-gray-700">
                {t("patientMaster.list.rows")}
              </span>
              <CustomSelect
                name="rowsPerPage"
                options={[
                  { label: "12", value: 12 },
                  { label: "24", value: 24 },
                  { label: "48", value: 48 },
                  { label: "100", value: 100 },
                ]}
                value={rowsPerPage}
                onChange={(value) => {
                  setRowsPerPage(value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PatientMasterPage;
