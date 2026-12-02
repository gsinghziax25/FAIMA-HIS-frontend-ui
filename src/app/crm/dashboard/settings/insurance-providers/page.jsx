"use client"

import React, { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTrigger, DialogClose } from "@/components/ui/Dialog";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CustomSwitch from "@/components/ui/CustomSwitch";
import { GoPlus } from "react-icons/go";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { RxExit } from "react-icons/rx";
import {
  useCreateInsuranceProviderMutation,
  useDeleteInsuranceProviderMutation,
  useInsuranceProvidersQuery,
  useUpdateInsuranceProviderMutation,
} from "@/features/api/insuranceProviderApi";
import PhoneInput from "@/components/formbuilder/PhoneInput";

const defaultFormData = {
  providerName: "",
  providerCode: "",
  contactPerson: "",
  contactPhone: "",
  contactPhoneCountryCode: "+91",
  contactEmail: "",
  notes: "",
  isActive: true,
}

const InsuranceProvidersPage = () => {
  const t = useT("crm");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingProvider, setEditingProvider] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingProvider, setDeletingProvider] = useState(null);

  const [formData, setFormData] = useState(defaultFormData);
  const [errors, setErrors] = useState({});

  const { data, isLoading } = useInsuranceProvidersQuery();
  const providerList = data?.data || [];

  const [createInsuranceProvider, { isLoading: isCreating }] = useCreateInsuranceProviderMutation();
  const [updateInsuranceProvider, { isLoading: isUpdating }] = useUpdateInsuranceProviderMutation();
  const [deleteInsuranceProvider, { isLoading: isDeleting }] = useDeleteInsuranceProviderMutation();

  useEffect(() => {
    if (dialogMode === "edit" && editingProvider) {

      const splitPhone = (phone) => {

        if (!phone) {
          return {
            code: "+91",
            number: ""
          };
        }

        if (phone.startsWith("+966")) {
          return {
            code: "+966",
            number: phone.replace("+966", "")
          };
        }

        if (phone.startsWith("+1")) {
          return {
            code: "+1",
            number: phone.replace("+1", "")
          };
        }

        if (phone.startsWith("+44")) {
          return {
            code: "+44",
            number: phone.replace("+44", "")
          };
        }

        return {

          code: "+91",

          number: phone.replace("+91", "")

        };

      };

      const phoneData =
        splitPhone(editingProvider.contactPhone);
      setFormData({
        providerName: editingProvider.providerName || "",
        providerCode: editingProvider.providerCode || "",
        contactPerson: editingProvider.contactPerson || "",
        // contactPhone: editingProvider.contactPhone || "",
        contactPhone: phoneData.number,
        contactPhoneCountryCode: phoneData.code,
        contactEmail: editingProvider.contactEmail || "",
        notes: editingProvider.notes || "",
        isActive: editingProvider.isActive ?? true,
      });
    } else {
      setFormData({
        providerName: "",
        providerCode: "",
        contactPerson: "",
        contactPhone: "",
        contactEmail: "",
        notes: "",
        isActive: true,
      });
    }
  }, [editingProvider, dialogMode]);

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors(prev => ({
      ...prev,
      [name]: ""
    }));
  };

  const validateForm = () => {

    const newErrors = {};

    if (!formData.providerName?.trim()) {
      newErrors.providerName = t("settingsB.insuranceProviders.validation.providerNameRequired");
    }

    if (!formData.providerCode?.trim()) {
      newErrors.providerCode = t("settingsB.insuranceProviders.validation.providerCodeRequired");
    }

    if (!formData.contactPerson?.trim()) {
      newErrors.contactPerson = t("settingsB.insuranceProviders.validation.contactPersonRequired");
    }

    // phone validation
    if (!formData.contactPhone?.trim()) {
      newErrors.contactPhone = t("settingsB.insuranceProviders.validation.phoneRequired");
    } else if (!/^[0-9]{10}$/.test(formData.contactPhone)) {
      newErrors.contactPhone = t("settingsB.insuranceProviders.validation.phoneDigits");
    }

    // email validation
    if (!formData.contactEmail?.trim()) {
      newErrors.contactEmail = t("settingsB.insuranceProviders.validation.emailRequired");
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.contactEmail)
    ) {

      newErrors.contactEmail = t("settingsB.insuranceProviders.validation.emailInvalid");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProvider = async () => {
    const isValid = validateForm();

    if (!isValid) return;

    const fullPhone =

      formData.contactPhone
        ? `${formData.contactPhoneCountryCode}${formData.contactPhone}`
        : "";

    try {
      const user = getUserData();
      if (!user) return;

      const basePayload = {
        tenantId: user.tenantId,
        entityId: user.entityId,
        providerName: formData.providerName,
        providerCode: formData.providerCode,
        contactPerson: formData.contactPerson,
        // contactPhone: formData.contactPhone,
        contactPhone: fullPhone,
        contactEmail: formData.contactEmail,
        notes: formData.notes,
        isActive: formData.isActive,
        isDelete: false,
      };

      if (dialogMode === "create") {
        const payload = {
          ...basePayload,
          createdOn: new Date().toISOString(),
          createdBy: user.userId,
        };
        await createInsuranceProvider(payload).unwrap();
      } else {
        const payload = {
          id: editingProvider.id,
          ...basePayload,
          createdOn: editingProvider.createdOn || null,
          createdBy: editingProvider.createdBy || null,
          modifyOn: new Date().toISOString(),
          modifyBy: user.userId,
        };
        await updateInsuranceProvider(payload).unwrap();
      }

      // reset form
      setFormData(defaultFormData);

      // clear errors
      setErrors({});
      setIsDialogOpen(false);
      setEditingProvider(null);
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const handleDeleteProvider = async () => {
    if (!deletingProvider?.id) return;
    try {
      await deleteInsuranceProvider({ id: deletingProvider.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingProvider(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const filteredData = providerList.filter(
    (item) =>
      item.providerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.providerCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contactPhone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contactEmail?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  const handleReset = () => {
    setFormData(defaultFormData);
    setErrors({});
    setEditingProvider(null);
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
      header: t("settingsB.insuranceProviders.colProviderName"),
      accessor: "providerName",
      sortable: true,
      render: (row) => <div className="py-2">{row.providerName || "—"}</div>,
    },
    {
      header: t("settingsB.insuranceProviders.colCode"),
      accessor: "providerCode",
      sortable: true,
      render: (row) => <div className="py-2"><bdi>{row.providerCode || "—"}</bdi></div>,
    },
    {
      header: t("settingsB.insuranceProviders.colContactPerson"),
      accessor: "contactPerson",
      sortable: true,
      render: (row) => <div className="py-2">{row.contactPerson || "—"}</div>,
    },
    {
      header: t("settingsB.insuranceProviders.colPhone"),
      accessor: "contactPhone",
      render: (row) => <div className="py-2"><bdi>{row.contactPhone || "—"}</bdi></div>,
    },
    {
      header: t("settingsB.insuranceProviders.colEmail"),
      accessor: "contactEmail",
      sortable: true,
      render: (row) => <div className="py-2"><bdi>{row.contactEmail || "—"}</bdi></div>,
    },
    {
      header: t("settingsB.insuranceProviders.colActive"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-sm px-3 py-1 rounded-md font-medium ${row.isActive
              ? "buttonclasscss text-white"
              : "border border-red-400 text-red-500"
              }`}
          >
            {row.isActive ? t("settingsB.insuranceProviders.active") : t("settingsB.insuranceProviders.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsB.insuranceProviders.colAction"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              setDialogMode("edit");
              setEditingProvider(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-600"
            onClick={() => {
              setDeletingProvider(row);
              setDeleteDialogOpen(true);
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 w-full">
      {/* Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>

        {/* Header */}
        <div className="flex justify-between mb-6">
          <p className="text-2xl font-semibold text-gray-700">{t("settingsB.insuranceProviders.pageTitle")}</p>
          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingProvider(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsB.insuranceProviders.addBtn")}</span>
              </Button>
            </DialogTrigger>
            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} className="rtl:-scale-x-100" />
              <span>{t("settingsB.insuranceProviders.exit")}</span>
            </Button>
          </div>
        </div>

        <DialogContent className="max-w-5xl outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{dialogMode === "edit" ? t("settingsB.insuranceProviders.editTitle") : t("settingsB.insuranceProviders.addTitle")}</h2>
            </div>
          </DialogHeader>

          <div className="p-6 grid grid-cols-3 gap-6">
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.insuranceProviders.providerName")} <span className="text-red-500">*</span></label>
              <Input
                name="providerName"
                value={formData.providerName}
                onChange={handleChange}
                placeholder={t("settingsB.insuranceProviders.providerNamePlaceholder")}
              />
              {errors.providerName && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.providerName}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.insuranceProviders.providerCode")} <span className="text-red-500">*</span></label>
              <Input
                name="providerCode"
                value={formData.providerCode}
                onChange={handleChange}
                placeholder={t("settingsB.insuranceProviders.providerCodePlaceholder")}
              />
              {errors.providerCode && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.providerCode}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.insuranceProviders.contactPerson")} <span className="text-red-500">*</span></label>
              <Input
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleChange}
                placeholder={t("settingsB.insuranceProviders.contactPersonPlaceholder")}
              />
              {errors.contactPerson && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.contactPerson}
                </p>
              )}
            </div>
            {/* <div>
              <label className="text-sm text-gray-700">{t("settingsB.insuranceProviders.phone")} <span className="text-red-500">*</span></label>
              <Input
                name="contactPhone"
                value={formData.contactPhone}
                // onChange={handleChange}
                placeholder={t.phonePlaceholder}
                onChange={(e) => {

                  const value =
                    e.target.value
                      .replace(/[^0-9]/g, "")
                      .slice(0, 10);

                  setFormData(prev => ({
                    ...prev,
                    contactPhone: value
                  }));

                  setErrors(prev => ({
                    ...prev,
                    contactPhone: ""
                  }));

                }}
              />
              {errors.contactPhone && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.contactPhone}
                </p>
              )}
            </div> */}
            <PhoneInput

              label={t("settingsB.insuranceProviders.phone")}

              value={formData.contactPhone}

              codeValue={
                formData.contactPhoneCountryCode || "+91"
              }

              onChange={(number) =>
                setFormData(prev => ({
                  ...prev,
                  contactPhone: number
                }))
              }

              onCodeChange={(code) =>
                setFormData(prev => ({
                  ...prev,
                  contactPhoneCountryCode: code
                }))
              }

              required

              error={
                errors.contactPhone
                  ? { message: errors.contactPhone }
                  : null
              }

            />
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.insuranceProviders.email")} <span className="text-red-500">*</span></label>
              <Input
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                placeholder={t("settingsB.insuranceProviders.emailPlaceholder")}
              />
              {errors.contactEmail && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.contactEmail}
                </p>
              )}
            </div>
            <div className="col-span-2">
              <label className="text-sm text-gray-700">{t("common.notes")}</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder={t("settingsB.insuranceProviders.notesPlaceholder")}
                className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
              />
            </div>

            {dialogMode === "edit" && (
              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm text-gray-700">{t("settingsB.insuranceProviders.activeStatus")}</label>
                <CustomSwitch
                  checked={formData.isActive}
                  onChange={(value) => setFormData((prev) => ({ ...prev, isActive: value }))}
                />
              </div>
            )}

          </div>

          <DialogFooter className="border-t p-4">
            <div className="w-full flex justify-center gap-3">
              <DialogClose>
                <Button variant="outline" onClick={handleReset}>{t("common.cancel")}</Button>
              </DialogClose>
              {/* <DialogClose> */}
              <Button
                variant="danger"
                onClick={handleSaveProvider}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating
                    ? t("settingsB.insuranceProviders.updating")
                    : t("settingsB.insuranceProviders.updateProvider")
                  : isCreating
                    ? t("common.saving")
                    : t("settingsB.insuranceProviders.saveProvider")}
              </Button>
              {/* </DialogClose> */}
            </div>
          </DialogFooter>
        </DialogContent>

        {/* Table */}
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
            {t("settingsB.insuranceProviders.showing", { page: currentPage, total: totalPages })}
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
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-600">{t("settingsB.insuranceProviders.deleteTitle")}</h2>
            <p className="text-gray-500 text-sm mt-2">{t("settingsB.insuranceProviders.deleteConfirm")}</p>
            {deletingProvider && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsB.insuranceProviders.deleteProvider")}: {deletingProvider.providerName}
              </p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsB.insuranceProviders.deleteWarning")}
          </div>

          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteProvider}
            >
              {isDeleting ? t("settingsB.insuranceProviders.deleting") : t("settingsB.insuranceProviders.yesDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InsuranceProvidersPage;