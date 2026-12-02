"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Input } from "@/components/ui/input";
import {
  useDeleteLeadMutation,
  useLeadSourcesQuery,
  useSocialLeadsPagedQuery,
} from "@/features/api/leadApi";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { MdRemoveRedEye } from "react-icons/md";
import { FiEdit } from "react-icons/fi";
import { BsPatchCheckFill } from "react-icons/bs";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const normalizeSourceName = (value: unknown) =>
  String(value || "").trim().toLowerCase().replace(/[\s_-]+/g, "");

export default function SocialLeadsManager({ platform }: { platform: string }) {
  const router = useRouter();
  const t = useT("crm");
  const leadColumns = [
    { header: t("leadsD.social.columns.leadType"), accessor: "leadType" },
    {
      header: t("leadsD.social.columns.chiefComplaint"),
      accessor: "chiefComplaint",
    },
    {
      header: t("leadsD.social.columns.specialty"),
      accessor: "specialtyInterest",
    },
    { header: t("leadsD.social.columns.status"), accessor: "leadStatusName" },
    { header: t("leadsD.social.columns.score"), accessor: "leadScore" },
  ];
  const [deletingLead, setDeletingLead] = useState<any>(null);
  const [deleteLead, { isLoading: isDeleting }] = useDeleteLeadMutation();
  const [deleteError, setDeleteError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const {
    data: sourcesData,
    isLoading: isLoadingSources,
    isError: isSourcesError,
  } = useLeadSourcesQuery({});
  const sources = Array.isArray(sourcesData?.data) ? sourcesData.data : [];
  const sourceId = sources.find(
    (source: any) =>
      normalizeSourceName(source.sourceName) === normalizeSourceName(platform)
  )?.id;

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPageNumber(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  const {
    currentData: leadsData,
    isFetching,
    isError: isLeadsError,
  } = useSocialLeadsPagedQuery(
    {
      searchTerm: debouncedSearch,
      leadStatusId: null,
      leadSourceId: sourceId,
      leadType: null,
      specialtyInterest: null,
      referringDoctorId: null,
      insuranceProviderId: null,
      gender: null,
      lifecycleStage: null,
      minScore: null,
      maxScore: null,
      createdFrom: null,
      createdTo: null,
      pageNumber,
      pageSize,
      sortBy: "",
      sortDescending: true,
    },
    { skip: !sourceId }
  );
  const isLoadingLeads = isLoadingSources || isFetching;
  const isError = isSourcesError || isLeadsError || (!isLoadingSources && !sourceId);
  const paginatedRows = sourceId ? leadsData?.data?.items || [] : [];
  const totalCount = sourceId ? leadsData?.data?.totalCount || 0 : 0;

  const columns = [
    {
      header: t("leadsD.social.columns.name"),
      accessor: "fullName",
      sortable: true,
      render: (row: any) => (
        <button
          className="py-2 flex items-center gap-1 hover:text-blue-500 hover:underline capitalize"
          onClick={() => router.push(`/crm/dashboard/leads/${row.id}`)}
        >
          {row.fullName}
          {row.isConverted && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  role="img"
                  aria-label={t("leadsD.social.convertedLabel")}
                  className="inline-flex items-center rounded-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  <BsPatchCheckFill className="text-green-700" />
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                {t("leadsD.social.convertedTooltip")}
              </TooltipContent>
            </Tooltip>
          )}
        </button>
      ),
    },

    ...leadColumns.map((column) => ({
      ...column,
      render: (row: any) => (
        <div className="py-2">{row[column.accessor] ?? "-"}</div>
      ),
    })),
    {
      header: t("leadsD.social.columns.action"),
      accessor: "action",
      render: (row: any) => (
        <div className="flex items-center gap-3 py-2">
          <button
            aria-label={t("leadsD.social.viewLead")}
            onClick={() => router.push(`/crm/dashboard/leads/${row.id}`)}
          >
            <MdRemoveRedEye />
          </button>
          <button
            aria-label={t("leadsD.social.editLead")}
            onClick={() => router.push(`/crm/dashboard/leads/${row.id}`)}
          >
            <FiEdit className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      ),
    },
  ];

  const handleDeleteLead = async () => {
    if (!deletingLead || isDeleting) return;
    try {
      await deleteLead({ id: deletingLead.id }).unwrap();
      setDeletingLead(null);
      if (paginatedRows.length === 1 && pageNumber > 1) {
        setPageNumber((page) => page - 1);
      }
    } catch {
      setDeleteError(t("leadsD.social.deleteError"));
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-700 capitalize">
          {t("leadsD.social.title", { platform })}
        </h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-md overflow-auto mt-4">
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-gray-100">
          <div className="w-64">
            <Input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
              placeholder={t("leadsD.social.searchPlaceholder")}
            />
          </div>
        </div>

        <div className="overflow-x-auto max-w-full">
          {isLoadingLeads ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 rounded-md bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="p-12 text-center text-red-500" role="alert">
              {t("leadsD.social.loadError", { platform })}
            </div>
          ) : (
            <DataTable
              showGlobalSearch={false}
              columns={columns}
              data={paginatedRows}
              height="auto"
              cardShow={true}
              showSearchAndFilter={false}
              pagination={{
                pageNumber,
                pageSize,
                totalRecords: totalCount,
                onPageChange: setPageNumber,
                onPageSizeChange: (size: number) => {
                  setPageSize(Number(size));
                  setPageNumber(1);
                },
              }}
            />
          )}
        </div>
      </div>
      <Dialog
        open={Boolean(deletingLead)}
        onOpenChange={(open: boolean) => {
          if (!open && !isDeleting) setDeletingLead(null);
        }}
      >
        <DialogContent className="max-w-md">
          <h2 className="text-xl font-semibold">
            {t("leadsD.social.deleteTitle")}
          </h2>
          <p>
            {t("leadsD.social.deleteConfirm", { name: deletingLead?.fullName })}
          </p>
          {deleteError && (
            <p role="alert" className="text-red-500">
              {deleteError}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeletingLead(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteLead}
            >
              {isDeleting
                ? t("leadsD.social.deleting")
                : t("leadsD.social.confirmDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
