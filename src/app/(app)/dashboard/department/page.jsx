"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";

import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";

import { useDepartmentsQuery } from "@/features/api/departmentApi";
import { getDepartmentTableColumns } from "./constants";
import { useT } from "@/lib/i18n/useT";

const DepartmentPage = () => {
  const t = useT("org");
  const router = useRouter();
  const columns = useMemo(() => getDepartmentTableColumns(router, t), [router, t]);

  const [searchPagination, setSearchPagination] = useState({
    PageNumber: 1,
    PageSize: 10,
    SearchTerm: "",
    FromDate: "",
    ToDate: "",
  });

  const { data: departmentsData, isLoading: isDepartmentLoading } =
    useDepartmentsQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(
    () =>
      departmentsData?.data?.map((department, index) => ({
        srNo:
          (searchPagination.PageNumber - 1) * searchPagination.PageSize +
          index +
          1,
        id: department.id,
        code: department.code || t("department.list.notAvailable"),
        name: department.name,
        description: department.description || t("department.list.notAvailable"),
        headDoctor: department.headDoctorName || t("department.list.notAvailable"),
        location: department.location || t("department.list.notAvailable"),
        contactNumber: department.contactNumber || t("department.list.notAvailable"),
        email: department.email || t("department.list.notAvailable"),
        status: department.isActive ? "Active" : "Inactive",
        createdOn: department.createdOn
          ? new Date(department.createdOn).toLocaleDateString()
          : t("department.list.notAvailable"),
      })) || [],
    [departmentsData, searchPagination, t]
  );

  const paginationConfig = {
    pageNumber: searchPagination.PageNumber,
    pageSize: searchPagination.PageSize,
    totalRecords: departmentsData?.totalRecords || 0,
    totalPages: departmentsData?.totalPages || 0,
    hasPreviousPage: departmentsData?.hasPreviousPage || false,
    hasNextPage: departmentsData?.hasNextPage || false,

    onPageChange: (page) => {
      setSearchPagination((prev) => ({
        ...prev,
        PageNumber: page,
      }));
    },

    onPageSizeChange: (size) => {
      setSearchPagination((prev) => ({
        ...prev,
        PageSize: size,
        PageNumber: 1,
      }));
    },
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl md:text-2xl font-bold uppercase text-primary">
          {t("department.list.title")}
        </h1>

        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push("/dashboard/department/create")}
          >
            <FiPlus className="w-5 h-5" />
            {t("department.list.add")}
          </Button>

          <Button
            variant="outline"
            onClick={() => router.push("/dashboard")}
          >
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />
            {t("department.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 overflow-hidden grid grid-cols-1">
        {isDepartmentLoading ? (
          <TableSkeleton rowsPerPage={8} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            pageName={t("department.list.tableName")}
            cardShow={true}
            pagination={paginationConfig}
          />
        )}
      </div>
    </div>
  );
};

export default DepartmentPage;