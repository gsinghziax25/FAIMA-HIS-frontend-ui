"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useServiceMasterQuery } from "@/features/api/serviceMaster";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getServiceTypeTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const ServiceListPage = () => {
  const t = useT("service");
  const router = useRouter();
  const columns = useMemo(() => getServiceTypeTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: serviceMasterData } = useServiceMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData =
    serviceMasterData?.data?.map((row) => ({
      ...row,
      isAppointmentRequired: row.isAppointmentRequired
        ? t("common.yes")
        : t("common.no"),
    })) || [];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("serviceTypeCreation.list.title")}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push("/dashboard/serviceTypeCreation/create")}
          >
            <FiPlus className="w-5 h-5" /> {t("serviceTypeCreation.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("serviceTypeCreation.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        <DataTable
          columns={columns}
          data={tableData}
          height="auto"
          cardShow={true}
          pageName={t("serviceTypeCreation.list.tableName")}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(serviceMasterData)}
        
        />
      </div>
    </div>
  );
};

export default ServiceListPage;
