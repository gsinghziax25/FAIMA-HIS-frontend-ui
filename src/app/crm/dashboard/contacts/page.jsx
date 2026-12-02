"use client";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { Trans } from "react-i18next";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { GoPlus } from "react-icons/go";
import { MdRemoveRedEye } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
import { RxExit } from "react-icons/rx";
import { FiEdit } from "react-icons/fi";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/Dialog";
import {
  useContactsQuery,
  useDeleteContactMutation,
} from "@/features/api/contactApi";
import { useAccountsQuery } from "@/features/api/crmApi";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import Avatar from "@/components/reuseableComponents/Avatar";

const ContactsPage = () => {
  const t = useT("crm");
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingContact, setDeletingContact] = useState(null);

  const { data, isLoading } = useContactsQuery();
  const contactList = data?.data || [];

  const [deleteContact, { isLoading: isDeleting }] = useDeleteContactMutation();

  const { data: account } = useAccountsQuery();
  const accountData = account?.data || [];

  const filteredAccounts = accountData.map((acc) => ({
    id: acc.id,
    accountName: acc.accountName,
  }));

  const getAccountNameById = (id) => {
    return filteredAccounts.find((acc) => acc.id === id)?.accountName || "-";
  };

  const filteredData = contactList.filter((item) => {
    const search = searchTerm?.toLowerCase() || "";

    return (
      item.firstName?.toLowerCase().includes(search) ||
      false ||
      item.lastName?.toLowerCase().includes(search) ||
      false ||
      item.fullName?.toLowerCase().includes(search) ||
      false ||
      item.accountName?.toLowerCase().includes(search) ||
      false ||
      item.email?.toLowerCase().includes(search) ||
      false ||
      item.phone?.toLowerCase().includes(search) ||
      false ||
      item.mobile?.toLowerCase().includes(search) ||
      false
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const allSelected =
    contactList.length > 0 &&
    contactList.every((row) => selectedRows.includes(row.id));

  async function handleDeleteContact() {
    if (!deletingContact?.id) return;

    try {
      await deleteContact({ id: deletingContact.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingContact(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  const columns = [
    {
      header: t("contacts.list.colName"),
      accessor: "fullName",
      sortable: true,
      render: (row) => (
        <div
          className="group flex items-center gap-3 py-2 cursor-pointer"
          onClick={() => router.push(`/crm/dashboard/contacts/${row.id}`)}
        >
          <Avatar name={row.fullName} />
          <span className="capitalize group-hover:text-blue-500 group-hover:underline">
            {row.fullName}
          </span>
        </div>
      ),
    },
    {
      header: t("contacts.list.colAccount"),
      accessor: "accountName",
      render: (row) => (
        <div className="py-2">{getAccountNameById(row.accountId) || "-"}</div>
      ),
    },
    {
      header: t("contacts.list.colEmail"),
      accessor: "email",
      render: (row) => (
        <div className="py-2">
          <bdi>{row.email || "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("contacts.list.colPhone"),
      accessor: "phone",
      render: (row) => (
        <div className="py-2">
          <bdi>{row.phone || "-"}</bdi>
        </div>
      ),
    },
    {
      header: "Lifecycle Stage",
      accessor: "lifecycleStage",
    },
    {
      header: "Owner",
      accessor: "ownerName",
    },
    {
      header: "Created On",
      accessor: "createdOn",
      render: (row) => <> {UtcToLocal(row.createdOn)}</>,
    },
    {
      header: "Status",
      accessor: "isActive",
      render: (row) => (
        <div className="flex items-center gap-2 py-1">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              row.isActive ? "bg-emerald-500" : "bg-red-500"
            }`}
          />
          <span className="text-sm font-medium text-gray-700">
            {row.isActive
              ? t("contacts.list.active")
              : t("contacts.list.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("contacts.list.colAction"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <MdRemoveRedEye
            title={t("common.view")}
            aria-label={t("common.view")}
            onClick={() => router.push(`/crm/dashboard/contacts/${row.id}`)}
            className="w-5 h-5 cursor-pointer text-gray-600"
          />
          <FiEdit
            title={t("common.edit")}
            aria-label={t("common.edit")}
            onClick={() =>
              router.push(`/crm/dashboard/contacts/create?contactId=${row.id}`)
            }
            className="w-5 h-5 cursor-pointer text-gray-600"
          />
          <RiDeleteBin6Line
            title={t("common.delete")}
            aria-label={t("common.delete")}
            onClick={() => {
              setDeletingContact(row);
              setDeleteDialogOpen(true);
            }}
            className="w-5 h-5 cursor-pointer text-red-600"
          />
        </div>
      ),
    },
  ];
  return (
    <div className="p-2 w-full">
      <div className="flex items-center justify-between mb-6">
        <p className="text-2xl font-semibold text-gray-700">
          {t("contacts.list.title")}
        </p>

        <div className="flex gap-3">
          <Button
            variant="danger"
            onClick={() => router.push("/crm/dashboard/contacts/create")}
          >
            <GoPlus size={16} />
            <span>{t("contacts.list.newContact")}</span>
          </Button>

          <Button
            variant="outline"
            className="border-gray-300"
            onClick={() => router.push("/crm/dashboard")}
          >
            <RxExit size={16} className="rtl:rotate-180" />
            <span>{t("contacts.list.exit")}</span>
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white border border-gray-200 rounded-md overflow-auto mt-4">
        {/* Search + Filter */}
        {/* <div className="flex justify-between items-center p-4">
          <div className="">
            <Input
              placeholder={t("contacts.list.search")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div> */}

        {/* DataTable (NO PADDING WRAPPER) */}
        <DataTable
          columns={columns}
          data={paginatedData}
          height="auto"
          cardShow={true}
        />
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-between items-center flex-wrap gap-4">
        <div className="text-sm text-gray-600">
          <Trans
            t={t}
            i18nKey="contacts.list.pageInfo"
            values={{ page: currentPage, total: totalPages }}
            components={{ strong: <strong /> }}
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 w-28">
            <span className="text-sm">{t("contacts.list.rows")}</span>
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
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center text-center px-8 py-6">
            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {t("contacts.list.deleteContact")}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">
              {t("contacts.list.deleteConfirm")}
            </p>

            {deletingContact && (
              <p className="mt-2 font-medium text-gray-800">
                <Trans
                  t={t}
                  i18nKey="contacts.list.deleteLabel"
                  values={{ name: deletingContact.fullName }}
                  components={{ bdi: <bdi /> }}
                />
              </p>
            )}
          </div>

          {/* Warning */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("contacts.list.deleteWarning")}
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteContact}
            >
              {isDeleting
                ? t("contacts.list.deleting")
                : t("contacts.list.yesDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContactsPage;
