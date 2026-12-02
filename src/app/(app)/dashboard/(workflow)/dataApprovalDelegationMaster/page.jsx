"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";

import PageHeader from "@/components/layout/PageHeader";
import PageWrapper from "@/components/layout/PageWrapper";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Input } from "@/components/ui/input";
import { getDelegationColumns } from "./constant";
import { useDelegationQuery } from "@/features/api/delegationApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import useDebounce from "@/hooks/useDebounce";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const Page = () => {
  const t = useT("access");
  const fmt = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(
    () => getDelegationColumns(router, t, fmt),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router, t, fmt.lang]
  );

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

  const { data: delegationData, isLoading } = useDelegationQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  });

  const tableData =
    delegationData?.data?.map((item) => ({
      id: item.id,
      fromUserName: item.fromUserName,
      toUserName: item.toUserName,
      startDate: item.startDate,
      endDate: item.endDate,
      isActive: item.isActive,
    })) ?? [];

  return (
    <PageWrapper>
      <PageHeader
        title={t("workflow.delegation.list.title")}
        addButton={{
          show: true,
          label: t("workflow.delegation.list.add"),
          href: "/dashboard/dataApprovalDelegationMaster/create",
        }}
        exitButton={{ show: true, label: t("workflow.common.exit") }}
      />

      <div className="bg-white border rounded-md mt-6">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="relative w-full md:w-72">
            <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value.replace(/^\s+/, ""))
              }
              placeholder={t("workflow.common.searchPlaceholder")}
              className="ps-9"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={tableData}
          pageName={t("workflow.delegation.list.tableName")}
          cardShow
          showSearchAndFilter={false}
          showGlobalSearch={false}
          pagination={getPaginationProps(delegationData)}
          loading={isLoading}
        />
      </div>
    </PageWrapper>
  );
};

export default Page;
