"use client";

import { useCallback, useMemo, useState } from "react";
import PageWrapper from "@/components/layout/PageWrapper";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Input } from "@/components/ui/input";
import {
  useRequestApproveMutation,
  useRequestQuery,
  useRequestRejectMutation,
} from "@/features/api/delegationApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import useDebounce from "@/hooks/useDebounce";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  confirmAction,
  handleApiError,
  handleApiSuccess,
} from "@/utils/alertServices";
import { FiSearch } from "react-icons/fi";

const statusClasses = {
  Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Approved: "bg-green-50 text-green-700 border-green-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
};

// Same output as utils/helpers formatDate (IST, zoneless timestamps are UTC), but locale-aware.
const formatDateTime = (date, lang) => {
  if (!date) return "-";
  const normalizedDate = date.endsWith("Z") ? date : `${date}Z`;
  return new Date(normalizedDate).toLocaleString(dateLocale(lang), {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

// `t` = useT("access"), `lang` = current UI language
const getColumns = ({ onApprove, onReject, isSubmitting, t, lang }) => [
  {
    header: t("workflow.common.tableName"),
    accessor: "tableName",
    sortable: true,
  },
  {
    header: t("workflow.request.columns.requestType"),
    accessor: "requestType",
    sortable: true,
    render: (row) =>
      row.requestType
        ? t(`workflow.request.requestType.${keySlug(row.requestType)}`, {
            defaultValue: row.requestType,
          })
        : "-",
  },
  {
    header: t("workflow.request.columns.approvalLevel"),
    accessor: "currentLevel",
    render: (row) =>
      row.currentLevel
        ? t("workflow.request.columns.levelOf", {
            current: row.currentLevel,
            total: row.totalLevel || 0,
          })
        : "-",
  },
  {
    header: t("workflow.request.columns.requestedBy"),
    accessor: "requestedByName",
    sortable: true,
    render: (row) => row.requestedByName || "-",
  },
  {
    header: t("workflow.request.columns.requestedOn"),
    accessor: "requestedOn",
    render: (row) => (row.requestedOn ? <bdi>{formatDateTime(row.requestedOn, lang)}</bdi> : "-"),
  },
  {
    header: t("workflow.common.status"),
    accessor: "status",
    allowFilter: false,
    render: (row) => (
      <span
        className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium ${
          statusClasses[row.status] || "bg-gray-50 text-gray-600 border-gray-200"
        }`}
      >
        {row.status
          ? t(`workflow.request.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })
          : "-"}
      </span>
    ),
  },
  {
    header: t("workflow.request.columns.action"),
    accessor: "action",
    allowFilter: false,
    render: (row) => {
      if (row.status !== "Pending") return "-";

      return (
        <div className="flex items-center gap-2">
          <button
            onClick={() => onApprove(row)}
            disabled={isSubmitting}
            className="cursor-pointer rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("workflow.request.columns.approve")}
          </button>

          <button
            onClick={() => onReject(row)}
            disabled={isSubmitting}
            className="cursor-pointer rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("workflow.request.columns.reject")}
          </button>
        </div>
      );
    },
  },
];

const Page = () => {
  const t = useT("access");
  const { lang } = useLocaleFormat();
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);
  const { searchPagination, getPaginationProps } = useDataTablePagination();
  const [requestApprove, { isLoading: isApproving }] =
    useRequestApproveMutation();
  const [requestReject, { isLoading: isRejecting }] = useRequestRejectMutation();

  const queryParams = useMemo(
    () => ({ ...searchPagination, SearchTerm: debouncedSearch }),
    [searchPagination, debouncedSearch]
  );

  const { data: requests, isLoading } = useRequestQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  });

  const handleRequestAction = useCallback(async (row, action) => {
    const isApprove = action === "approve";
    const result = await confirmAction({
      titleKey: isApprove
        ? t("workflow.request.confirm.approveTitle")
        : t("workflow.request.confirm.rejectTitle"),
      textKey: isApprove
        ? t("workflow.request.confirm.approveText")
        : t("workflow.request.confirm.rejectText"),
      confirmColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      const mutation = isApprove ? requestApprove : requestReject;
      await mutation({ workflowId: row.id }).unwrap();
      handleApiSuccess(
        isApprove
          ? t("workflow.request.messages.approved")
          : t("workflow.request.messages.rejected")
      );
    } catch (error) {
      handleApiError(
        error?.data?.message || t("workflow.request.messages.processingError")
      );
    }
  }, [requestApprove, requestReject, t]);

  const columns = useMemo(
    () =>
      getColumns({
        onApprove: (row) => handleRequestAction(row, "approve"),
        onReject: (row) => handleRequestAction(row, "reject"),
        isSubmitting: isApproving || isRejecting,
        t,
        lang,
      }),
    [handleRequestAction, isApproving, isRejecting, t, lang]
  );

  const tableData =
    requests?.data?.map((item) => ({
      id: item.id,
      tableName: item.tableName,
      recordId: item.recordId,
      requestType: item.requestType,
      currentLevel: item.currentLevel,
      totalLevel: item.totalLevel,
      status: item.status,
      requestedByName: item.requestedByName,
      requestedOn: item.requestedOn,
    })) ?? [];

  return (
    <PageWrapper>
      <PageHeader
        title={t("workflow.request.list.title")}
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
              placeholder={t("workflow.request.list.searchPlaceholder")}
              className="ps-9"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={tableData}
          pageName={t("workflow.request.list.tableName")}
          cardShow
          showSearchAndFilter={false}
          showGlobalSearch={false}
          pagination={getPaginationProps(requests)}
          loading={isLoading}
        />
      </div>
    </PageWrapper>
  );
};

export default Page;
