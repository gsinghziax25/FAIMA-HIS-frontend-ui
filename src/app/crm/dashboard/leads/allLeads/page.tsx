"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { Trans } from "react-i18next";

import { CiFilter } from "react-icons/ci";
import { MdRemoveRedEye } from "react-icons/md";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { Drawer } from "@/components/ui/drawer";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  useBulkImportLeadsMutation,
  useDeleteLeadMutation,
  useLeadSourcesQuery,
  useLeadsPagedMutation,
  useLeadStatusQuery,
} from "@/features/api/leadApi";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/Dialog";
import { useReferringDoctorsQuery } from "@/features/api/referringDoctorApi";
import { useInsuranceProvidersQuery } from "@/features/api/insuranceProviderApi";
import { BsPatchCheckFill } from "react-icons/bs";

import LeadDetailDialog from "../components/LeadDetailDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const AllLeads = () => {
  const { direction } = useDirection();
  const t = useT("crm");
  // Fixed enum labels shown in code: the English value is sent to the API, only the label is translated.
  const enumLabel = (group, value) =>
    value
      ? t(`leadsB.allLeads.${group}.${keySlug(value)}`, { defaultValue: value })
      : value;
  const enumOptions = (group, values) =>
    values.map((v) => ({ label: enumLabel(group, v), value: v }));
  const router = useRouter();
  const [leadData, setLeadData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [leadDetailModalOpen, setLeadDetailModalOpen] = useState(false);
  const [deletingLead, setDeletingLead] = useState(null);
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [importOpen, setImportOpen] = useState(false);

  const [filters, setFilters] = useState({
    status: "",
    source: "",
    leadType: "",
    specialty: "",
    referring: "",
    insurance: "",
    gender: "",
    lifecycle: "",
    scoreMin: "",
    scoreMax: "",
    createdFrom: "",
    createdTo: "",
  });

  const buildPayload = () => ({
    searchTerm: searchTerm.trim() || "",
    leadStatusId: filters.status || null,
    leadSourceId: filters.source || null,
    leadType: filters.leadType || null,
    specialtyInterest: filters.specialty || null,
    referringDoctorId: filters.referring || null,
    insuranceProviderId: filters.insurance || null,
    gender: filters.gender || null,
    lifecycleStage: filters.lifecycle || null,
    minScore: filters.scoreMin ? Number(filters.scoreMin) : null,
    maxScore: filters.scoreMax ? Number(filters.scoreMax) : null,
    createdFrom: filters.createdFrom || null,
    createdTo: filters.createdTo || null,
    pageNumber: currentPage,
    pageSize: rowsPerPage,
    sortBy: "",
    sortDescending: true,
  });

  const [getAllLeads, { isLoading: isLoadinLeads }] = useLeadsPagedMutation();
  const [deleteLead, { isLoading: isDeleting }] = useDeleteLeadMutation();

  const [bulkImportLeads, { isLoading: isImporting }] =
    useBulkImportLeadsMutation();

  useEffect(() => {
    async function fetchLeads() {
      try {
        const res = await getAllLeads(buildPayload()).unwrap();

        setLeadData(res?.data?.items || []);
        setTotalCount(res?.data?.totalCount || 0);
      } catch (err) {
        console.error("Error fetching leads:", err);
      }
    }

    fetchLeads();
  }, [searchTerm, filters, currentPage, rowsPerPage]);

  const { data: leadSource } = useLeadSourcesQuery();
  const { data: leadStatus } = useLeadStatusQuery();
  const { data: referringDoctor } = useReferringDoctorsQuery();
  const { data: insuranceProvider } = useInsuranceProvidersQuery();

  const sourceList = leadSource?.data ?? [];
  const statusList = leadStatus?.data ?? [];
  const referringDoctorList = referringDoctor?.data ?? [];
  const providerList = insuranceProvider?.data ?? [];

  // ✅ Dropdown Options
  const leadSourceOptions = sourceList.map((item) => ({
    label: item.sourceName,
    value: item.id,
  }));

  const leadStatusOptions = statusList.map((item) => ({
    label: item.statusName,
    value: item.id,
  }));

  const referringDoctorOptions = referringDoctorList.map((item) => ({
    label: item.name,
    value: item.id,
  }));

  const insuranceProviderOptions = providerList.map((item) => ({
    label: item.providerName,
    value: item.id,
  }));

  const transformLeadData = (data = []) => {
    return data.map((item) => ({
      id: item.id,
      name: item.fullName,
      leadSourceName: item.leadSourceName || "-",
      leadType: item.leadType,
      complaint: item.chiefComplaint || "-",
      specialty: item.specialtyInterest || "-",
      status: item.leadStatusName || "-",
      score: item.leadScore,
      isConverted: item.isConverted || false,
    }));
  };

  const leadDataList = transformLeadData(leadData);

  const handleFilterChange = (field, value) => {
    const updated = { ...filters, [field]: value };

    setFilters(updated);

    console.log("Updated Filters:", updated);
  };

  // Server already returns the correct page — no client-side slicing needed
  const paginatedData = leadDataList;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  async function handleDeleteLead() {
    if (!deletingLead?.id) return;

    try {
      await deleteLead({ id: deletingLead.id }).unwrap();

      setDeleteDialogOpen(false);
      setDeletingLead(null);

      // ✅ Refresh data
      const res = await getAllLeads(buildPayload()).unwrap();
      setLeadData(res?.data?.items || []);
      setTotalCount(res?.data?.totalCount || 0);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  function resetFilter() {
    setFilters({
      status: "",
      source: "",
      leadType: "",
      specialty: "",
      referring: "",
      insurance: "",
      gender: "",
      lifecycle: "",
      scoreMin: "",
      scoreMax: "",
      createdFrom: "",
      createdTo: "",
      activeStatus: "all",
    });
  }

  const columns = [
    // {
    //   header: (
    //     <input
    //       type="checkbox"
    //       className="w-4 h-4 rounded-xl accent-red-500 cursor-pointer"
    //       checked={allSelected}
    //       onChange={(e) => {
    //         if (e.target.checked) {
    //           const pageIds = paginatedData.map((row) => row.id);
    //           setSelectedRows(pageIds);
    //           console.log(pageIds);
    //         } else {
    //           setSelectedRows([]);
    //           console.log([]);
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
    //           setSelectedRows((prev) =>
    //             prev.filter((id) => id !== row.id)
    //           );
    //         }
    //       }}
    //     />
    //   ),
    // },
    {
      header: t("leadsB.allLeads.cols.name"),
      accessor: "name",
      sortable: true,
      render: (row) => (
        <div
          className="py-2 flex items-center gap-1 hover:text-blue-500 hover:underline hover:cursor-pointer capitalize"
          onClick={() => router.push(`/crm/dashboard/leads/${row.id}`)}
        >
          {row.name}
          {row?.isConverted && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={t("leadsB.allLeads.converted.aria")}
                  className="inline-flex items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <BsPatchCheckFill className="text-green-700" />
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                {t("leadsB.allLeads.converted.tooltip")}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      ),
    },

    {
      header: t("leadsB.allLeads.cols.platform"),
      accessor: "leadSourceName",
      render: (row) => <div className="py-2">{row.leadSourceName}</div>,
    },
    {
      header: t("leadsB.allLeads.cols.leadType"),
      accessor: "leadType",
      render: (row) => <div className="py-2">{enumLabel("leadTypes", row.leadType)}</div>,
    },
    {
      header: t("leadsB.allLeads.cols.complaint"),
      accessor: "complaint",
      render: (row) => <div className="py-2">{row.complaint}</div>,
    },
    {
      header: t("leadsB.allLeads.cols.specialty"),
      accessor: "specialty",
      render: (row) => <div className="py-2">{row.specialty === "-" ? row.specialty : enumLabel("specialties", row.specialty)}</div>,
    },
    {
      header: t("leadsB.allLeads.cols.status"),
      accessor: "status",
      render: (row) => (
        <div className="py-3">
          <span className={`text-xs px-2 py-1 rounded`}>{row.status}</span>
        </div>
      ),
    },
    {
      header: t("leadsB.allLeads.cols.score"),
      accessor: "score",
      render: (row) => <div className="py-2">{row.score}</div>,
    },
    {
      header: t("leadsB.allLeads.cols.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <MdRemoveRedEye
            onClick={() => router.push(`/crm/dashboard/leads/${row.id}`)}
          />
          <FiEdit
            onClick={() => router.push(`/crm/dashboard/leads/${row.id}`)}
            className="w-5 h-5 cursor-pointer text-gray-600"
          />
          {/* <RiDeleteBin6Line
            onClick={() => {
              setDeletingLead(row);
              setDeleteDialogOpen(true);
            }}
            className="w-5 h-5 cursor-pointer text-red-600"
          /> */}
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 w-full">
      <Drawer side={direction === "rtl" ? "left" : "right"} width={"300px"}>
        {/* Header */}
        {/* <div className="flex items-center justify-between mb-6">
          <p className="text-2xl font-semibold text-gray-700">{t.lead}</p>

          <div className="flex gap-3">
            <Button variant="danger" onClick={() => router.push("leads/create-lead")}>
              <GoPlus size={16} />
              <span>{t.newLead}</span>
            </Button>

            <Button
              variant="outline"
              className="border-gray-300"
              onClick={() => setImportOpen(true)}
            >
              <FiDownload size={16} />
              <span>Import</span>
            </Button>

            <Button variant="outline" className="border-gray-300" onClick={() => router.push("/crm/dashboard")}>
              <RxExit size={16} />
              <span>{t.exit}</span>
            </Button>
          </div>
        </div> */}

        <Tabs defaultValue="list" className="w-full" dir={direction}>
          {/* <TabsList className={"border-b-2 border-gray-200"}>
            <TabsTrigger value="list">{t.list}</TabsTrigger>
            <TabsTrigger value="kanban">{t.kanban}</TabsTrigger>
          </TabsList> */}

          <TabsContent value="list">
            {/* Table Container */}
            <div className="bg-white border border-gray-200 rounded-md overflow-auto mt-4">
              {/* Search and filters */}
              <div className="flex flex-wrap items-center gap-3 p-4">
                <div className="w-64">
                  {" "}
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t("leadsB.allLeads.search")}
                  />
                </div>

                <div className="flex gap-4">
                  <Drawer.Trigger>
                    <Button
                      variant="outline"
                      className={
                        "border-gray-400 hover:border-red-500 hover:bg-red-500 hover:text-white"
                      }
                    >
                      <CiFilter className="w-5 h-5" />
                    </Button>
                  </Drawer.Trigger>
                </div>
              </div>

              <div className="overflow-x-auto max-w-full">
                {/* DataTable with loading skeleton */}
                {isLoadinLeads ? (
                  <div className="p-4 space-y-3">
                    {Array.from({ length: rowsPerPage }).map((_, i) => (
                      <div
                        key={i}
                        className="h-10 rounded-md bg-gray-100 animate-pulse"
                      />
                    ))}
                  </div>
                ) : (
                  <DataTable
                    showGlobalSearch={false}
                    columns={columns}
                    data={paginatedData}
                    height="auto"
                    cardShow={true}
                    showSearchAndFilter={false}
                  />
                )}
              </div>
            </div>

            <Drawer.Content>
              <Drawer.Header>{t("leadsB.allLeads.filters.title")}</Drawer.Header>

              <Drawer.Body>
                <div className="space-y-4 z-100">
                  {/* Status */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.status")}
                    </label>

                    <CustomSelect
                      name="status"
                      value={filters.status}
                      onChange={(val) => handleFilterChange("status", val)}
                      options={leadStatusOptions}
                    />
                  </div>

                  {/* Source */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.source")}
                    </label>

                    <CustomSelect
                      name="source"
                      value={filters.source}
                      onChange={(val) => handleFilterChange("source", val)}
                      options={leadSourceOptions}
                    />
                  </div>

                  {/* Lead Type */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.leadType")}
                    </label>

                    <CustomSelect
                      name="leadType"
                      value={filters.leadType}
                      onChange={(val) => handleFilterChange("leadType", val)}
                      options={enumOptions("leadTypes", [
                        "Patient",
                        "Corporate",
                        "Medical Tourism",
                        "Referral Partner",
                        "Insurance",
                        "Empanelment",
                      ])}
                    />
                  </div>

                  {/* Specialty */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.specialty")}
                    </label>

                    <CustomSelect
                      name="specialty"
                      value={filters.specialty}
                      onChange={(val) => handleFilterChange("specialty", val)}
                      options={enumOptions("specialties", [
                        "Cardiology",
                        "Orthopedics",
                        "Neurology",
                        "Oncology",
                      ])}
                    />
                  </div>

                  {/* Referring */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.referring")}
                    </label>

                    <CustomSelect
                      name="referring"
                      value={filters.referring}
                      onChange={(val) => handleFilterChange("referring", val)}
                      options={referringDoctorOptions}
                    />
                  </div>

                  {/* Insurance */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.insurance")}
                    </label>

                    <CustomSelect
                      name="insurance"
                      value={filters.insurance}
                      onChange={(val) => handleFilterChange("insurance", val)}
                      options={insuranceProviderOptions}
                    />
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.gender")}
                    </label>

                    <CustomSelect
                      name="gender"
                      value={filters.gender}
                      onChange={(val) => handleFilterChange("gender", val)}
                      options={enumOptions("genders", [
                        "Male",
                        "Female",
                        "Other",
                        "Prefer not to say",
                      ])}
                    />
                  </div>

                  {/* Lifecycle */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.lifecycle")}
                    </label>

                    <CustomSelect
                      name="lifecycle"
                      value={filters.lifecycle}
                      onChange={(val) => handleFilterChange("lifecycle", val)}
                      options={enumOptions("lifecycle", [
                        "Enquiry",
                        "Scheduled",
                        "Consulted",
                        "Proposed",
                        "Admitted",
                        "Treated",
                        "Lost",
                      ])}
                    />
                  </div>

                  {/* Score */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.score")}
                    </label>

                    <div className="flex gap-2">
                      <Input
                        placeholder={t("leadsB.allLeads.filters.min")}
                        value={filters.scoreMin}
                        onChange={(e) =>
                          handleFilterChange("scoreMin", e.target.value)
                        }
                      />

                      <Input
                        placeholder={t("leadsB.allLeads.filters.max")}
                        value={filters.scoreMax}
                        onChange={(e) =>
                          handleFilterChange("scoreMax", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  {/* Created */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      {t("leadsB.allLeads.filters.created")}
                    </label>

                    <div className="grid grid-cols-1 gap-2">
                      <Input
                        type="date"
                        value={filters.createdFrom}
                        onChange={(e) =>
                          handleFilterChange("createdFrom", e.target.value)
                        }
                      />
                      <div className="flex items-center justify-center w-full">
                        <p className="py-1 text-sm text-gray-500">{t("leadsB.allLeads.filters.to")}</p>
                      </div>
                      <Input
                        type="date"
                        value={filters.createdTo}
                        onChange={(e) =>
                          handleFilterChange("createdTo", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  {/* Status Radio */}
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">
                      {t("leadsB.allLeads.filters.status")}
                    </label>

                    <div className="flex gap-4 text-sm">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="activeStatus"
                          className="accent-red-500 w-4 h-4 cursor-pointer"
                          checked={filters.activeStatus === "all"}
                          onChange={() =>
                            handleFilterChange("activeStatus", "all")
                          }
                        />
                        {t("leadsB.allLeads.filters.all")}
                      </label>

                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="activeStatus"
                          className="accent-red-500 w-4 h-4 cursor-pointer"
                          checked={filters.activeStatus === "yes"}
                          onChange={() =>
                            handleFilterChange("activeStatus", "yes")
                          }
                        />
                        {t("common.yes")}
                      </label>

                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="activeStatus"
                          className="accent-red-500 w-4 h-4 cursor-pointer"
                          checked={filters.activeStatus === "no"}
                          onChange={() =>
                            handleFilterChange("activeStatus", "no")
                          }
                        />
                        {t("common.no")}
                      </label>
                    </div>
                  </div>
                </div>
              </Drawer.Body>

              <Drawer.Footer>
                <Button variant="outline" onClick={resetFilter}>
                  {t("leadsB.allLeads.filters.clear")}
                </Button>
                <Button variant={"danger"}>{t("leadsB.allLeads.filters.apply")}</Button>
              </Drawer.Footer>
            </Drawer.Content>

            {/* Pagination */}
            <div className="mt-4 flex justify-between items-center flex-wrap gap-4">
              <div className="text-sm text-gray-600">
                <Trans
                  t={t}
                  i18nKey="leadsB.allLeads.pagination.showing"
                  values={{ page: currentPage, total: totalPages }}
                  components={{ strong: <strong /> }}
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 w-28">
                  <span className="text-sm">{t("leadsB.allLeads.pagination.rows")}</span>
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
                  onNext={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  onPage={(p) => setCurrentPage(p)}
                />
              </div>
            </div>
          </TabsContent>

          {/* <TabsContent value="kanban">
            <ListKanban />
          </TabsContent> */}
        </Tabs>
      </Drawer>
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center text-center px-8 py-6">
            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {t("leadsB.allLeads.delete.title")}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">{t("leadsB.allLeads.delete.confirm")}</p>

            {deletingLead && (
              <p className="mt-2 font-medium text-gray-800">
                {t("leadsB.allLeads.delete.lead")}: {deletingLead?.name}
              </p>
            )}
          </div>

          {/* Warning Bar */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            <span>{t("leadsB.allLeads.delete.warning")}</span>
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteLead}
            >
              {isDeleting ? t("leadsB.allLeads.delete.deleting") : t("leadsB.allLeads.delete.yes")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <LeadDetailDialog
        open={leadDetailModalOpen}
        onOpenChange={setLeadDetailModalOpen}
        leadId={selectedLeadId}
      />
      {/* <ImportLeadDialog open={importOpen} onOpenChange={setImportOpen} /> */}
    </div>
  );
};

export default AllLeads;
