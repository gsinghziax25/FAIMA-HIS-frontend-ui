"use client";

import React, { useState } from "react";

import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

import { GoPlus } from "react-icons/go";
import { RiDeleteBin6Line } from "react-icons/ri";
import { FiEdit } from "react-icons/fi";

import { useAuth } from "@/hooks/useAuth";
import {
  useCustomFieldsQuery,
  useCreateCustomFieldMutation,
  useUpdateCustomFieldMutation,
  useDeleteCustomFieldMutation,
} from "@/features/api/customFieldApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// ─── Entity type options ─
const ENTITY_TYPES = ["Lead", "Contact", "Account", "Deal"];

const FIELD_TYPES = ["text", "number", "date", "boolean", "select"];

// ─── Default form state ────
const defaultForm = {
  fieldName: "",
  fieldLabel: "",
  fieldType: "",
  fieldOptions: "",
  entityType: "",
  isRequired: false,
  displayOrder: 0,
  isActive: true,
  isDelete: false,
};

// ─── Form label helper ──────────────────────────────────────────
function FormField({ label, children, required }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────
const Page = () => {
  const { user } = useAuth();
  const t = useT("crm");
  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const userId = user?.userData?.user?.id;

  // ── List / search / pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  // ── Dialog states
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState(null); // null = create
  const [form, setForm] = useState(defaultForm);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingField, setDeletingField] = useState(null);
  const [errors, setErrors] = useState({});

  // ── API hooks
  const { data, isLoading } = useCustomFieldsQuery();
  const customFields = data?.data || [];

  const [createCustomField, { isLoading: isCreating }] = useCreateCustomFieldMutation();
  const [updateCustomField, { isLoading: isUpdating }] = useUpdateCustomFieldMutation();
  const [deleteCustomField, { isLoading: isDeleting }] = useDeleteCustomFieldMutation();

  // ── Search filter + pagination
  const filteredData = customFields.filter((item) => {
    const q = searchTerm.toLowerCase();
    return (
      item.fieldName?.toLowerCase().includes(q) ||
      item.fieldLabel?.toLowerCase().includes(q) ||
      item.fieldType?.toLowerCase().includes(q) ||
      item.entityType?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  // ── Open Create dialog
  function openCreateDialog() {
    setEditingField(null);
    setForm(defaultForm);
    setFormDialogOpen(true);
  }

  // ── Open Edit dialog
  function openEditDialog(row) {
    setEditingField(row);
    setForm({
      fieldName: row.fieldName || "",
      fieldLabel: row.fieldLabel || "",
      fieldType: row.fieldType || "text",
      fieldOptions: row.fieldOptions || "",
      entityType: row.entityType || "Lead",
      isRequired: row.isRequired ?? false,
      displayOrder: row.displayOrder ?? 0,
      isActive: row.isActive ?? true,
      isDelete: row.isDelete ?? false,
    });
    setFormDialogOpen(true);
  }

  // ── Handle form input change
  function handleFormChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors(prev => ({
      ...prev,
      [name]: ""
    }));
  }

  // ── Submit create / update
  async function handleFormSubmit(e) {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      if (editingField) {
        // PUT
        const payload = {
          id: editingField.id,
          tenantId,
          entityId,
          fieldName: form.fieldName,
          fieldLabel: form.fieldLabel,
          fieldType: form.fieldType,
          fieldOptions: form.fieldOptions || null,
          entityType: form.entityType,
          isRequired: form.isRequired,
          displayOrder: Number(form.displayOrder),
          isActive: form.isActive,
          isDelete: form.isDelete,
          modifyOn: new Date().toISOString(),
          modifyBy: userId,
        };
        await updateCustomField(payload).unwrap();
      } else {
        // POST
        const payload = {
          tenantId,
          entityId,
          fieldName: form.fieldName,
          fieldLabel: form.fieldLabel,
          fieldType: form.fieldType,
          fieldOptions: form.fieldOptions || null,
          entityType: form.entityType,
          isRequired: form.isRequired,
          displayOrder: Number(form.displayOrder),
          isActive: form.isActive,
          isDelete: false,
          createdOn: new Date().toISOString(),
          createdBy: userId,
        };
        await createCustomField(payload).unwrap();
      }
      setFormDialogOpen(false);
      setEditingField(null);
      setForm(defaultForm);
    } catch (error) {
      console.error("Save failed:", error);
    }
  }

  // ── Delete
  async function handleDelete() {
    if (!deletingField?.id) return;
    try {
      await deleteCustomField({ id: deletingField.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingField(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  function validateForm() {
    const newErrors = {};

    if (!form.fieldName.trim()) {
      newErrors.fieldName = t("settingsC.customFields.errors.fieldName");
    }

    if (!form.fieldLabel.trim()) {
      newErrors.fieldLabel = t("settingsC.customFields.errors.fieldLabel");
    }

    if (!form.fieldType) {
      newErrors.fieldType = t("settingsC.customFields.errors.fieldType");
    }

    if (!form.entityType) {
      newErrors.entityType = t("settingsC.customFields.errors.entityType");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  const resetFormState = () => {
    setForm(defaultForm);
    setErrors({});
    setEditingField(null);
  };

  const columns = [
    // {
    //   header: "",
    //   accessor: "displayOrder",
    //   render: (row) => <div className="py-2 text-gray-500">{row.displayOrder}</div>,
    // },
    {
      header: t("settingsC.customFields.fieldName"),
      accessor: "fieldName",
      sortable: true,
      render: (row) => (
        <div className="py-2 font-medium text-gray-800">{row.fieldName}</div>
      ),
    },
    {
      header: t("settingsC.customFields.fieldLabel"),
      accessor: "fieldLabel",
      sortable: true,
      render: (row) => <div className="py-2">{row.fieldLabel}</div>,
    },
    {
      header: t("settingsC.customFields.fieldType"),
      accessor: "fieldType",
      render: (row) => (
        <div className="py-2">
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-md capitalize font-medium">
            {t(`settingsC.fieldTypes.${keySlug(row.fieldType)}`, { defaultValue: row.fieldType })}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsC.customFields.entityType"),
      accessor: "entityType",
      render: (row) => (
        <div className="py-2">
          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-md font-medium">
            {t(`settingsC.entityTypes.${keySlug(row.entityType)}`, { defaultValue: row.entityType })}
          </span>
        </div>
      ),
    },
    {
      header: t("common.required"),
      accessor: "isRequired",
      render: (row) => (
        <div className="py-2">
          {row.isRequired ? (
            <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-md font-medium">
              {t("common.required")}
            </span>
          ) : (
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-md font-medium">
              {t("common.optional")}
            </span>
          )}
        </div>
      ),
    },
    {
      header: t("settingsC.shared.status"),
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
        <div className="flex gap-3">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600 hover:text-blue-600 transition-colors"
            onClick={() => openEditDialog(row)}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-500 hover:text-red-700 transition-colors"
            onClick={() => {
              setDeletingField(row);
              setDeleteDialogOpen(true);
            }}
          />
        </div>
      ),
    },
  ];

  const isSaving = isCreating || isUpdating;

  return (
    <div className="p-2 w-full">
      {/* Header */}
      <div className="flex justify-between mb-6">
        <p className="text-2xl font-semibold text-gray-700">{t("settingsC.customFields.title")}</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={openCreateDialog}>
            <GoPlus size={16} />
            {t("settingsC.customFields.add")}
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
            notfound={isLoading ? t("common.loading") : t("settingsC.customFields.notFound")}
          />
        )}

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

      {/* ── Create / Edit Dialog ───────────────────────── */}
      <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-2xl">
          {/* Dialog Header */}
          <div className="bg-[#152B40] px-6 py-4 flex items-center justify-between">
            <DialogTitle className="text-white text-lg font-semibold">
              {editingField ? t("settingsC.customFields.editTitle") : t("settingsC.customFields.addTitle")}
            </DialogTitle>
          </div>

          {/* Form Body */}
          <form onSubmit={handleFormSubmit} className="px-6 py-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Field Name */}
              <FormField label={t("settingsC.customFields.fieldName")} required>
                <Input
                  name="fieldName"
                  value={form.fieldName}
                  onChange={handleFormChange}
                  placeholder={t("settingsC.customFields.namePlaceholder")}
                />
                {errors.fieldName && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.fieldName}
                  </p>
                )}
              </FormField>

              {/* Field Label */}
              <FormField label={t("settingsC.customFields.fieldLabel")} required>
                <Input
                  name="fieldLabel"
                  value={form.fieldLabel}
                  onChange={handleFormChange}
                  placeholder={t("settingsC.customFields.namePlaceholder")}
                />
                {errors.fieldLabel && (
                  <p className="text-red-500 text-xs mt-1">{errors.fieldLabel}</p>
                )}
              </FormField>

              {/* Field Type */}
              <FormField label={t("settingsC.customFields.fieldType")} required>
                <select
                  name="fieldType"
                  value={form.fieldType}
                  onChange={handleFormChange}
                  className="rounded-lg px-4 py-2 border border-gray-400 w-full focus:border-[#446986] focus:ring-1 focus:ring-[#446986] outline-none transition-colors bg-white text-sm"

                >
                  <option value="">{t("settingsC.customFields.selectFieldType")}</option>
                  {FIELD_TYPES.map((ft) => (
                    <option key={ft} value={ft}>
                      {t(`settingsC.fieldTypes.${keySlug(ft)}`, { defaultValue: ft })}
                    </option>
                  ))}
                </select>
                {errors.fieldType && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.fieldType}
                  </p>
                )}
              </FormField>

              {/* Entity Type */}
              <FormField label={t("settingsC.customFields.entityType")} required>
                <select
                  name="entityType"
                  value={form.entityType}
                  onChange={handleFormChange}
                  className="rounded-lg px-4 py-2 border border-gray-400 w-full focus:border-[#446986] focus:ring-1 focus:ring-[#446986] outline-none transition-colors bg-white text-sm"

                >
                  <option value="">{t("settingsC.customFields.selectEntityType")}</option>
                  {ENTITY_TYPES.map((et) => (
                    <option key={et} value={et}>
                      {t(`settingsC.entityTypes.${keySlug(et)}`, { defaultValue: et })}
                    </option>
                  ))}
                </select>
                {errors.entityType && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.entityType}
                  </p>
                )}
              </FormField>

              {/* Field Options */}
              <FormField label={t("settingsC.customFields.fieldOptions")}>
                <Input
                  name="fieldOptions"
                  value={form.fieldOptions}
                  onChange={handleFormChange}
                  placeholder={t("settingsC.customFields.optionsPlaceholder")}
                />
              </FormField>

              {/* Display Order */}
              <FormField label={t("settingsC.customFields.displayOrder")}>
                <Input
                  name="displayOrder"
                  type="number"
                  value={form.displayOrder}
                  onChange={handleFormChange}
                  min={0}
                  placeholder="0"
                />
              </FormField>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-6 pt-1">
              {/* Is Required */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="isRequired"
                  checked={form.isRequired}
                  onChange={handleFormChange}
                  className="w-4 h-4 accent-red-500"
                />
                <span className="text-sm font-medium text-gray-700">{t("common.required")}</span>
              </label>

              {/* Is Active */}
              {editingField && (
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={handleFormChange}
                    className="w-4 h-4 accent-red-500"
                  />
                  <span className="text-sm font-medium text-gray-700">{t("settingsC.shared.active")}</span>
                </label>
              )}
            </div>

            {/* Footer buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <DialogClose asChild>
                <Button type="button" variant="outline" onClick={resetFormState}>
                  {t("common.cancel")}
                </Button>
              </DialogClose>
              <Button type="submit" variant="danger" disabled={isSaving}>
                {isSaving ? t("common.saving") : editingField ? t("settingsC.customFields.updateField") : t("settingsC.customFields.createField")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ─────────────────── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden">
          <div className="flex flex-col items-center text-center px-8 py-6">
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700">
              {t("settingsC.customFields.deleteTitle")}
            </h2>
            <p className="text-gray-500 text-sm mt-2">
              {t("settingsC.customFields.deleteConfirm")}
            </p>
            {deletingField && (
              <p className="mt-2 font-medium text-gray-800">
                &ldquo;{deletingField.fieldName}&rdquo;
              </p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center">
            ⚠ {t("settingsC.shared.deleteWarning")}
          </div>

          <div className="flex justify-center gap-4 px-6 py-4">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button variant="danger" disabled={isDeleting} onClick={handleDelete}>
              {isDeleting ? t("settingsC.shared.deleting") : t("settingsC.shared.yesDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;