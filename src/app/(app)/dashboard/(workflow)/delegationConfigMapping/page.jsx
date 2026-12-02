"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FiEdit, FiSearch } from "react-icons/fi";

import PageHeader from "@/components/layout/PageHeader";
import PageWrapper from "@/components/layout/PageWrapper";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDelegationConfigMappingQuery } from "@/features/api/delegationApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import useDebounce from "@/hooks/useDebounce";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

// `t` = useT("access"), `fmt` = useLocaleFormat()
const columns = (router, t, fmt) => [
  {
    header: t("workflow.configMapping.columns.delegationModule"),
    accessor: "delegationModuleName",
    sortable: true,
  },
  {
    header: t("workflow.configMapping.columns.configMaster"),
    accessor: "configMasterName",
    sortable: true,
  },
  {
    header: t("workflow.configMapping.columns.delegation"),
    accessor: "isDelegation",
    render: (row) => (row.isDelegation ? t("common.yes") : t("common.no")),
  },
  {
    header: t("workflow.common.createdOn"),
    accessor: "createdOn",
    render: (row) =>
      row.createdOn ? <bdi>{fmt.date(row.createdOn)}</bdi> : "-",
  },
  {
    header: t("workflow.common.status"),
    accessor: "status",
    allowFilter: false,
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "success" : "inActive"}
        className={row.isActive ? "text-green-500" : "text-red-500"}
      >
        &#9679;{" "}
        {row.isActive
          ? t("workflow.common.active")
          : t("workflow.common.inactive")}
      </Button>
    ),
  },
  {
    header: t("common.actions"),
    accessor: "actions",
    allowFilter: false,
    render: (row) => (
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          router.push(`/dashboard/delegationConfigMapping/create?id=${row.id}`)
        }
        title={t("common.edit")}
        aria-label={t("common.edit")}
      >
        <FiEdit className="h-4 w-4" />
      </Button>
    ),
  },
];

const Page = () => {
  const t = useT("access");
  const fmt = useLocaleFormat();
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

  const { data: delegationConfigs, isLoading } =
    useDelegationConfigMappingQuery(queryParams, {
      refetchOnMountOrArgChange: true,
    });

  const tableData =
    delegationConfigs?.data?.map((item) => ({
      id: item.id,
      delegationModuleName: item.delegationModuleName,
      configMasterName: item.configMasterName,
      isDelegation: item.isDelegation,
      isActive: item.isActive,
      createdOn: item.createdOn,
    })) ?? [];

  return (
    <PageWrapper>
      <PageHeader
        title={t("workflow.configMapping.list.title")}
        addButton={{
          show: true,
          label: t("workflow.configMapping.list.add"),
          href: "/dashboard/delegationConfigMapping/create",
        }}
        exitButton={{ show: true, label: t("workflow.common.exit") }}
      />

      <div className="mt-6 rounded-md border bg-white">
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
          columns={columns(router, t, fmt)}
          data={tableData}
          pageName={t("workflow.configMapping.list.tableName")}
          cardShow
          showSearchAndFilter={false}
          showGlobalSearch={false}
          pagination={getPaginationProps(delegationConfigs)}
          loading={isLoading}
        />
      </div>
    </PageWrapper>
  );
};

export default Page;
