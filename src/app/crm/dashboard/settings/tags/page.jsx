"use client"
import React, { useEffect, useState } from 'react'
import { useT } from '@/lib/i18n/useT';
import { keySlug } from '@/lib/i18n/slug';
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
import CustomSelect from '@/components/formbuilder/CustomSelect';
import { useCreateTagMutation, useDeleteTagMutation, useTagsQuery, useUpdateTagMutation } from '@/features/api/tagApi';
import { useAuth } from '@/hooks/useAuth';

const Page = () => {
  const { user } = useAuth();
  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const userId = user?.userData?.user?.id;

  const t = useT("crm");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingTag, setEditingTag] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingTag, setDeletingTag] = useState(null);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    tagName: "",
    tagType: "",
    tagColor: "",
    isActive: true,
  });

  const { data, isLoading } = useTagsQuery();
  const tagList = data?.data || [];

  const [createTag, { isLoading: isCreating }] = useCreateTagMutation();
  const [updateTag, { isLoading: isUpdating }] = useUpdateTagMutation();
  const [deleteTag, { isLoading: isDeleting }] = useDeleteTagMutation();

  useEffect(() => {
    if (dialogMode === "edit" && editingTag) {
      setFormData({
        tagName: editingTag.tagName || "",
        tagType: editingTag.tagType || "",
        tagColor: editingTag.tagColor || "",
        isActive: editingTag.isActive ?? true,
      });
    } else {
      setFormData({
        tagName: "",
        tagType: "",
        tagColor: "",
        isActive: true,
      });
    }
  }, [editingTag, dialogMode]);

  const getUserData = () => {
    const raw = localStorage.getItem("hisuser");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      tenantId: parsed.userData.user.tenantId,
      entityId: parsed.userData.user.selectedEntityId,
      userId: parsed.userData.user.id,
    };
  };

  const resetForm = () => {
    setFormData({
      tagName: "",
      tagType: "",
      tagColor: "",
      isActive: true,
    });
    setErrors({});
    setEditingTag(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSaveTag = async () => {
    try {
      // const user = getUserData();
      if (!user) return;

      const newErrors = {};
      const hexRegex = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

      if (!formData.tagName.trim()) {
        newErrors.tagName = t("settingsC.tags.errors.tagName");
      }

      if (!formData.tagType) {
        newErrors.tagType = t("settingsC.tags.errors.tagType");
      }

      if (!formData.tagColor.trim()) {
        newErrors.tagColor = t("settingsC.tags.errors.tagColor");
      } else if (!hexRegex.test(formData.tagColor)) {
        newErrors.tagColor = t("settingsC.tags.errors.tagColorInvalid");
      }

      setErrors(newErrors);

      // ❌ Stop if errors exist
      if (Object.keys(newErrors).length > 0) return;

      const basePayload = {
        tenantId,
        entityId,
        tagName: formData.tagName,
        tagColor: formData.tagColor,
        tagType: formData.tagType,
        isActive: formData.isActive,
        isDelete: false,
      };

      if (dialogMode === "create") {
        const payload = {
          ...basePayload,
          createdOn: new Date().toISOString(),
          createdBy: userId,
        };
        await createTag(payload).unwrap();
      } else {
        const payload = {
          id: editingTag.id,
          ...basePayload,
          createdOn: editingTag.createdOn || null,
          createdBy: editingTag.createdBy || null,
          modifyOn: new Date().toISOString(),
          modifyBy: userId,
        };
        await updateTag(payload).unwrap();
      }

      setIsDialogOpen(false);
      setEditingTag(null);
      setErrors({});
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const handleDeleteTag = async () => {
    if (!deletingTag?.id) return;
    try {
      await deleteTag({ id: deletingTag.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingTag(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const filteredData = tagList.filter((item) =>
    item.tagName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.tagType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.tagColor?.toString().includes(searchTerm)
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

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
      header: t("settingsC.tags.colTagName"),
      accessor: "tagName",
      sortable: true,
      render: (row) => <div className="py-2">{row.tagName}</div>,
    },
    {
      header: t("settingsC.tags.colTagType"),
      accessor: "tagType",
      render: (row) => <div className="py-2">{t(`settingsC.entityTypes.${keySlug(row.tagType)}`, { defaultValue: row.tagType })}</div>,
    },
    {
      header: t("settingsC.tags.colColor"),
      accessor: "tagColor",
      render: (row) => (
        <div className="flex items-center gap-2 py-2">
          <span
            className="w-4 h-4 rounded-full border"
            style={{ backgroundColor: row.tagColor }}
          />
          <bdi>{row.tagColor}</bdi>
        </div>
      ),
    },
    {
      header: t("settingsC.tags.colActive"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-sm px-3 py-1 rounded-md font-medium ${row.isActive
              ? "buttonclasscss text-white"
              : "border border-red-400 text-red-500"
              }`}
          >
            {row.isActive ? t("settingsC.shared.active") : t("settingsC.shared.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsC.shared.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              setDialogMode("edit");
              setEditingTag(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            onClick={() => {
              setDeletingTag(row);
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
      <Dialog open={isDialogOpen} onOpenChange={(open) => {
        setIsDialogOpen(open);
        if (!open) resetForm(); // ✅ reset when closing
      }} modal={false} >
        {/* Header */}
        <div className="flex justify-between mb-6">
          <p className="text-2xl font-semibold text-gray-700">{t("settingsC.tags.pageTitle")}</p>

          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingTag(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsC.tags.addBtn")}</span>
              </Button>
            </DialogTrigger>

            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} className="rtl:-scale-x-100" />
              <span>{t("settingsC.shared.exit")}</span>
            </Button>
          </div>
        </div>

        {/* Create / Edit Dialog */}
        <DialogContent className="max-w-4xl outline-0 backdrop-blur-2xl shadow-2xl ">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{dialogMode === "edit" ? t("settingsC.tags.editTitle") : t("settingsC.tags.addTitle")}</h2>
            </div>
          </DialogHeader>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-gray-700">{t("settingsC.tags.tagName")} <span className='text-red-500'>*</span></label>
                <Input
                  name="tagName"
                  value={formData.tagName}
                  onChange={(e) => {
                    handleChange(e);

                    const value = e.target.value;
                    if (value.trim()) {
                      setErrors((prev) => {
                        const newErr = { ...prev };
                        delete newErr.tagName;
                        return newErr;
                      });
                    }
                  }}
                  placeholder={t("settingsC.tags.tagNamePlaceholder")}
                />
                {errors.tagName && (
                  <p className="text-red-500 text-xs mt-1">{errors.tagName}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-700">{t("settingsC.tags.tagType")} <span className='text-red-500'>*</span></label>
                <CustomSelect
                  name="tagType"
                  value={formData?.tagType ?? null}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, tagType: val }));

                    if (val) {
                      setErrors((prev) => {
                        const newErr = { ...prev };
                        delete newErr.tagType;
                        return newErr;
                      });
                    }
                  }}
                  options={["Lead", "Contact", "Deal"].map((v) => ({
                    label: t(`settingsC.entityTypes.${keySlug(v)}`, { defaultValue: v }),
                    value: v,
                  }))}
                />
                {errors.tagType && (
                  <p className="text-red-500 text-xs mt-1">{errors.tagType}</p>
                )}
              </div>

              <div>
                <div className="">
                  <label className="text-sm text-gray-700">{t("settingsC.tags.tagColor")} <span className='text-red-500'>*</span></label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      name="tagColor"
                      value={formData.tagColor || "#000000"}
                      onChange={(e) => {
                        handleChange(e);

                        const value = e.target.value;
                        if (value.trim()) {
                          setErrors((prev) => {
                            const newErr = { ...prev };
                            delete newErr.tagColor;
                            return newErr;
                          });
                        }

                        setErrors((prev) => {
                          const newErr = { ...prev };
                          delete newErr.tagColor;
                          return newErr;
                        });
                      }}
                      className="w-10 h-9 rounded border border-gray-200 cursor-pointer p-0.5"
                    />
                    <Input
                      name="tagColor"
                      value={formData.tagColor}
                      // onChange={handleChange}
                      onChange={(e) => {
                        let value = e.target.value;

                        // ✅ Allow only hex characters
                        value = value.replace(/[^#0-9A-Fa-f]/g, "");

                        // ✅ Ensure starts with #
                        if (!value.startsWith("#")) {
                          value = "#" + value.replace(/#/g, "");
                        }

                        // ✅ Limit to 7 chars (# + 6 hex)
                        value = value.slice(0, 7);

                        setFormData((prev) => ({
                          ...prev,
                          tagColor: value,
                        }));

                        // ✅ Validate HEX format
                        const hexRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

                        setErrors((prev) => {
                          const newErr = { ...prev };

                          if (hexRegex.test(value)) {
                            delete newErr.tagColor;
                          } else {
                            newErr.tagColor = t("settingsC.tags.errors.tagColorInvalid");
                          }

                          return newErr;
                        });
                      }}
                      dir="ltr"
                      placeholder={t("settingsC.tags.tagColorPlaceholder")}
                    />
                  </div>
                </div>
                {errors.tagColor && (
                  <p className="text-red-500 text-xs mt-1">{errors.tagColor}</p>
                )}
              </div>

              {dialogMode === "edit" && (
                <div className="flex items-center gap-3 mt-4">
                  <label className="text-sm text-gray-700">{t("settingsC.tags.activeStatus")}</label>
                  <CustomSwitch
                    checked={formData.isActive}
                    color="#43A047"
                    onChange={(value) =>
                      setFormData((prev) => ({ ...prev, isActive: value }))
                    }
                  />
                </div>
              )}

            </div>
          </div>

          <DialogFooter className="border-t p-4">
            <div className="w-full flex justify-center gap-3">
              <DialogClose asChild>
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>

              {/* <DialogClose asChild> */}
              <Button
                variant="danger"
                onClick={handleSaveTag}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating
                    ? t("settingsC.tags.updating")
                    : t("settingsC.tags.updateTag")
                  : isCreating
                    ? t("common.saving")
                    : t("settingsC.tags.saveTag")}
              </Button>
              {/* </DialogClose> */}
            </div>
          </DialogFooter>
        </DialogContent>

        {/* Table */}
        <div className="bg-white border rounded-md overflow-auto">
          <div className="relative">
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
            {t("settingsC.shared.showing", { page: currentPage, total: totalPages })}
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

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">

          <div className="flex flex-col items-center text-center px-8 py-6">
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            <h2 className="text-2xl font-semibold text-gray-600">{t("settingsC.tags.deleteTitle")}</h2>

            <p className="text-gray-500 text-sm mt-2">{t("settingsC.tags.deleteConfirm")}</p>

            {deletingTag && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsC.tags.deleteTag")}: {deletingTag.tagName}
              </p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsC.shared.deleteWarning")}
          </div>

          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteTag}
            >
              {isDeleting ? t("settingsC.shared.deleting") : t("settingsC.shared.yesDelete")}
            </Button>
          </div>

        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;