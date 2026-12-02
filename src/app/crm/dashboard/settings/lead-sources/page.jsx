"use client"
import { useT } from '@/lib/i18n/useT';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/Dialog';
import DataTable from '@/components/reuseableComponents/DataTable';
import Pagination from '@/components/reuseableComponents/Pagination';
import { Input } from '@/components/ui/input';
import CustomSwitch from '@/components/ui/CustomSwitch';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { RxExit } from 'react-icons/rx';
import { Button } from '@/components/ui/button';
import { GoPlus } from 'react-icons/go';
import { FiEdit } from 'react-icons/fi';
import { useCreateLeadSourceMutation, useDeleteLeadSourceMutation, useLeadSourcesQuery, useUpdateLeadSourceMutation } from '@/features/api/leadApi';
import { useAuth } from '@/hooks/useAuth';

const defaultFormData = {
  sourceName: "",
  sourceCode: "",
  description: "",
  sortOrder: 0,
  isActive: true,
};

const Page = () => {
  const { user } = useAuth();
  const t = useT("crm");
  const router = useRouter();

  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const userId = user?.userData?.user?.id;

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingSource, setEditingSource] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingSource, setDeletingSource] = useState(null);

  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState(defaultFormData);

  const { data, isLoading } = useLeadSourcesQuery();
  const sourceList = data?.data || [];

  const [createSource, { isLoading: isCreating }] = useCreateLeadSourceMutation();
  const [updateSource, { isLoading: isUpdating }] = useUpdateLeadSourceMutation();
  const [deleteSource, { isLoading: isDeleting }] = useDeleteLeadSourceMutation();

  useEffect(() => {
    if (dialogMode === "edit" && editingSource) {
      setFormData({
        sourceName: editingSource.sourceName,
        sourceCode: editingSource.sourceCode,
        description: editingSource.description || "",
        sortOrder: editingSource.sortOrder,
        isActive: editingSource.isActive,
      });
    } else {
      setFormData({
        sourceName: "",
        sourceCode: "",
        description: "",
        sortOrder: 0,
        isActive: true,
      });
    }
  }, [editingSource, dialogMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: ""
    }));
  };

  const filteredData = sourceList.filter((item) =>
    item.sourceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sourceCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sortOrder?.toString().includes(searchTerm) ||
    item.isActive?.toString().toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => a.sortOrder - b.sortOrder);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  const validateForm = () => {

    const newErrors = {};

    if (!formData.sourceName?.trim()) {
      newErrors.sourceName = t("settingsD.leadSources.validation.sourceName");
    }

    if (!formData.sourceCode?.trim()) {
      newErrors.sourceCode = t("settingsD.leadSources.validation.sourceCode");
    }

    if (
      formData.sortOrder === "" ||
      formData.sortOrder === null
    ) {
      newErrors.sortOrder = t("settingsD.leadSources.validation.sortOrder");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSaveSource = async () => {
    const isValid = validateForm();

    if (!isValid) return;

    try {
      if (!user) return;

      const basePayload = {
        tenantId: tenantId,
        entityId: entityId,
        sourceName: formData.sourceName,
        sourceCode: formData.sourceCode,
        description: formData.description,
        sortOrder: Number(formData.sortOrder),
        isActive: formData.isActive,
        isDelete: false,
      };

      if (dialogMode === "create") {
        const payload = {
          ...basePayload,
          createdOn: new Date().toISOString(),
          createdBy: user.userId,
        };
        await createSource(payload).unwrap();
      } else {
        const payload = {
          id: editingSource.id,
          ...basePayload,
          modifyOn: new Date().toISOString(),
          modifyBy: userId,
          // createdBy: editingSource.createdBy || null,
          // createdOn: editingSource.createdOn || null
        };
        await updateSource(payload).unwrap();
      }

      setFormData(defaultFormData);
      setIsDialogOpen(false);
      setEditingSource(null);
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const handleDeleteSource = async () => {
    if (!deletingSource?.id) return;

    try {
      await deleteSource({ id: deletingSource.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingSource(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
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
      header: t("settingsD.leadSources.columns.sourceName"),
      accessor: "sourceName",
      sortable: true,
      render: (row) => <div className="py-2">{row.sourceName}</div>,
    },
    {
      header: t("settingsD.leadSources.columns.code"),
      accessor: "sourceCode",
      sortable: true,
      render: (row) => <div className="py-2">{row.sourceCode}</div>,
    },
    {
      header: t("settingsD.leadSources.columns.description"),
      accessor: "description",
      render: (row) => <div className="py-2">{row.description || "—"}</div>,
    },
    {
      header: t("settingsD.leadSources.columns.order"),
      accessor: "sortOrder",
      render: (row) => <div className="py-2">{row.sortOrder}</div>,
    },
    // {
    //   header: t.colActive,
    //   accessor: "isActive",
    //   render: (row) => (
    //     <div className="py-1">
    //       <CustomSwitch
    //         checked={row.isActive}
    //         color="#F44336"
    //         onChange={(value) => {
    //           console.log("Source changed:", row.id, value);
    //         }}
    //       />
    //     </div>
    //   ),
    // },
    {
      header: t("settingsD.leadSources.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-sm px-3 py-1 rounded-md font-medium ${row.isActive
              ? "buttonclasscss text-white"
              : "border border-red-400 text-red-500"
              }`}
          >
            {row.isActive ? t("settingsD.leadSources.status.active") : t("settingsD.leadSources.status.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsD.leadSources.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              setDialogMode("edit");
              setEditingSource(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            onClick={() => {
              setDeletingSource(row);
              setDeleteDialogOpen(true);
            }}
            className="w-5 h-5 cursor-pointer text-red-600"
          />
        </div>
      ),
    },
  ];

  return (
    <div className='p-2 w-full'>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {/* Header */}
        <div className="flex justify-between mb-6">
          <p className="text-2xl font-semibold text-gray-700">{t("settingsD.leadSources.pageTitle")}</p>

          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingSource(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsD.leadSources.addBtn")}</span>
              </Button>
            </DialogTrigger>

            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} />
              <span>{t("settingsD.leadSources.exit")}</span>
            </Button>
          </div>
        </div>

        <DialogContent className="max-w-5xl outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{dialogMode === "edit" ? t("settingsD.leadSources.editTitle") : t("settingsD.leadSources.addTitle")}</h2>
            </div>
          </DialogHeader>

          <div className="p-6">
            {/* Top Fields */}
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="text-sm text-gray-700">{t("settingsD.leadSources.sourceName")} <span className='text-red-500'>*</span></label>
                <Input
                  name="sourceName"
                  value={formData.sourceName}
                  onChange={handleChange}
                  placeholder={t("settingsD.leadSources.sourceNamePlaceholder")}
                />
                {errors.sourceName && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.sourceName}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-700">{t("settingsD.leadSources.sourceCode")} <span className='text-red-500'>*</span></label>
                <Input
                  name="sourceCode"
                  value={formData.sourceCode}
                  onChange={handleChange}
                  placeholder={t("settingsD.leadSources.sourceCodePlaceholder")}
                />
                {errors.sourceCode && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.sourceCode}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-700">{t("settingsD.leadSources.sortOrder")} <span className='text-red-500'>*</span></label>
                <Input
                  name="sortOrder"
                  value={formData.sortOrder}
                  onChange={handleChange}
                  type="number"
                  placeholder={t("settingsD.leadSources.sortOrderPlaceholder")}
                />
                {errors.sortOrder && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.sortOrder}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 mt-6">
              <div className="col-span-2">
                <label className="text-sm text-gray-700">{t("settingsD.leadSources.description")}</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder={t("settingsD.leadSources.descriptionPlaceholder")}
                  className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
                />
              </div>

              {dialogMode === "edit" && (
                <div className="flex flex-col gap-2 mt-2">
                  <label className="text-sm text-gray-700">{t("settingsD.leadSources.activeStatus")}</label>
                  <div>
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
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>

              {/* <DialogClose> */}
              <Button
                variant="danger"
                onClick={handleSaveSource}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating
                    ? t("settingsD.leadSources.updating")
                    : t("settingsD.leadSources.updateSource")
                  : isCreating
                    ? t("common.saving")
                    : t("settingsD.leadSources.saveSource")}
              </Button>
              {/* </DialogClose> */}
            </div>
          </DialogFooter>
        </DialogContent>

        <div className="bg-white border rounded-md overflow-auto">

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
            {t("settingsD.leadSources.showing", { page: currentPage, total: totalPages })}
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">

          <div className="flex flex-col items-center text-center px-8 py-6">
            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">
              {t("settingsD.leadSources.deleteTitle")}
            </h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">
              {t("settingsD.leadSources.deleteConfirm")}
            </p>

            {deletingSource && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsD.leadSources.deleteSource")}: <bdi>{deletingSource.sourceName}</bdi>
              </p>
            )}
          </div>

          {/* Warning Bar */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsD.leadSources.deleteWarning")}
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
              onClick={handleDeleteSource}
            >
              {isDeleting ? t("settingsD.leadSources.deleting") : t("settingsD.leadSources.yesDelete")}
            </Button>
          </div>

        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Page