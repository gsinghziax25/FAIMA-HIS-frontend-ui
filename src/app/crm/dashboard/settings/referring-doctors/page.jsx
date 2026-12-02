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
  useCreateReferringDoctorMutation,
  useDeleteReferringDoctorMutation,
  useReferringDoctorsQuery,
  useUpdateReferringDoctorMutation,
} from "@/features/api/referringDoctorApi";
import PhoneInput from "@/components/formbuilder/PhoneInput";

const ReferringDoctorsPage = () => {
  const t = useT("crm");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingDoctor, setEditingDoctor] = useState(null);
  console.log("editing docot:", editingDoctor);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingDoctor, setDeletingDoctor] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    specialty: "",
    clinicHospitalName: "",
    phone: "",
    email: "",
    registrationNumber: "",
    notes: "",
    isActive: true,
    phoneCountryCode: "+91",
  });

  const [errors, setErrors] = useState({});

  const { data, isLoading } = useReferringDoctorsQuery();
  const doctorList = data?.data || [];

  const [createDoctor, { isLoading: isCreating }] = useCreateReferringDoctorMutation();
  const [updateDoctor, { isLoading: isUpdating }] = useUpdateReferringDoctorMutation();
  const [deleteDoctor, { isLoading: isDeleting }] = useDeleteReferringDoctorMutation();

  useEffect(() => {
    if (dialogMode === "edit" && editingDoctor) {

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
        splitPhone(editingDoctor.phone);

      setFormData({
        name: editingDoctor.name || "",
        specialty: editingDoctor.specialty || "",
        clinicHospitalName: editingDoctor.clinicHospitalName || "",
        // phone: editingDoctor.phone || "",
        phone: phoneData.number,
        phoneCountryCode: phoneData.code,
        email: editingDoctor.email || "",
        registrationNumber: editingDoctor.registrationNumber || "",
        notes: editingDoctor.notes || "",
        isActive: editingDoctor.isActive ?? true,
      });
    } else {
      setFormData({
        name: "",
        specialty: "",
        clinicHospitalName: "",
        phone: "",
        phoneCountryCode: "+91",
        email: "",
        registrationNumber: "",
        notes: "",
        isActive: true,
      });
    }
  }, [editingDoctor, dialogMode]);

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

    let newValue = value;

    if (name === "phone") {
      newValue = newValue.replace(/\D/g, ""); // remove non-numeric
      newValue = newValue.slice(0, 10);       // limit to 10 digits
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : newValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSaveDoctor = async () => {
    if (!validate()) return;

    try {
      const user = getUserData();
      if (!user) return;

      const fullPhone =
        formData.phone
          ? `${formData.phoneCountryCode}${formData.phone}`
          : "";

      const basePayload = {
        tenantId: user.tenantId,
        entityId: user.entityId,
        name: formData.name,
        specialty: formData.specialty,
        clinicHospitalName: formData.clinicHospitalName,
        // phone: formData.phone,
        phone: fullPhone,
        email: formData.email,
        registrationNumber: formData.registrationNumber,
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
        await createDoctor(payload).unwrap();
      } else {
        const payload = {
          id: editingDoctor.id,
          ...basePayload,
          modifyOn: new Date().toISOString(),
          modifyBy: user.userId,
          createdBy: editingDoctor.createdBy || null,
          createdOn: editingDoctor.createdOn || null
        };
        console.log("create doctor payload:", payload)
        await updateDoctor(payload).unwrap();
      }

      setEditingDoctor(null);
      resetForm();         
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      specialty: "",
      clinicHospitalName: "",
      phone: "",
      phoneCountryCode: "+91",
      email: "",
      registrationNumber: "",
      notes: "",
      isActive: true,
    });
    setErrors({});
    setEditingDoctor(null);
  };

  const handleDeleteDoctor = async () => {
    if (!deletingDoctor?.id) return;
    try {
      await deleteDoctor({ id: deletingDoctor.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingDoctor(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const filteredData = doctorList.filter(
    (item) =>
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.specialty?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.clinicHospitalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  const validate = () => {
    const newErrors = {};

    // Required fields
    if (!formData.name.trim()) newErrors.name = t("settingsB.referringDoctors.validation.nameRequired");
    if (!formData.specialty.trim()) newErrors.specialty = t("settingsB.referringDoctors.validation.specialtyRequired");
    if (!formData.phone.trim()) newErrors.phone = t("settingsB.referringDoctors.validation.phoneRequired");

    // Phone validation (10 digits only, numbers only)
    const phoneRegex = /^[0-9]{10}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = t("settingsB.referringDoctors.validation.phoneDigits");
    }

    // Email validation
    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = t("settingsB.referringDoctors.validation.emailInvalid");
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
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
      header: t("settingsB.referringDoctors.colName"),
      accessor: "name",
      sortable: true,
      render: (row) => <div className="py-2">{row.name}</div>,
    },
    {
      header: t("settingsB.referringDoctors.colSpecialty"),
      accessor: "specialty",
      sortable: true,
      render: (row) => <div className="py-2">{row.specialty || "—"}</div>,
    },
    {
      header: t("settingsB.referringDoctors.colHospital"),
      accessor: "clinicHospitalName",
      sortable: true,
      render: (row) => <div className="py-2">{row.clinicHospitalName || "—"}</div>,
    },
    {
      header: t("settingsB.referringDoctors.colPhone"),
      accessor: "phone",
      render: (row) => <div className="py-2"><bdi>{row.phone || "—"}</bdi></div>,
    },
    {
      header: t("settingsB.referringDoctors.colEmail"),
      accessor: "email",
      sortable: true,
      render: (row) => <div className="py-2"><bdi>{row.email || "—"}</bdi></div>,
    },
    {
      header: t("settingsB.referringDoctors.colRegNumber"),
      accessor: "registrationNumber",
      sortable: true,
      render: (row) => <div className="py-2"><bdi>{row.registrationNumber || "—"}</bdi></div>,
    },
    {
      header: t("settingsB.referringDoctors.colActive"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-sm px-3 py-1 rounded-md font-medium ${row.isActive
              ? "buttonclasscss text-white"
              : "border border-red-400 text-red-500"
              }`}
          >
            {row.isActive ? t("settingsB.referringDoctors.active") : t("settingsB.referringDoctors.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsB.referringDoctors.colAction"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              setDialogMode("edit");
              setEditingDoctor(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-600"
            onClick={() => {
              setDeletingDoctor(row);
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
          <p className="text-2xl font-semibold text-gray-700">{t("settingsB.referringDoctors.pageTitle")}</p>
          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingDoctor(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsB.referringDoctors.addBtn")}</span>
              </Button>
            </DialogTrigger>
            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} className="rtl:-scale-x-100" />
              <span>{t("settingsB.referringDoctors.exit")}</span>
            </Button>
          </div>
        </div>

        <DialogContent className="max-w-5xl outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{dialogMode === "edit" ? t("settingsB.referringDoctors.editTitle") : t("settingsB.referringDoctors.addTitle")}</h2>
            </div>
          </DialogHeader>

          <div className="p-6 grid grid-cols-3 gap-6">
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.fullName")} <span className="text-red-500">*</span></label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={t("settingsB.referringDoctors.fullNamePlaceholder")}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.specialty")} <span className="text-red-500">*</span></label>
              <Input
                name="specialty"
                value={formData.specialty}
                onChange={handleChange}
                placeholder={t("settingsB.referringDoctors.specialtyPlaceholder")}
              />
              {errors.specialty && (
                <p className="text-red-500 text-xs mt-1">{errors.specialty}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.clinicHospital")}</label>
              <Input
                name="clinicHospitalName"
                value={formData.clinicHospitalName}
                onChange={handleChange}
                placeholder={t("settingsB.referringDoctors.clinicHospitalPlaceholder")}
              />
            </div>
            {/* <div>
              <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.phone")} <span className="text-red-500">*</span></label>
              <Input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder={t.phonePlaceholder}
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
              )}
            </div> */}
            <PhoneInput

              label={t("settingsB.referringDoctors.phone")}

              value={formData.phone}
              codeValue={formData.phoneCountryCode}

              onChange={(number) =>
                setFormData((prev) => ({
                  ...prev,
                  phone: number,
                }))
              }

              onCodeChange={(code) =>
                setFormData((prev) => ({
                  ...prev,
                  phoneCountryCode: code,
                }))
              }

              required

              error={
                errors.phone
                  ? { message: errors.phone }
                  : null
              }

            />
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.email")}</label>
              <Input
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={t("settingsB.referringDoctors.emailPlaceholder")}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.regNumber")}</label>
              <Input
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                placeholder={t("settingsB.referringDoctors.regNumberPlaceholder")}
              />
            </div>
            <div className="col-span-2">
              <label className="text-sm text-gray-700">{t("common.notes")}</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder={t("settingsB.referringDoctors.notesPlaceholder")}
                className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
              />
            </div>
            {dialogMode === "edit" && (
              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm text-gray-700">{t("settingsB.referringDoctors.activeStatus")}</label>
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
                <Button variant="outline" onClick={() => {
                  setErrors({});
                  setFormData({
                    name: "",
                    specialty: "",
                    clinicHospitalName: "",
                    phone: "",
                    email: "",
                    registrationNumber: "",
                    notes: "",
                    isActive: true,
                  });
                  setEditingDoctor(null);
                }}>{t("common.cancel")}</Button>
              </DialogClose>
              {/* <DialogClose> */}
              <Button
                variant="danger"
                onClick={handleSaveDoctor}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating
                    ? t("settingsB.referringDoctors.updating")
                    : t("settingsB.referringDoctors.updateDoctor")
                  : isCreating
                    ? t("common.saving")
                    : t("settingsB.referringDoctors.saveDoctor")}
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
            {t("settingsB.referringDoctors.showing", { page: currentPage, total: totalPages })}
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
            <h2 className="text-2xl font-semibold text-gray-600">{t("settingsB.referringDoctors.deleteTitle")}</h2>
            <p className="text-gray-500 text-sm mt-2">{t("settingsB.referringDoctors.deleteConfirm")}</p>
            {deletingDoctor && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsB.referringDoctors.deleteDoctor")}: {deletingDoctor.name}
              </p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsB.referringDoctors.deleteWarning")}
          </div>

          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteDoctor}
            >
              {isDeleting ? t("settingsB.referringDoctors.deleting") : t("settingsB.referringDoctors.yesDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReferringDoctorsPage;