"use client"
import React, { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/Dialog";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GoPlus } from "react-icons/go";
import { RxExit } from "react-icons/rx";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import CustomSwitch from "@/components/ui/CustomSwitch";
import {
  useCreateLeadScoringRuleMutation,
  useDeleteLeadScoringRuleMutation,
  useLeadScoringRulesQuery,
  useUpdateLeadScoringRuleMutation,
} from "@/features/api/leadApi";

const Page = () => {
  const t = useT("crm");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [selectedRows, setSelectedRows] = useState([]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingRule, setEditingRule] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingRule, setDeletingRule] = useState(null);

  const [errors, setErrors] = useState({
    ruleName: "",
    ruleType: "",
    scorePoints: "",
  });

  const [formData, setFormData] = useState({
    ruleName: "",
    ruleType: "",
    criteria: "",
    scorePoints: 0,
    description: "",
    isActive: true,
  });

  const { data, isLoading } = useLeadScoringRulesQuery();
  const scoringData = data?.data || [];

  const [createScoring, { isLoading: isCreating }] = useCreateLeadScoringRuleMutation();
  const [updateScoring, { isLoading: isUpdating }] = useUpdateLeadScoringRuleMutation();
  const [deleteScoring, { isLoading: isDeleting }] = useDeleteLeadScoringRuleMutation();

  useEffect(() => {
    if (dialogMode === "edit" && editingRule) {
      setFormData({
        ruleName: editingRule.ruleName || "",
        ruleType: editingRule.ruleType || "",
        criteria: editingRule.criteria || "",
        scorePoints: editingRule.scorePoints || 0,
        description: editingRule.description || "",
        isActive: editingRule.isActive ?? true,
      });
    } else {
      setFormData({
        ruleName: "",
        ruleType: "",
        criteria: "",
        scorePoints: 0,
        description: "",
        isActive: true,
      });
    }
  }, [editingRule, dialogMode]);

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
  };

  const handleSaveRule = async () => {
    if (!validate()) return;

    try {
      const user = getUserData();
      if (!user) return;

      const basePayload = {
        tenantId: user.tenantId,
        entityId: user.entityId,
        ruleName: formData.ruleName,
        ruleType: formData.ruleType,
        criteria: formData.criteria,
        scorePoints: Number(formData.scorePoints),
        description: formData.description,
        isActive: formData.isActive,
        isDelete: false,
      };

      if (dialogMode === "create") {
        const payload = {
          ...basePayload,
          createdOn: new Date().toISOString(),
          createdBy: user.userId,
        };
        await createScoring(payload).unwrap();
      } else {
        const payload = {
          id: editingRule.id,
          ...basePayload,
          modifyOn: new Date().toISOString(),
          modifyBy: user.userId,
        };
        await updateScoring(payload).unwrap();
      }

      setIsDialogOpen(false);
      setEditingRule(null);
      setErrors({ ruleName: "", ruleType: "", scorePoints: "" });
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const handleDeleteRule = async () => {
    if (!deletingRule?.id) return;
    try {
      await deleteScoring({ id: deletingRule.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingRule(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const filteredData = scoringData.filter(
    (item) =>
      item.ruleName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.criteria?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.ruleType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const allSelected =
    paginatedData.length > 0 &&
    paginatedData.every((row) => selectedRows.includes(row.id));

  const validate = () => {
    let newErrors = {
      ruleName: "",
      ruleType: "",
      scorePoints: "",
    };

    let isValid = true;

    if (!formData.ruleName.trim()) {
      newErrors.ruleName = t("settingsC.leadScoring.errors.ruleName");
      isValid = false;
    }

    if (!formData.ruleType.trim()) {
      newErrors.ruleType = t("settingsC.leadScoring.errors.ruleType");
      isValid = false;
    }

    if (formData.scorePoints === "" || formData.scorePoints === null) {
      newErrors.scorePoints = t("settingsC.leadScoring.errors.scorePoints");
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const resetForm = () => {
    setFormData({
      ruleName: "",
      ruleType: "",
      criteria: "",
      scorePoints: 0,
      description: "",
      isActive: true,
    });

    setErrors({
      ruleName: "",
      ruleType: "",
      scorePoints: "",
    });

    setEditingRule(null);
    setDialogMode("create");
  };

  const columns = [
    // {
    //   header: (
    //     <input
    //       type="checkbox"
    //       className="accent-red-500 w-4 h-4"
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
    //       className="accent-red-500 w-4 h-4"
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
      header: t("settingsC.leadScoring.colRuleName"),
      accessor: "ruleName",
      sortable: true,
      render: (row) => <div className="py-2">{row.ruleName}</div>,
    },
    {
      header: t("settingsC.leadScoring.colCondition"),
      accessor: "criteria",
      render: (row) => <div className="py-2 text-gray-600">{row.criteria}</div>,
    },
    {
      header: t("settingsC.leadScoring.colRuleType"),
      accessor: "ruleType",
      render: (row) => <div className="py-2 text-gray-600">{row.ruleType}</div>,
    },
    {
      header: t("settingsC.leadScoring.colScore"),
      accessor: "scorePoints",
      sortable: true,
      render: (row) => <div className="py-2">{row.scorePoints}</div>,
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
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600"
            onClick={() => {
              setDialogMode("edit");
              setEditingRule(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-600"
            onClick={() => {
              setDeletingRule(row);
              setDeleteDialogOpen(true);
            }}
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
          <p className="text-2xl font-semibold text-gray-700">{t("settingsC.leadScoring.pageTitle")}</p>

          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingRule(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsC.leadScoring.addBtn")}</span>
              </Button>
            </DialogTrigger>

            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} className="rtl:-scale-x-100" />
              <span>{t("settingsC.shared.exit")}</span>
            </Button>
          </div>
        </div>

        {/* Create/Edit Dialog */}
        <DialogContent className="max-w-5xl p-0 outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] text-white p-5 text-xl">
              <h2>{dialogMode === "edit" ? t("settingsC.leadScoring.editTitle") : t("settingsC.leadScoring.addTitle")}</h2>
            </div>
          </DialogHeader>

          <div className="p-6 grid grid-cols-3 gap-x-6 gap-y-8 items-baseline">
            <div>
              <label className="text-sm text-gray-700">{t("settingsC.leadScoring.ruleName")} <span className="text-red-500">*</span></label>
              <Input
                name="ruleName"
                value={formData.ruleName}
                onChange={(e) => {
                  handleChange(e);
                  if (e.target.value.trim()) {
                    setErrors((p) => ({ ...p, ruleName: "" }));
                  }
                }}
                placeholder={t("settingsC.leadScoring.ruleNamePlaceholder")}
              />
              {errors.ruleName && (
                <p className="text-red-500 text-xs mt-1">{errors.ruleName}</p>
              )}
            </div>

            <div className="col-span-2">
              <label className="text-sm text-gray-700">{t("settingsC.leadScoring.criteria")}</label>
              <Input
                name="criteria"
                value={formData.criteria}
                onChange={handleChange}
                placeholder={t("settingsC.leadScoring.criteriaPlaceholder")}
              />
            </div>

            <div>
              <label className="text-sm text-gray-700">{t("settingsC.leadScoring.ruleType")} <span className="text-red-500">*</span></label>
              <Input
                name="ruleType"
                value={formData.ruleType}
                onChange={(e) => {
                  handleChange(e);
                  if (e.target.value.trim()) {
                    setErrors((p) => ({ ...p, ruleType: "" }));
                  }
                }}
                placeholder={t("settingsC.leadScoring.ruleTypePlaceholder")}
              />
              {errors.ruleType && (
                <p className="text-red-500 text-xs mt-1">{errors.ruleType}</p>
              )}
            </div>

            <div>
              <label className="text-sm text-gray-700">{t("settingsC.leadScoring.scorePoints")} <span className="text-red-500">*</span></label>
              <Input
                name="scorePoints"
                value={formData.scorePoints}
                onChange={(e) => {
                  handleChange(e);
                  if (e.target.value !== "") {
                    setErrors((p) => ({ ...p, scorePoints: "" }));
                  }
                }}
                type="number"
                placeholder={t("settingsC.leadScoring.scorePointsPlaceholder")}
              />
              {errors.scorePoints && (
                <p className="text-red-500 text-xs mt-1">{errors.scorePoints}</p>
              )}
            </div>

            {dialogMode === "edit" && (
              <div className="flex flex-col justify-end">
                <label className="text-sm text-gray-700 mb-2">{t("settingsC.leadScoring.activeStatus")}</label>
                <CustomSwitch
                  checked={formData.isActive}
                  color="#43A047"
                  onChange={(value) =>
                    setFormData((prev) => ({ ...prev, isActive: value }))
                  }
                />
              </div>
            )}

            <div className="col-span-3">
              <label className="text-sm text-gray-700">{t("settingsC.leadScoring.description")}</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder={t("settingsC.leadScoring.descriptionPlaceholder")}
                className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
              />
            </div>
          </div>

          <DialogFooter className="border-t p-5">
            <div className="w-full flex justify-center gap-3">
              <DialogClose asChild>
                <Button variant="outline" onClick={resetForm}>{t("common.cancel")}</Button>
              </DialogClose>

              {/* <DialogClose asChild> */}
              <Button
                variant="danger"
                onClick={handleSaveRule}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating
                    ? t("settingsC.leadScoring.updating")
                    : t("settingsC.leadScoring.updateRule")
                  : isCreating
                    ? t("common.saving")
                    : t("settingsC.leadScoring.saveRule")}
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center text-center px-8 py-6">
            {/* Icon */}
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-600">{t("settingsC.leadScoring.deleteTitle")}</h2>

            {/* Description */}
            <p className="text-gray-500 text-sm mt-2">{t("settingsC.leadScoring.deleteConfirm")}</p>

            {deletingRule && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsC.leadScoring.deleteRule")}: {deletingRule.ruleName}
              </p>
            )}
          </div>

          {/* Warning Bar */}
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsC.shared.deleteWarning")}
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>

            <Button
              variant="danger"
              disabled={isDeleting}
              onClick={handleDeleteRule}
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