"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useStateQuery } from "@/features/api/geoApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { getStatesTableColumns } from "./constants";

const StateCreationPage = () => {
  const t = useT("geo");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(() => getStatesTableColumns(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: states, isLoading: statesLoading } = useStateQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const formatDateTime = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleString(dateLocale(lang), {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const tableData = useMemo(
    () =>
      states?.data?.map((state) => ({
        id: state.id,
        countryName: state.countryName,
        stateName: state.stateName,
        stateDescription: state.stateDescription,
        isActive: state.isActive,
        createdAt: formatDateTime(state.createdOn),
      })) ?? [],
    [states, lang]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("stateCreation.list.title")}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/stateCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("stateCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("stateCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            pageName={t("stateCreation.list.tableName")}
            cardShow="true"
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(states)}
            loading={statesLoading}
          />
        </div>
      </div>
    </>
  );
};

export default StateCreationPage;
