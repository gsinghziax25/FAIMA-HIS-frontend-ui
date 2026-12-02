"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import TimeConvert from "@/components/helper/TimeConverter";
import { useGetProviderPatientMappingsQuery } from "@/features/api/providerProfile";
import { getProviderPatientMappingColumns } from "./constants";
import { useT } from "@/lib/i18n/useT";

const ProviderPatientMappingPage = () => {
  const t = useT("provider");
  const router = useRouter();

  const columns = useMemo(
    () => getProviderPatientMappingColumns(router, t),
    [router, t]
  );

  const [searchPagination, setSearchPagination] = useState({
    PageNumber: 1,
    PageSize: 10,
    SearchTerm: "",
  });

  const { data, isLoading } =
    useGetProviderPatientMappingsQuery(searchPagination);

  const tableData = useMemo(() => {
    return (data?.data || []).map((item) => ({
      ...item,
      assignedDate: TimeConvert({
        utcDateTime: item.assignedOn,
      }),
      unAssignedDate: TimeConvert({
        utcDateTime: item.unassignedOn,
      }),
      createdDate: TimeConvert({
        utcDateTime: item.createdOn,
      }),
      activeText: item.isActive
        ? t("providerPatientMapping.status.active")
        : t("providerPatientMapping.status.inactive"),
    }));
  }, [data, t]);

  const paginationConfig = {
    pageNumber: searchPagination.PageNumber,
    pageSize: searchPagination.PageSize,
    totalRecords: data?.totalRecords,
    totalPages: data?.totalPages,
    hasPreviousPage: data?.hasPreviousPage,
    hasNextPage: data?.hasNextPage,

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
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold uppercase text-gray-700">
          {t("providerPatientMapping.list.title")}
        </h1>

        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push("/dashboard/providerPatientMapping/create")
            }
          >
            <FiPlus className="w-5 h-5" />
            {t("providerPatientMapping.list.add")}
          </Button>

          <Button
            variant="outline"
            onClick={() => router.push("/dashboard")}
          >
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />
            {t("providerPatientMapping.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {isLoading ? (
          <TableSkeleton rowsPerPage={8} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("providerPatientMapping.list.tableName")}
            cardShow={true}
            showSearchAndFilter={true}
            pagination={paginationConfig}
          />
        )}
      </div>
    </div>
  );
};

export default ProviderPatientMappingPage;