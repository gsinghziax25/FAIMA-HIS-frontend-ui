"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventoryScheduleQuery } from "@/features/api/inventoryApi";
import { getInventoryScheduledForm } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const InventorySchedulePage = () => {
  const t = useT("inventory");
  const dispatch = useDispatch();
  const router = useRouter();
  const columns = useMemo(
    () => getInventoryScheduledForm(router, t, dispatch, toggleUserStatus),
    [router, t, dispatch]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: inventorySchedule,
    isLoading: inventoryScheduleLoading,
    isError: inventoryScheduleError,
  } = useGetAllInventoryScheduleQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = inventorySchedule?.data?.map(
    (InventorySchedule, index) => ({
      id: InventorySchedule.id,
      scheduleCode: InventorySchedule.scheduleCode,
      scheduleName: InventorySchedule.scheduleName,
      description: InventorySchedule.description,
      prescriptionRequired: InventorySchedule.prescriptionRequired,
      isControlledDrug: InventorySchedule.isControlledDrug,
      isSpecialRegisteredRequired:
        InventorySchedule.isSpecialRegisteredRequired,
      auditFrequency: InventorySchedule.auditFrequency,
      maxIssueDays: InventorySchedule.maxIssueDays,
      maxQuantityPerPrescription: InventorySchedule.maxQuantityPerPrescription,
      isActive: InventorySchedule.isActive,
    })
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventorySchedule.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventorySchedule/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventorySchedule.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventorySchedule.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {inventoryScheduleLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventorySchedule.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventorySchedule)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventorySchedulePage;
