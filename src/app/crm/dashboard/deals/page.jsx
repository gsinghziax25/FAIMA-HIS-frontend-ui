"use client"
import DataTable from '@/components/reuseableComponents/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDirection } from '@/context/DirectionContext';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { FiDownload, FiEdit } from 'react-icons/fi';
import { GoPlus } from 'react-icons/go';
import { MdRemoveRedEye } from 'react-icons/md';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { RxExit } from 'react-icons/rx';
import DealPipeline from './pipeline/DealPipeline';
import Pagination from '@/components/reuseableComponents/Pagination';
import CustomSelect from '@/components/formbuilder/CustomSelect';
import { useDealsQuery, useDeleteDealMutation } from '@/features/api/dealApi';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/Dialog';
import { useAccountsQuery } from '@/features/api/crmApi';
import { useDealStagesQuery } from '@/features/api/pipelineApi';
import { Trans } from 'react-i18next';
import { useT } from '@/lib/i18n/useT';
import { keySlug } from '@/lib/i18n/slug';
import { dateLocale } from '@/lib/i18n/format';


const DealsPage = () => {
  const { direction } = useDirection();
  const t = useT("crm");
  const lang = direction === "rtl" ? "ar" : "en";
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingDeal, setDeletingDeal] = useState(null);

  const { data, isLoading } = useDealsQuery();
  const dealData = data?.data || [];

  const [deleteDeal, { isLoading: isDeleting }] = useDeleteDealMutation();
  const { data: account } = useAccountsQuery();
  const accountData = account?.data || [];

  const {data: stage} = useDealStagesQuery();
  const stageData = stage?.data || [];
  console.log("Stage Data:", stageData);

  const filteredStages = stageData.map(stage => ({
    id: stage.id,
    stageName: stage.stageName,
  }));

  const filteredAccounts = accountData.map(acc => ({
    id: acc.id,
    accountName: acc.accountName
  }));

  const getAccountNameById = (id) => {
    return filteredAccounts.find(acc => acc.id === id)?.accountName || "-";
  };

  const getStageNameById = (id) => {
    return filteredStages.find(stage => stage.id === id)?.stageName || "-";
  }

  // ─ Filter & paginate ──
  const filteredData = dealData.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      (item.dealName || "").toLowerCase().includes(term) ||
      (item.accountName || "").toLowerCase().includes(term) ||
      (item.stageName || "").toLowerCase().includes(term) ||
      (item.dealSource || "").toLowerCase().includes(term)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  // ── Delete handler ─
  async function handleDeleteDeal() {
    if (!deletingDeal?.id) return;
    try {
      await deleteDeal({ id: deletingDeal.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingDeal(null);
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  // ── Format date helper ──
  const formatDate = (iso) => {
    if (!iso) return "-";
    return new Date(iso).toLocaleDateString(dateLocale(lang), {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const columns = [
    // {
    //   header: (
    //     <input
    //       type="checkbox"
    //       className="w-4 h-4 rounded-xl accent-red-500 cursor-pointer"
    //       checked={allSelected}
    //       onChange={(e) => {
    //         if (e.target.checked) {
    //           setSelectedRows(paginatedData.map((row) => row.id));
    //         } else {
    //           setSelectedRows([]);
    //         }
    //       }}
    //     />
    //   ),
    //   accessor: "checkbox",
    //   render: (row) => (
    //     <input
    //       type="checkbox"
    //       className="accent-red-600 cursor-pointer w-4 h-4"
    //       checked={selectedRows.includes(row.id)}
    //       onChange={(e) => {
    //         if (e.target.checked) {
    //           setSelectedRows((prev) => [...prev, row.id]);
    //         } else {
    //           setSelectedRows((prev) => prev.filter((id) => id !== row.id));
    //         }
    //       }}
    //     />
    //   ),
    // },
    {
      header: t("deals.list.columns.dealName"),
      accessor: "dealName",
      sortable: true,
      render: (row) => <div className="py-3 hover:text-blue-500 hover:cursor-pointer hover:underline capitalize" onClick={() => router.push(`/crm/dashboard/deals/${row.id}`)}>{row.dealName || "-"}</div>,
    },
    {
      header: t("deals.list.columns.account"),
      accessor: "accountName",
      render: (row) => <div className="py-2">{getAccountNameById(row.accountId) || "-"}</div>,
    },
    {
      header: t("deals.list.columns.stage"),
      accessor: "stageName",
      render: (row) => (
        <div className="py-2">
          <span
            className="text-xs px-2 py-1 rounded font-medium"
            style={{
              backgroundColor: row.stageColor ? `${row.stageColor}22` : "#f3f4f6",
              color: row.stageColor || "#374151",
            }}
          >
            {getStageNameById(row.dealStageId) || "-"}
          </span>
        </div>
      ),
    },
    {
      header: t("deals.list.columns.amount"),
      accessor: "amount",
      sortable: true,
      render: (row) => (
        <div className="py-2">
          <bdi>{row.amount?.toLocaleString() ?? "-"} {row.currency || ""}</bdi>
        </div>
      ),
    },
    {
      header: t("deals.list.columns.closeDate"),
      accessor: "expectedCloseDate",
      sortable: true,
      render: (row) => <div className="py-2">{formatDate(row.expectedCloseDate)}</div>,
    },
    {
      header: t("deals.list.columns.source"),
      accessor: "dealSource",
      render: (row) => <div className="py-2">{row.dealSource ? t(`deals.enums.source.${keySlug(row.dealSource)}`, { defaultValue: row.dealSource }) : "-"}</div>,
    },
    {
      header: t("deals.list.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-2">
          <span className={`text-xs px-2 py-1 rounded font-medium ${row.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
            {row.isActive ? t("deals.list.active") : t("deals.list.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("deals.list.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <MdRemoveRedEye title={t("deals.list.aria.view")} aria-label={t("deals.list.aria.view")} onClick={() => router.push(`/crm/dashboard/deals/${row.id}`)} className="w-5 h-5 cursor-pointer text-gray-600" />
          <FiEdit
            title={t("deals.list.aria.edit")}
            aria-label={t("deals.list.aria.edit")}
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => router.push(`/crm/dashboard/deals/create?dealId=${row.id}`)}
          />
          <RiDeleteBin6Line
            title={t("deals.list.aria.delete")}
            aria-label={t("deals.list.aria.delete")}
            className="w-5 h-5 cursor-pointer text-red-600"
            onClick={() => { setDeletingDeal(row); setDeleteDialogOpen(true); }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className='w-full p-2'>
      <div className="flex items-center justify-between mb-6">
        <p className="text-2xl font-semibold text-gray-700">{t("deals.title")}</p>

        <div className="flex gap-3">
          <Button variant="danger" onClick={() => router.push('/crm/dashboard/deals/create')}>
            <GoPlus size={16} />
            <span>{t("deals.newDeal")}</span>
          </Button>

          <Button variant="outline" className="border-gray-300">
            <RxExit size={16} />
            <span>{t("deals.exit")}</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="list" dir={direction} className="w-full">
        <TabsList className={"border-b-2 border-gray-200"}>
          <TabsTrigger value="list">{t("deals.tabs.list")}</TabsTrigger>
          <TabsTrigger value="pipeline">{t("deals.tabs.pipeline")}</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <div className="bg-white border border-gray-200 rounded-md overflow-auto mt-4">

            {/* Search + Filter */}
            {/* <div className="flex justify-between items-center p-4">
              <div>
                <Input
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  placeholder={t.search}
                />
              </div>
            </div> */}

            <div className="overflow-x-auto max-w-full">
              {isLoading ? (
                <div className="p-4 space-y-3">
                  {Array.from({ length: rowsPerPage }).map((_, i) => (
                    <div key={i} className="h-10 rounded-md bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : (
                <DataTable columns={columns} data={paginatedData} height="auto" cardShow={true} />
              )}
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center flex-wrap gap-4">
            <div className="text-sm text-gray-600">
              <Trans
                t={t}
                i18nKey="deals.list.pageInfo"
                values={{ page: currentPage, total: totalPages, records: filteredData.length }}
                components={{ strong: <strong /> }}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 w-28">
                <span className="text-sm">{t("deals.list.rows")}</span>
                <CustomSelect
                  name="rowsPerPage"
                  options={[
                    { label: "10", value: 10 },
                    { label: "20", value: 20 },
                    { label: "50", value: 50 },
                  ]}
                  value={rowsPerPage}
                  onChange={(val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  }}
                />
              </div>

              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                onPage={(p) => setCurrentPage(p)}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pipeline">
          <DealPipeline deals={dealData} />
        </TabsContent>
      </Tabs>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">

          <div className="flex flex-col items-center text-center px-8 py-6">
            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {t("deals.list.delete.title")}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">
              {t("deals.list.delete.confirm")}
            </p>

            {deletingDeal && (
              <p className="mt-2 font-medium text-gray-800">
                {t("deals.list.delete.dealLine", { name: deletingDeal?.dealName })}
              </p>
            )}
          </div>

          {/* Warning Bar */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("deals.list.delete.warning")}
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">
                {t("common.cancel")}
              </Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteDeal}
            >
              {isDeleting ? t("deals.list.delete.deleting") : t("deals.list.delete.confirmBtn")}
            </Button>
          </div>

        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DealsPage