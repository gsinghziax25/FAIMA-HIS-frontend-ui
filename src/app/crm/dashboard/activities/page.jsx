"use client"
import React, { useState } from 'react'
import { GoPlus } from 'react-icons/go';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RxExit } from 'react-icons/rx';
import { useDirection } from '@/context/DirectionContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { FiActivity, FiCalendar, FiCheckSquare, FiClock, FiEdit, FiFileText, FiMail, FiPhone } from 'react-icons/fi';
import { RiDeleteBin6Line } from 'react-icons/ri';
import Pagination from '@/components/reuseableComponents/Pagination';
import CustomSelect from '@/components/formbuilder/CustomSelect';
import DataTable from '@/components/reuseableComponents/DataTable';
import { Input } from '@/components/ui/input';
import { IoCloseCircleOutline, IoWarningOutline } from 'react-icons/io5';
import { useActivitiesQuery, useDeleteActivityMutation } from '@/features/api/activityApi';
import { Dialog, DialogClose, DialogContent } from '@/components/ui/Dialog';
import AppointmentCalendar from '@/components/reuseableComponents/calander';
import CalendarView from './calender/Calender';
import { FaRegCalendarAlt } from 'react-icons/fa';
import { MdRemoveRedEye } from 'react-icons/md';
import { AlertTriangle } from 'lucide-react';
import { Trans } from 'react-i18next';
import { useT } from '@/lib/i18n/useT';
import { keySlug } from '@/lib/i18n/slug';
import { dateLocale, useLocaleFormat } from '@/lib/i18n/format';


const ActivitiesPage = () => {
  const { direction } = useDirection();
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  // Enum values stay English (API / filters); only the displayed label is translated.
  const typeLabel = (v) => (v ? t(`activities.type.${keySlug(v)}`, { defaultValue: v }) : "-");
  const statusLabel = (v) => (v ? t(`activities.status.${keySlug(v)}`, { defaultValue: v }) : "-");
  const priorityLabel = (v) => (v ? t(`activities.priority.${keySlug(v)}`, { defaultValue: v }) : "-");
  const relatedTypeLabel = (v) => (v ? t(`activities.relatedType.${keySlug(v)}`, { defaultValue: v }) : v);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showOverdueBanner, setShowOverdueBanner] = useState(true);

  const { data, isLoading } = useActivitiesQuery();
  const activityData = data?.data || [];

  const [deleteActivity, { isLoading: isDeleting }] = useDeleteActivityMutation();

  const isOverdue = (activity) => {
    if (!activity?.dueDate) return false;

    const now = new Date();
    const due = new Date(activity.dueDate);

    return (
      due < now &&
      activity.status !== "Completed"
    );
  };

  // ── Filter & paginate ──
  const filteredData = activityData.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchSearch =
      (item.activityType || "").toLowerCase().includes(term) ||
      (item.subject || "").toLowerCase().includes(term) ||
      (item.relatedToName || "").toLowerCase().includes(term) ||
      (item.status || "").toLowerCase().includes(term);

    const matchType = typeFilter ? item.activityType === typeFilter : true;
    // const matchStatus = statusFilter ? item.status === statusFilter : true;
    const matchStatus = (() => {

      // 🔥 overdue filter
      if (statusFilter === "overdue") {
        return isOverdue(item);
      }

      // normal status filter
      if (statusFilter) {
        return item.status === statusFilter;
      }

      return true;

    })();

    return matchSearch && matchType && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  // ── Delete handler ──
  async function handleDeleteActivity() {
    if (!deletingActivity?.id) return;
    try {
      await deleteActivity({ id: deletingActivity.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingActivity(null);
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  // ── Format date helper ──
  const formatDate = (iso) => {
    if (!iso) return "-";
    return new Date(iso).toLocaleDateString(dateLocale(lang), {
      day: "2-digit", month: "short", year: "numeric",
    });
  };

  const statusColor = (status) => {
    switch (status) {
      case "Completed": return "bg-green-100 text-green-700";
      case "In Progress": return "bg-blue-100 text-blue-700";
      case "Cancelled": return "bg-red-100 text-red-600";
      default: return "bg-yellow-100 text-yellow-700";
    }
  };

  const activityTypeIcon = (type) => {
    switch (type) {
      case "Call": return <FiPhone className="w-4 h-4" />;
      case "Email": return <FiMail className="w-4 h-4" />;
      case "Meeting": return <FiCalendar className="w-4 h-4" />;
      case "Task": return <FiCheckSquare className="w-4 h-4" />;
      case "Note": return <FiFileText className="w-4 h-4" />;
      case "Appointment": return <FaRegCalendarAlt className="w-4 h-4" />;
      default: return <FiActivity className="w-4 h-4" />;
    }
  };


  const columns = [
    {
      header: t("activities.columns.type"),
      accessor: "activityType",
      // render: (row) => <div onClick={() => router.push(`/crm/dashboard/activities/${row.id}`)} className="cursor-pointer py-3 capitalize flex gap-2 items-center hover:underline hover:text-blue-500">{activityTypeIcon(row.activityType)} {row.activityType || "-"}</div>,
      render: (row) => {

        const overdue = isOverdue(row);

        return (
          <div
            onClick={() =>
              router.push(`/crm/dashboard/activities/${row.id}`)
            }
            className="cursor-pointer py-3 capitalize flex gap-2 items-center hover:underline hover:text-blue-500"
          >

            {/* existing icon */}
            {activityTypeIcon(row.activityType)}

            {/* activity name */}
            <span>{typeLabel(row.activityType)}</span>

            {/* ⚠️ overdue warning */}
            {overdue && (
              <AlertTriangle
                size={16}
                className="text-yellow-500"
                title={t("activities.overdueTitle")}
              />
            )}

          </div>
        );
      },
    },
    {
      header: t("activities.columns.subject"),
      accessor: "subject",
      render: (row) => <div className="py-2">{row.subject || "-"}</div>,
    },
    {
      header: t("activities.columns.relatedTo"),
      accessor: "relatedToName",
      render: (row) => (
        <div className="py-2">
          <span className="text-gray-500 text-md">{relatedTypeLabel(row.relatedToType)}</span>
        </div>
      ),
    },
    {
      header: t("activities.columns.dueDate"),
      accessor: "dueDate",
      render: (row) => <div className="py-2">{formatDate(row.dueDate)}</div>,
    },
    {
      header: t("activities.columns.priority"),
      accessor: "priority",
      render: (row) => {
        const color = row.priority === "High"
          ? "bg-red-100 text-red-600"
          : row.priority === "Medium"
            ? "bg-orange-100 text-orange-600"
            : "bg-gray-100 text-gray-600";
        return (
          <div className="py-2">
            <span className={`text-xs px-2 py-1 rounded font-medium ${color}`}>
              {priorityLabel(row.priority)}
            </span>
          </div>
        );
      },
    },
    {
      header: t("activities.columns.status"),
      accessor: "status",
      render: (row) => (
        <div className="py-2">
          <span className={`text-xs px-2 py-1 rounded font-medium ${statusColor(row.status)}`}>
            {statusLabel(row.status)}
          </span>
        </div>
      ),
    },
    {
      header: t("activities.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <MdRemoveRedEye
            onClick={() => router.push(`/crm/dashboard/activities/${row.id}`)}
            className="w-5 h-5 cursor-pointer text-gray-600"
          />
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => router.push(`/crm/dashboard/activities/create?activityId=${row.id}`)}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-600"
            onClick={() => { setDeletingActivity(row); setDeleteDialogOpen(true); }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className='w-full p-2'>
      <div className="flex items-center justify-between mb-6">
        <p className="text-2xl font-semibold text-gray-700">{t("activities.title")}</p>

        <div className="flex gap-3">
          <Button variant="danger" onClick={() => router.push('/crm/dashboard/activities/create')}>
            <GoPlus size={16} />
            <span>{t("activities.newActivity")}</span>
          </Button>

          <Button variant="outline" className="border-gray-300" onClick={() => router.push("/crm/dashboard")}>
            <RxExit size={16} />
            <span>{t("activities.exit")}</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="list" dir={direction} className="w-full">
        <TabsList className={"border-b-2 border-gray-200"}>
          <TabsTrigger value="list">{t("activities.tabs.list")}</TabsTrigger>
          <TabsTrigger value="calendar">{t("activities.tabs.calendar")}</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <div className="bg-white border border-gray-200 rounded-md overflow-auto mt-4">

            {/* Search + Filter */}
            <div className="flex justify-between items-center p-4 flex-wrap gap-3">
              <div>
                <Input
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  placeholder={t("activities.search")}
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <p className='text-gray-700 text-sm'>{t("activities.filter")} :</p>
                <div className="flex items-center gap-3">
                  <div className="min-w-40">
                    <CustomSelect
                      name="typeFilter"
                      placeholder={t("activities.columns.type")}
                      options={["Call", "Email", "Meeting", "Task", "Note", "Appointment"].map((v) => ({ label: typeLabel(v), value: v }))}
                      value={typeFilter}
                      onChange={(val) => { setTypeFilter(val); setCurrentPage(1); }}
                    />
                  </div>

                  <div className="min-w-40">
                    <CustomSelect
                      name="statusFilter"
                      placeholder={t("activities.filters.status")}
                      options={[
                        ...["Pending", "In Progress", "Completed", "Cancelled"].map((v) => ({ label: statusLabel(v), value: v })),
                        { label: t("activities.status.overdue"), value: "overdue" },
                      ]}
                      value={statusFilter}
                      onChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
                    />
                  </div>

                  {(typeFilter || statusFilter) && (
                    <Button
                      variant="outline"
                      className="text-xs border-gray-300"
                      onClick={() => { setTypeFilter(""); setStatusFilter(""); setCurrentPage(1); }}
                    >
                      {t("activities.clear")}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Overdue banner */}
            {showOverdueBanner && (
              <div className="w-full bg-red-50 text-red-600 px-5 py-2 flex items-center justify-between mt-1">
                <div className="flex items-center gap-1">
                  <IoWarningOutline className='w-6 h-6' />
                  <span className='ms-1 py-2'>{t("activities.overdueMsg")}</span>
                </div>
                <button className='cursor-pointer' onClick={() => setShowOverdueBanner(false)}>
                  <IoCloseCircleOutline className='w-6 h-6 text-gray-500' />
                </button>
              </div>
            )}

            <div className="overflow-x-auto max-w-full">
              {isLoading ? (
                <div className="p-4 space-y-3">
                  {Array.from({ length: rowsPerPage }).map((_, i) => (
                    <div key={i} className="h-10 rounded-md bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : (
                <DataTable columns={columns} data={paginatedData} height="auto" cardShow={true} showSearchAndFilter={false} />
              )}
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center flex-wrap gap-4">
            <div className="text-sm text-gray-600">
              <Trans
                t={t}
                i18nKey="activities.pageInfo"
                values={{ page: currentPage, total: totalPages, rows: filteredData.length }}
                components={{ strong: <strong /> }}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 w-28">
                <span className="text-sm">{t("activities.rowsLabel")}</span>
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

        <TabsContent value="calendar">
          <div className=" h-full min-h-96 flex items-center justify-center">
            <CalendarView />
          </div>
        </TabsContent>
      </Tabs>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">

          <div className="flex flex-col items-center text-center px-8 py-6">
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            <h2 className="text-2xl font-semibold text-gray-600">
              {t("activities.delete.title")}
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              {t("activities.delete.confirm")}
            </p>

            {deletingActivity && (
              <p className="mt-2 font-medium text-gray-800">
                {deletingActivity?.subject}
              </p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("activities.delete.warning")}
          </div>

          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteActivity}
            >
              {isDeleting ? t("activities.delete.deleting") : t("activities.delete.yes")}
            </Button>
          </div>

        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ActivitiesPage