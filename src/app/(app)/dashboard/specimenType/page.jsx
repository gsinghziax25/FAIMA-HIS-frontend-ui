"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { GiExitDoor } from "react-icons/gi";
import { useGetSpecimenTypeMasterQuery } from "@/features/api/opdMasterApi";
import { getSpecimenTableColumns } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";

export function formatDateTime(dateString, lang = "en") {
  if (!dateString) return "-";

  const normalized =
    dateString.includes("Z") || dateString.includes("+")
      ? dateString
      : dateString + "Z";

  const date = new Date(normalized);

  if (isNaN(date.getTime())) return "-";

  // Gregorian + Western digits in both languages; only month names / AM-PM follow the UI language.
  const datePart = new Intl.DateTimeFormat(dateLocale(lang), {
    dateStyle: "medium",
  }).format(date);
  const timePart = new Intl.DateTimeFormat(timeLocale(lang), {
    timeStyle: "short",
  }).format(date);
  return `${datePart}${lang === "ar" ? "،" : ","} ${timePart}`;
}

const SpecimenTypeListingPage = () => {
  const t = useT("lab");
  const { lang } = useLocaleFormat();
  const dispatch = useDispatch();
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: SpecimenTypeCreationMaster,
    isLoading,
    isError,
  } = useGetSpecimenTypeMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      SpecimenTypeCreationMaster?.data?.map(
        (SpecimenTypeCreationMaster, index) => ({
          id: SpecimenTypeCreationMaster.id,
          code: SpecimenTypeCreationMaster.code,
          name: SpecimenTypeCreationMaster.name,
          collectionMethod: SpecimenTypeCreationMaster.collectionMethod,
          validityHours: SpecimenTypeCreationMaster.validityHours,
          isActive: SpecimenTypeCreationMaster.isActive,
          createdAt: formatDateTime(SpecimenTypeCreationMaster.createdOn, lang),
        })
      ) ?? [],
    [SpecimenTypeCreationMaster, lang]
  );

  const columns = getSpecimenTableColumns(router, dispatch, toggleUserStatus, t);
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("specimenType.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/specimenType/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("specimenType.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("specimenType.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("specimenType.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(SpecimenTypeCreationMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default SpecimenTypeListingPage;
