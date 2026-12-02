"use client"

import CustomSelect from '@/components/formbuilder/CustomSelect';
import DataTable from '@/components/reuseableComponents/DataTable';
import Pagination from '@/components/reuseableComponents/Pagination';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { useDirection } from '@/context/DirectionContext';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { GoPlus } from 'react-icons/go';
import { MdRemoveRedEye } from 'react-icons/md';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { RxExit } from 'react-icons/rx';
import { FiDownload, FiEdit } from "react-icons/fi";
import { CiFilter } from "react-icons/ci";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/Dialog';
import { useAccountsQuery, useDeleteAccountMutation } from '@/features/api/crmApi';
import { useT } from '@/lib/i18n/useT';
import { keySlug } from '@/lib/i18n/slug';

const AccountsPage = () => {

  const { direction } = useDirection();
  const t = useT('crm');
  const enumLabel = (group, value) => value ? t(`accounts.${group}.${keySlug(value)}`, { defaultValue: value }) : value;
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(null);

  const { data, isLoading } = useAccountsQuery();
  const accountList = data?.data || [];

  const [deleteAccount, { isLoading: isDeleting }] = useDeleteAccountMutation()

  const filteredData = accountList.filter((item) =>
    (item?.accountName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item?.industry || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item?.phone || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item?.city || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    accountList.length > 0 &&
    accountList.every((row) => selectedRows.includes(row.id));

  async function handleDeleteAccount() {
    console.log("delete running", deletingAccount)
    if (!deletingAccount?.id) return;

    try {
      await deleteAccount({ id: deletingAccount?.id }).unwrap();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  const columns = [
    {
      header: t("accounts.list.columns.name"),
      accessor: "accountName",
      sortable: true,
      render: (row) => <div className="py-2 hover:text-blue-500 hover:underline hover:cursor-pointer capitalize" onClick={() => router.push(`/crm/dashboard/accounts/${row.id}`)}>{row.accountName}</div>,
    },

    {
      header: t("accounts.list.columns.industry"),
      accessor: "industry",
      sortable: true,
      render: (row) => <div className="py-2">{enumLabel("industry", row.industry) || "-"}</div>,
    },

    {
      header: t("accounts.list.columns.type"),
      accessor: "type",
      render: (row) => (
        <span className={`px-2 py-1 rounded text-xs 
          ${row.accountType === "customer" ? "bg-green-100 text-green-600" : "bg-green-100 text-green-600"}`}>
          {enumLabel("type", row.accountType)}
        </span>
      ),
    },

    {
      header: t("accounts.list.columns.phone"),
      accessor: "phone",
      render: (row) => <div className="py-2">{row?.phone ? <bdi>{row.phone}</bdi> : "-"}</div>,
    },

    {
      header: t("accounts.list.columns.city"),
      accessor: "city",
      sortable: true,
      render: (row) => <div className="py-2">{row.city || "-"}</div>,
    },

    {
      header: t("accounts.list.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-3 py-2">

          <MdRemoveRedEye
            onClick={() => router.push(`/crm/dashboard/accounts/${row.id}`)}
            className="w-5 h-5 cursor-pointer text-gray-600"
          />

          <FiEdit
            onClick={() => router.push(`/crm/dashboard/accounts/create?accountId=${row.id}`)}
            className="w-5 h-5 cursor-pointer text-gray-600"
          />
          <RiDeleteBin6Line onClick={() => { setDeletingAccount(row); setDeleteDialogOpen(true) }} className="w-5 h-5 cursor-pointer text-red-600" />

        </div>
      ),
    },
  ];

  return (

    <div className='p-2 w-full'>
      <Drawer side="right" width={'300px'}>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {/* Header */}
          <div className="flex justify-between mb-6">
            <p className="text-2xl font-semibold text-gray-700">{t("accounts.list.title")}</p>

            <div className="flex gap-3">
              <Button variant="danger" onClick={() => router.push('/crm/dashboard/accounts/create')}>
                <GoPlus size={16} />
                <span>{t("accounts.list.newAccount")}</span>
              </Button>

              <Button variant="outline" className="border-gray-300">
                <RxExit size={16} />
                <span>{t("accounts.list.exit")}</span>
              </Button>
            </div>

          </div>

          {/* Table */}
          <div className="bg-white border rounded-md overflow-auto">
            {/* <div className="flex justify-between items-center p-4">
              <div className="">
                <Input
                  placeholder={"Search by account name."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div> */}

            <DataTable
              columns={columns}
              data={paginatedData}
              height="auto"
              cardShow={true}
            />

          </div>

          {/* Pagination */}
          <div className="mt-4 flex justify-between items-center">

            <div className="text-sm text-gray-600">
              {t("accounts.list.showing", { current: currentPage, total: totalPages })}
            </div>

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
              onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              onPage={(p) => setCurrentPage(p)}
            />

          </div>

        </Dialog>
      </Drawer>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">

          <div className="flex flex-col items-center text-center px-8 py-6">

            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {t("accounts.list.deleteTitle")}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">
              {t("accounts.list.deleteConfirm")}
            </p>

            {deletingAccount && (
              <p className="mt-2 font-medium text-gray-800">
                {t("accounts.list.leadLabel")} {deletingAccount?.accountName}
              </p>
            )}
          </div>

          {/* Warning Bar */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("accounts.list.cannotUndo")}
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-4 px-6 py-4 mb-3">

            <DialogClose asChild>
              <Button variant="outline">
                {t("common.cancel")}
              </Button>
            </DialogClose>


            <DialogClose asChild>
            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteAccount}
            >
              {isDeleting ? t("accounts.list.deleting") : t("accounts.list.confirmDelete")}
            </Button>
            </DialogClose>

          </div>

        </DialogContent>
      </Dialog>
    </div>

  )
}

export default AccountsPage