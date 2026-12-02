"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/layout/PageHeader";
import PageWrapper from "@/components/layout/PageWrapper";
import DataTable from "@/components/reuseableComponents/DataTable";

import { useMatrixQuery } from "@/features/api/delegationApi";
import { getApprovalMatrixColumns } from "./constant";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import useDebounce from "@/hooks/useDebounce";
import { FiSearch } from "react-icons/fi";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const Page = () => {
  const t = useT("access");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);

  const { searchPagination, getPaginationProps } = useDataTablePagination();

  const queryParams = useMemo(
    () => ({
      ...searchPagination,
      SearchTerm: debouncedSearch,
    }),
    [searchPagination, debouncedSearch]
  );

  const { data: matrix, isLoading } = useMatrixQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = matrix?.data?.map((item) => ({
    id: item.id,
    tableName: item.tableName,
    levelNo: item.levelNo,
    roleName: item.roleName,
    userName: item.userName,
    isActive: item.isActive,
    createdOn: item.createdOn,
  }));
  console.log("table Data", tableData);

  const columns = getApprovalMatrixColumns(router, t, lang);

  return (
    <PageWrapper>
      <PageHeader
        title={t("workflow.matrix.list.title")}
        addButton={{
          show: true,
          label: t("workflow.matrix.list.add"),
          href: "/dashboard/dataApprovalMatrixMaster/create",
        }}
        exitButton={{
          show: true,
          label: t("workflow.common.exit"),
        }}
      />

      <div className="bg-white border rounded-md mt-6">
        <div className="flex px-4 py-4 items-center justify-between">
          {/* Search */}
          <div className="w-full md:w-72">
            <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={searchText}
              onChange={(e) => {
                const value = e.target.value.replace(/^\s+/, "");
                setSearchText(value);
              }}
              placeholder={t("workflow.common.searchPlaceholder")}
              className="ps-4"
            />
          </div>
        </div>
        <DataTable
          columns={columns}
          data={tableData}
          pageName={t("workflow.matrix.list.tableName")}
          cardShow
          showSearchAndFilter={false}
          showGlobalSearch={false}
          pagination={getPaginationProps(matrix)}
          loading={isLoading}
        />
      </div>
    </PageWrapper>
  );
};

export default Page;
