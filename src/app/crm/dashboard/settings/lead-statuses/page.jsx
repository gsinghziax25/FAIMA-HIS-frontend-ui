"use client";
import React, { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { Drawer } from "@/components/ui/drawer";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { GoPlus } from "react-icons/go";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { RxExit } from "react-icons/rx";
import { MdRemoveRedEye } from "react-icons/md";
import { FiDownload, FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { CiFilter } from "react-icons/ci";
import { Input } from "@/components/ui/input";
import CustomSwitch from "@/components/ui/CustomSwitch";
import {
  useCreateLeadStatusMutation,
  useDeleteLeadStatusMutation,
  useLeadStatusQuery,
  useUpdateLeadStatusMutation,
} from "@/features/api/leadApi";
import { useAuth } from "@/hooks/useAuth";

const LeadStatusesPage = () => {
  const { user } = useAuth();
  const router = useRouter();

  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const userId = user?.userData?.user?.id;

  const t = useT("crm");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingStatus, setEditingStatus] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingStatus, setDeletingStatus] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    statusName: "",
    statusCode: "",
    colorCode: "#000000",
    statusOrder: 0,
    isDefault: false,
    isActive: true,
  });

  const { data, isLoading } = useLeadStatusQuery();
  const statusList = data?.data || [];

  const [createLeadStatus, { isLoading: isCreating }] =
    useCreateLeadStatusMutation();
  const [updateLeadStatus, { isLoading: isUpdating }] =
    useUpdateLeadStatusMutation();
  const [deleteStatus, { isLoading: isDeleting }] =
    useDeleteLeadStatusMutation();

  useEffect(() => {
    if (dialogMode === "edit" && editingStatus) {
      setFormData({
        statusName: editingStatus.statusName,
        statusCode: editingStatus.statusCode,
        colorCode: editingStatus.colorCode,
        statusOrder: editingStatus.statusOrder,
        isDefault: editingStatus.isDefault,
        isActive: editingStatus.isActive,
      });
    } else {
      setFormData({
        statusName: "",
        statusCode: "",
        colorCode: "",
        statusOrder: 0,
        isDefault: false,
        isActive: true,
      });
    }
  }, [editingStatus, dialogMode]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.statusName?.trim()) {
      newErrors.statusName = t("settingsB.leadStatuses.validation.statusNameRequired");
    }

    if (!formData.statusCode?.trim()) {
      newErrors.statusCode = t("settingsB.leadStatuses.validation.statusCodeRequired");
    }

    if (!formData.colorCode?.trim()) {
      newErrors.colorCode = t("settingsB.leadStatuses.validation.colorRequired");
    } else {
      const hexRegex = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

      if (!hexRegex.test(formData.colorCode)) {
        newErrors.colorCode = t("settingsB.leadStatuses.validation.colorInvalid");
      }
    }

    if (formData.statusOrder === "" || formData.statusOrder === null) {
      newErrors.statusOrder = t("settingsB.leadStatuses.validation.orderRequired");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const filteredData = statusList
    .filter(
      (item) =>
        item.statusName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.statusCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.colorCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.statusOrder?.toString().includes(searchTerm) ||
        item.isActive
          ?.toString()
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => a.statusOrder - b.statusOrder);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  const handleSaveStatus = async () => {
    try {
      // const user = getUserData();

      const isValid = validateForm();

      if (!isValid) {
        return;
      }

      if (!user) return;

      const basePayload = {
        tenantId: tenantId,
        entityId: entityId,
        statusName: formData.statusName,
        statusCode: formData.statusCode,
        statusOrder: Number(formData.statusOrder),
        colorCode: formData.colorCode,
        isDefault: formData.isDefault,
        isActive: formData.isActive,
        isDelete: false,
      };

      if (dialogMode === "create") {
        console.log("create Enter");
        const payload = {
          ...basePayload,
          createdOn: new Date().toISOString(),
          createdBy: userId,
        };
        await createLeadStatus(payload).unwrap();
      } else {
        const payload = {
          id: editingStatus.id,
          ...basePayload,
          modifyOn: new Date().toISOString(),
          modifyBy: userId,
        };

        await updateLeadStatus(payload).unwrap();
      }

      setIsDialogOpen(false);
      setEditingStatus(null);
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const handleDeleteStatus = async () => {
    if (!deletingStatus?.id) return;

    try {
      await deleteStatus({ id: deletingStatus.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingStatus(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      statusName: "",
      statusCode: "",
      colorCode: "#000000",
      statusOrder: 0,
      isDefault: false,
      isActive: true,
    });

    setErrors({});
    setEditingStatus(null);
    setDialogMode("create");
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
    //           const pageIds = paginatedData.map((row) => row.id);
    //           setSelectedRows(pageIds);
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
    //           setSelectedRows((prev) =>
    //             prev.filter((id) => id !== row.id)
    //           );
    //         }
    //       }}
    //     />
    //   ),
    // },
    {
      header: t("settingsB.leadStatuses.statusName"),
      accessor: "statusName",
      sortable: true,
      render: (row) => <div className="py-2">{row.statusName}</div>,
    },
    {
      header: t("settingsB.leadStatuses.code"),
      accessor: "statusCode",
      sortable: true,
      render: (row) => <div className="py-2">{row.statusCode}</div>,
    },
    {
      header: t("settingsB.leadStatuses.color"),
      accessor: "colorCode",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded-full"
            style={{ backgroundColor: row.colorCode }}
          />
          <bdi>{row.colorCode}</bdi>
        </div>
      ),
    },
    {
      header: t("settingsB.leadStatuses.order"),
      accessor: "statusOrder",
      render: (row) => <div className="py-2">{row.statusOrder}</div>,
    },
    {
      header: t("settingsB.leadStatuses.active"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-sm px-3 py-1 rounded-md font-medium ${
              row.isActive
                ? "buttonclasscss text-white"
                : "border border-red-400 text-red-500"
            }`}
          >
            {row.isActive ? t("settingsB.leadStatuses.active") : t("settingsB.leadStatuses.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsB.leadStatuses.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              setDialogMode("edit");
              setEditingStatus(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            onClick={() => {
              setDeletingStatus(row);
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
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {/* Header */}
        <div className="flex justify-between mb-6">
          <p className="text-2xl font-semibold text-gray-700">{t("settingsB.leadStatuses.title")}</p>

          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingStatus(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsB.leadStatuses.addStatus")}</span>
              </Button>
            </DialogTrigger>

            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} className="rtl:-scale-x-100" />
              <span>{t("settingsB.leadStatuses.exit")}</span>
            </Button>
          </div>
        </div>

        <DialogContent className="max-w-5xl outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{dialogMode === "edit" ? t("settingsB.leadStatuses.editStatus") : t("settingsB.leadStatuses.createStatus")}</h2>
            </div>
          </DialogHeader>

          <div className="p-6">
            {/* Top Fields */}
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsB.leadStatuses.statusName")} <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  name="statusName"
                  value={formData.statusName}
                  onChange={handleChange}
                  placeholder={t("settingsB.leadStatuses.statusNamePlaceholder")}
                />
                {errors.statusName && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.statusName}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsB.leadStatuses.statusCode")} <span className="text-red-500">*</span>
                </label>
                <Input
                  name="statusCode"
                  value={formData.statusCode}
                  onChange={handleChange}
                  placeholder={t("settingsB.leadStatuses.statusCodePlaceholder")}
                />
                {errors.statusCode && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.statusCode}
                  </p>
                )}
              </div>
              {/* <div>
                <label className="text-sm text-gray-700">{t("settingsB.leadStatuses.color")}</label>
                <Input name="colorCode" value={formData.colorCode} onChange={handleChange} placeholder="Enter Color Code." />
              </div> */}
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsB.leadStatuses.color")} <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col mt-1">
                  <div className="flex items-center gap-2">
                    {/* 🎨 Color Picker */}
                    <input
                      type="color"
                      value={formData.colorCode || "#000000"}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          colorCode: e.target.value,
                        }))
                      }
                      className="w-10 h-9 rounded border border-gray-200 cursor-pointer p-0.5"
                    />

                    <Input
                      name="colorCode"
                      placeholder="#000000"
                      value={formData.colorCode || ""}
                      onChange={(e) => {
                        const value = e.target.value;

                        // allow only # + hex characters and max length 7
                        if (/^#?[0-9A-Fa-f]{0,6}$/.test(value)) {
                          setFormData((prev) => ({
                            ...prev,
                            colorCode: value.startsWith("#")
                              ? value
                              : "#" + value,
                          }));
                        }

                        setErrors((prev) => ({
                          ...prev,
                          colorCode: "",
                        }));
                      }}
                    />
                  </div>
                  {errors.colorCode && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.colorCode}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 mt-6">
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsB.leadStatuses.order")} <span className="text-red-500">*</span>
                </label>
                <Input
                  name="statusOrder"
                  value={formData.statusOrder}
                  onChange={handleChange}
                  type={"number"}
                  placeholder={t("settingsB.leadStatuses.orderPlaceholder")}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="isDefault"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                  type="checkbox"
                  className="accent-red-500 w-4 h-4"
                />
                <label
                  htmlFor="isDefault"
                  className="text-sm text-gray-700 cursor-pointer"
                >
                  {t("settingsB.leadStatuses.defaultStatus")}
                </label>
              </div>

              {dialogMode === "edit" && (
                <div className="flex flex-col gap-2 mt-2">
                  <label className="text-sm text-gray-700">
                    {t("settingsB.leadStatuses.activeStatus")}
                  </label>
                  <div className="">
                    <CustomSwitch
                      checked={formData.isActive}
                      onChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          isActive: value,
                        }))
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="border-t p-4">
            <div className="w-full flex justify-center gap-3">
              <DialogClose>
                <Button variant="outline" onClick={resetForm}>
                  {t("common.cancel")}
                </Button>
              </DialogClose>

              {/* <DialogClose> */}
              <Button
                variant="danger"
                onClick={handleSaveStatus}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating
                    ? t("settingsB.leadStatuses.updating")
                    : t("settingsB.leadStatuses.update")
                  : isCreating
                  ? t("common.saving")
                  : t("settingsB.leadStatuses.save")}
              </Button>
              {/* </DialogClose> */}
            </div>
          </DialogFooter>
        </DialogContent>

        <div className="bg-white border rounded-md overflow-auto">
          {/* <div className="flex justify-between items-center p-4">
            <div className="">
              <Input
                placeholder={t.search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div> */}

          <div className="relative min-h-[40vh]">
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
        </div>

        {/* Pagination */}
        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {t("settingsB.leadStatuses.showing", { page: currentPage, total: totalPages })}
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
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center text-center px-8 py-6">
            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {t("settingsB.leadStatuses.deleteTitle")}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">
              {t("settingsB.leadStatuses.deleteDesc")}
            </p>

            {deletingStatus && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsB.leadStatuses.statusLabel")}: {deletingStatus.statusName}
              </p>
            )}
          </div>

          {/* Warning Bar */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsB.leadStatuses.warning")}
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteStatus}
            >
              {isDeleting ? t("settingsB.leadStatuses.deleting") : t("settingsB.leadStatuses.deleteConfirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeadStatusesPage;
