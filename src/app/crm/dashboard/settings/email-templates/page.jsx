"use client"

import React, { useState } from "react";
import { useRouter } from "next/navigation";

import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/Dialog";
import CustomSwitch from "@/components/ui/CustomSwitch";

import { GoPlus } from "react-icons/go";
import { RiDeleteBin6Line } from "react-icons/ri";
import { RxExit } from "react-icons/rx";
import { FiEdit } from "react-icons/fi";
import { useDeleteEmailTemplateMutation, useEmailTemplatesQuery } from "@/features/api/emailTemplateApi";

import { useT } from "@/lib/i18n/useT";

const Page = () => {

  const router = useRouter()
  const t = useT("crm")

  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage] = useState(10)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingTemplate, setDeletingTemplate] = useState(null)

  const { data, isLoading } = useEmailTemplatesQuery();
  const emailTemplates = data?.data || [];

  const [deleteEmailTemplate, { isLoading: isDeleting }] = useDeleteEmailTemplateMutation();

  const filteredData = emailTemplates.filter(item =>
    item.templateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage))
  const startIndex = (currentPage - 1) * rowsPerPage
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage)

  const columns = [
    {
      header: t("settingsD.emailTemplates.table.name"),
      accessor: "templateName",
      sortable: true,
      render: (row) => <div className="py-2">{row.templateName}</div>
    },
    {
      header: t("settingsD.emailTemplates.table.subject"),
      accessor: "subject",
      render: (row) => <div className="py-2">{row.subject}</div>
    },
    {
      header: t("settingsD.emailTemplates.table.category"),
      accessor: "category",
      sortable: true,
      render: (row) => <div className="py-2">{row.category}</div>
    },
    {
      header: t("settingsD.emailTemplates.table.active"),

      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-sm px-3 py-1 rounded-md font-medium ${row.isActive
              ? "buttonclasscss text-white"
              : "border border-red-400 text-red-500"
              }`}
          >
            {row.isActive ? t("settingsD.emailTemplates.table.activeStatus") : t("settingsD.emailTemplates.table.inactiveStatus")}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsD.emailTemplates.table.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-3">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              router.push(`/crm/dashboard/settings/email-templates/create?emailTemplateId=${row.id}`)
            }}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-600"
            onClick={() => {
              setDeletingTemplate(row)
              setDeleteDialogOpen(true)
            }}
          />
        </div>
      )
    }
  ]

  async function hadleDeleteTemplate() {
    if (!deletingTemplate?.id) return;

    try {
      await deleteEmailTemplate({ id: deletingTemplate.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingTemplate(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  return (

    <div className="p-2 w-full">

      {/* Header */}
      <div className="flex justify-between mb-6">

        <p className="text-2xl font-semibold text-gray-700">
          {t("settingsD.emailTemplates.title")}
        </p>

        <div className="flex gap-3">
          <Button
            variant="danger"
            onClick={() => router.push("/crm/dashboard/settings/email-templates/create")}
          >
            <GoPlus size={16} />
            {t("settingsD.emailTemplates.addTemplate")}
          </Button>

          <Button variant="outline" onClick={() => router.push("/crm/dashboard")}>
            <RxExit size={16} />
            {t("settingsD.emailTemplates.exit")}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-md overflow-auto">

        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-10 w-full rounded-md bg-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={paginatedData}
            height="auto"
            cardShow={true}
          />
        )}

      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {t("settingsD.emailTemplates.showing", { page: currentPage, total: totalPages })}
        </div>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onPrev={() => setCurrentPage(p => Math.max(1, p - 1))}
          onNext={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
          onPage={(p) => setCurrentPage(p)}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden">
          <div className="flex flex-col items-center text-center px-8 py-6">
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            <h2 className="text-2xl font-semibold text-gray-700">
              {t("settingsD.emailTemplates.delete.title")}
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              {t("settingsD.emailTemplates.delete.desc")}
            </p>

            {deletingTemplate && (
              <p className="mt-2 font-medium">
                {t("settingsD.emailTemplates.delete.templateLabel")}: <bdi>{deletingTemplate.templateName}</bdi>
              </p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center">
            ⚠ {t("settingsD.emailTemplates.delete.warning")}
          </div>

          <div className="flex justify-center gap-4 px-6 py-4">
            <DialogClose asChild>
              <Button variant="outline">
                {t("common.cancel")}
              </Button>
            </DialogClose>

            <Button
              variant="danger"
              disable={isDeleting}
              onClick={hadleDeleteTemplate}
            >
              {t("settingsD.emailTemplates.delete.confirm")}
            </Button>

          </div>
        </DialogContent>
      </Dialog>
    </div>
  )

}

export default Page