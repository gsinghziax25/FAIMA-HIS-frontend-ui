"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useCountryQuery } from "@/features/api/geoApi";
import { GiExitDoor } from "react-icons/gi";
import { getCountryTablecolumns } from "./create/constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const CountryCreationPage = () => {
  const t = useT("geo");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(() => getCountryTablecolumns(router, t), [router, t]);
  const { data: countries, isLoading: countriesLoading } = useCountryQuery(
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
      countries?.data?.map((country) => ({
        id: country.id,
        countryName: country.countryName,
        countryDescription: country.countryDescription,
        isActive: country.isActive,
        createdAt: formatDateTime(country.createdOn),
      })) ?? [],
    [countries, lang]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("countryCreation.list.title")}
          </h2>

          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/countryCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("countryCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("countryCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <div className="flex items-center gap-2 justify-between p-4 ">
            <DataTable
              columns={columns}
              data={tableData}
              cardShow="true"
              pageName={t("countryCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(countries)}
              loading={countriesLoading}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default CountryCreationPage;
