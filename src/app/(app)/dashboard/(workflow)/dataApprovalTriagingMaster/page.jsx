"use client";

import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";

import PageHeader from "@/components/layout/PageHeader";
import PageWrapper from "@/components/layout/PageWrapper";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import { useTriagingQuery } from "@/features/api/triagingApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import useDebounce from "@/hooks/useDebounce";
import { useTriagingQuery } from "@/features/api/delegationApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const statusVariant = (status) => {
  switch (status) {
    case "Approved":
    case "AutoApproved":
      return "success";
    case "Rejected":
      return "inActive";
    default:
      return "outline";
  }
};

// `t` = useT("access"), `fmt` = useLocaleFormat()
const columns = (t, fmt) => [
  {
    header: t("workflow.common.levelNo"),
    accessor: "levelNo",
    sortable: true,
  },
  {
    header: t("workflow.triaging.columns.approvedBy"),
    accessor: "approvedByName",
    sortable: true,
  },
  {
    header: t("workflow.triaging.columns.delegatedFrom"),
    accessor: "delegatedFromUserName",
    render: (row) => row.delegatedFromUserName?.trim() || "-",
  },
  {
    header: t("workflow.triaging.columns.approvedOn"),
    accessor: "approvedOn",
    render: (row) =>
      row.approvedOn ? <bdi>{fmt.date(row.approvedOn)}</bdi> : "-",
  },
  {
    header: t("workflow.common.status"),
    accessor: "status",
    allowFilter: false,
    render: (row) => (
      <Button size="sm" variant={statusVariant(row.status)}>
        &#9679;{" "}
        {row.status
          ? t(`workflow.triaging.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })
          : ""}
      </Button>
    ),
  },
  // {
  //   header: "Remarks",
  //   accessor: "remarks",
  //   render: (row) => row.remarks || "-",
  // },
  {
    header: t("workflow.triaging.columns.active"),
    accessor: "isActive",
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
];

const DataApprovalTriagingMaster = () => {
  const t = useT("access");
  const fmt = useLocaleFormat();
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

  const { data: triagingData, isLoading } = useTriagingQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  });

  const tableData =
    triagingData?.data?.map((item) => ({
      id: item.id,
      levelNo: item.levelNo,
      approvedByName: item.approvedByName,
      delegatedFromUserName: item.delegatedFromUserName,
      approvedOn: item.approvedOn,
      status: item.status,
      remarks: item.remarks,
      isActive: item.isActive,
    })) ?? [];

  return (
    <PageWrapper>
      <PageHeader
        title={t("workflow.triaging.list.title")}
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
          columns={columns(t, fmt)}
          data={tableData}
          pageName={t("workflow.triaging.list.tableName")}
          cardShow
          showSearchAndFilter={false}
          showGlobalSearch={false}
          pagination={getPaginationProps(triagingData)}
          loading={isLoading}
        />
      </div>
    </PageWrapper>
  );
};

export default DataApprovalTriagingMaster;