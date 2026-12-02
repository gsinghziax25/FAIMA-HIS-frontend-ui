"use client"
import React, { useEffect, useState } from 'react'
import { useT } from '@/lib/i18n/useT';
import { keySlug } from '@/lib/i18n/slug';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from '@/components/ui/Dialog';
import DataTable from '@/components/reuseableComponents/DataTable';
import Pagination from '@/components/reuseableComponents/Pagination';
import { Input } from '@/components/ui/input';
import CustomSwitch from '@/components/ui/CustomSwitch';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { RxExit } from 'react-icons/rx';
import { Button } from '@/components/ui/button';
import { GoPlus } from 'react-icons/go';
import { FiEdit, FiTrash2, FiChevronDown } from 'react-icons/fi';
import {
  useCreateWorkflowMutation,
  useDeleteWorkflowMutation,
  useUpdateWorkflowMutation,
  useWorkflowsQuery,
} from '@/features/api/leadApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const TRIGGER_TYPES = [
  "LeadCreated",
  "StatusChanged",
  "LeadAssigned",
  "LeadUpdated",
  "DateBased",
  "FollowUpDue",
];

const ACTION_TYPES = [
  "SendEmail",
  "SendSms",
  "AssignLead",
  "CreateActivity",
  "AddNote",
  "UpdateField",
  "SendNotification",
];

const ACTIVITY_TYPES = ["Call", "Meeting", "Task"];

// Default parameter shapes per action type
const defaultParams = {
  SendEmail: { subject: "", body: "" },
  SendSms: { message: "" },
  AssignLead: { userId: "" },
  CreateActivity: { subject: "", activityType: "Call", dueDaysFromNow: "1" },
  AddNote: { note: "" },
  UpdateField: { fieldName: "", value: "" },
  SendNotification: { title: "", message: "" },
};

// ─── ActionCard sub-component ────

const ActionCard = ({ action, index, onChange, onRemove }) => {
  const t = useT("crm");
  const handleTypeChange = (e) => {
    const newType = e.target.value;
    onChange(index, { actionType: newType, parameters: { ...defaultParams[newType] } });
  };

  const handleParamChange = (key, value) => {
    onChange(index, {
      ...action,
      parameters: { ...action.parameters, [key]: value },
    });
  };

  const renderParams = () => {
    const { actionType, parameters } = action;

    switch (actionType) {
      case "SendEmail":
        return (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">{t("settingsA.workflows.params.subject")}</label>
              <Input
                value={parameters.subject}
                onChange={(e) => handleParamChange("subject", e.target.value)}
                placeholder={t("settingsA.workflows.params.emailSubjectPlaceholder")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">
                {t("settingsA.workflows.params.body")}{" "}
                <span className="text-gray-400 font-normal">
                  {t("settingsA.workflows.params.use")}{" "}
                  <bdi><code className="bg-gray-100 px-1 rounded text-xs">{"{{LeadName}}"}</code></bdi>,{" "}
                  <bdi><code className="bg-gray-100 px-1 rounded text-xs">{"{{LeadEmail}}"}</code></bdi>
                </span>
              </label>
              <textarea
                value={parameters.body}
                onChange={(e) => handleParamChange("body", e.target.value)}
                rows={3}
                placeholder={t("settingsA.workflows.params.emailBodyPlaceholder", { token: "{{LeadName}}" })}
                className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
              />
            </div>
          </>
        );

      case "SendSms":
        return (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              {t("settingsA.workflows.params.message")}{" "}
              <span className="text-gray-400 font-normal">
                {t("settingsA.workflows.params.use")} <bdi><code className="bg-gray-100 px-1 rounded text-xs">{"{{LeadName}}"}</code></bdi>,{" "}
                <bdi><code className="bg-gray-100 px-1 rounded text-xs">{"{{LeadPhone}}"}</code></bdi>
              </span>
            </label>
            <textarea
              value={parameters.message}
              onChange={(e) => handleParamChange("message", e.target.value)}
              rows={2}
              placeholder={t("settingsA.workflows.params.smsPlaceholder", { token: "{{LeadName}}" })}
              className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
            />
          </div>
        );

      case "AssignLead":
        return (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">{t("settingsA.workflows.params.assignUserId")}</label>
            <Input
              value={parameters.userId}
              onChange={(e) => handleParamChange("userId", e.target.value)}
              placeholder={t("settingsA.workflows.params.userIdPlaceholder")}
            />
          </div>
        );

      case "CreateActivity":
        return (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">{t("settingsA.workflows.params.subject")}</label>
              <Input
                value={parameters.subject}
                onChange={(e) => handleParamChange("subject", e.target.value)}
                placeholder={t("settingsA.workflows.params.activitySubjectPlaceholder")}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">{t("settingsA.workflows.params.activityType")}</label>
                <select
                  value={parameters.activityType}
                  onChange={(e) => handleParamChange("activityType", e.target.value)}
                  className="w-full bg-gray-50 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                >
                  {ACTIVITY_TYPES.map((a) => (
                    <option key={a} value={a}>{t(`settingsA.workflows.activityTypes.${keySlug(a)}`, { defaultValue: a })}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">{t("settingsA.workflows.params.dueDays")}</label>
                <Input
                  type="number"
                  min="0"
                  value={parameters.dueDaysFromNow}
                  onChange={(e) => handleParamChange("dueDaysFromNow", e.target.value)}
                  placeholder="1"
                />
              </div>
            </div>
          </>
        );

      case "AddNote":
        return (
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">{t("settingsA.workflows.params.noteContent")}</label>
            <textarea
              value={parameters.note}
              onChange={(e) => handleParamChange("note", e.target.value)}
              rows={2}
              placeholder={t("settingsA.workflows.params.notePlaceholder")}
              className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
            />
          </div>
        );

      case "UpdateField":
        return (
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">{t("settingsA.workflows.params.fieldName")}</label>
              <Input
                value={parameters.fieldName}
                onChange={(e) => handleParamChange("fieldName", e.target.value)}
                placeholder={t("settingsA.workflows.params.fieldNamePlaceholder")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">{t("settingsA.workflows.params.value")}</label>
              <Input
                value={parameters.value}
                onChange={(e) => handleParamChange("value", e.target.value)}
                placeholder={t("settingsA.workflows.params.valuePlaceholder")}
              />
            </div>
          </div>
        );

      case "SendNotification":
        return (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">{t("settingsA.workflows.params.title")}</label>
              <Input
                value={parameters.title}
                onChange={(e) => handleParamChange("title", e.target.value)}
                placeholder={t("settingsA.workflows.params.notificationTitlePlaceholder")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">
                {t("settingsA.workflows.params.message")}{" "}
                <span className="text-gray-400 font-normal">
                  {t("settingsA.workflows.params.use")} <bdi><code className="bg-gray-100 px-1 rounded text-xs">{"{{LeadName}}"}</code></bdi>
                </span>
              </label>
              <Input
                value={parameters.message}
                onChange={(e) => handleParamChange("message", e.target.value)}
                placeholder={t("settingsA.workflows.params.notificationMessagePlaceholder", { token: "{{LeadName}}" })}
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 flex flex-col gap-3">
      {/* Card header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#152B40] text-white text-xs flex items-center justify-center font-semibold">
            {index + 1}
          </span>
          <select
            value={action.actionType}
            onChange={handleTypeChange}
            className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700"
          >
            {ACTION_TYPES.map((type) => (
              <option key={type} value={type}>{t(`settingsA.workflows.actionTypes.${keySlug(type)}`, { defaultValue: type })}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="text-red-400 hover:text-red-600 transition-colors"
        >
          <FiTrash2 size={16} />
        </button>
      </div>

      {/* Dynamic parameter fields */}
      <div className="flex flex-col gap-3 ps-8">
        {renderParams()}
      </div>
    </div>
  );
};

// ─── Main Page ────

const Page = () => {
  const t = useT("crm");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create");
  const [editingWorkflow, setEditingWorkflow] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingWorkflow, setDeletingWorkflow] = useState(null);

  const [formError, setFormError] = useState("");

  // formData.actions is now an ARRAY of action objects — not a raw string
  const [formData, setFormData] = useState({
    workflowName: "",
    triggerType: "",
    triggerCondition: "",
    actions: [],           // ← array of { actionType, parameters }
    description: "",
    isActive: true,
  });

  const [errors, setErrors] = useState({
    workflowName: "",
    triggerType: "",
    actions: "",
  });

  const { data, isLoading } = useWorkflowsQuery();
  const workflowList = data?.data || [];

  const [createWorkflow, { isLoading: isCreating }] = useCreateWorkflowMutation();
  const [updateWorkflow, { isLoading: isUpdating }] = useUpdateWorkflowMutation();
  const [deleteWorkflow, { isLoading: isDeleting }] = useDeleteWorkflowMutation();

  // Populate form when editing
  useEffect(() => {
    if (dialogMode === "edit" && editingWorkflow) {
      let parsedActions = [];
      try {
        // actions is stored as a JSON string in the DB — parse it back to array
        parsedActions = editingWorkflow.actions
          ? JSON.parse(editingWorkflow.actions)
          : [];
      } catch {
        parsedActions = [];
      }
      setFormData({
        workflowName: editingWorkflow.workflowName || "",
        triggerType: editingWorkflow.triggerType || "",
        triggerCondition: editingWorkflow.triggerCondition || "",
        actions: Array.isArray(parsedActions) ? parsedActions : [],
        description: editingWorkflow.description || "",
        isActive: editingWorkflow.isActive ?? true,
      });
    } else {
      setFormData({
        workflowName: "",
        triggerType: "",
        triggerCondition: "",
        actions: [],
        description: "",
        isActive: true,
      });
    }
    setFormError("");
  }, [editingWorkflow, dialogMode, isDialogOpen]);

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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Action builder helpers
  const handleAddAction = () => {
    setFormData((prev) => ({
      ...prev,
      actions: [
        ...prev.actions,
        { actionType: "SendEmail", parameters: { ...defaultParams.SendEmail } },
      ],
    }));

    setErrors((prev) => ({
      ...prev,
      actions: "",
    }));
  };

  const handleActionChange = (index, updated) => {
    setFormData((prev) => {
      const newActions = [...prev.actions];
      newActions[index] = updated;
      return { ...prev, actions: newActions };
    });
  };

  const handleRemoveAction = (index) => {
    setFormData((prev) => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== index),
    }));

    setErrors((prev) => ({
      ...prev,
      actions: "",
    }));
  };

  // Validation
  // const validate = () => {
  //   if (!formData.workflowName.trim() || !formData.triggerType) {
  //     setFormError(t.required);
  //     return false;
  //   }
  //   if (formData.actions.length === 0) {
  //     setFormError(t.actionsRequired);
  //     return false;
  //   }
  //   setFormError("");
  //   return true;
  // };

  const validate = () => {
    let newErrors = {
      workflowName: "",
      triggerType: "",
      actions: "",
    };

    let isValid = true;

    if (!formData.workflowName.trim()) {
      newErrors.workflowName = t("settingsA.workflows.errors.workflowName");
      isValid = false;
    }

    if (!formData.triggerType) {
      newErrors.triggerType = t("settingsA.workflows.errors.triggerType");
      isValid = false;
    }

    if (formData.actions.length === 0) {
      newErrors.actions = t("settingsA.workflows.errors.actions");
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSaveWorkflow = async () => {
    if (!validate()) return;

    try {
      const user = getUserData();
      if (!user) return;

      const basePayload = {
        tenantId: user.tenantId,
        entityId: user.entityId,
        workflowName: formData.workflowName,
        description: formData.description,
        triggerType: formData.triggerType,
        triggerCondition: formData.triggerCondition,
        // Serialize the actions array to JSON string for the backend
        actions: JSON.stringify(formData.actions),
        executionCount: dialogMode === "edit" ? (editingWorkflow?.executionCount ?? 0) : 0,
        lastExecutedOn: new Date().toISOString(),
        isActive: formData.isActive,
        isDelete: false,
      };

      if (dialogMode === "create") {
        await createWorkflow({
          ...basePayload,
          createdOn: new Date().toISOString(),
          createdBy: user.userId,
        }).unwrap();
      } else {
        await updateWorkflow({
          id: editingWorkflow.id,
          ...basePayload,
          createdOn: editingWorkflow.createdOn || null,
          createdBy: editingWorkflow.createdBy || null,
          modifyOn: new Date().toISOString(),
          modifyBy: user.userId,
        }).unwrap();
      }

      setIsDialogOpen(false);
      setEditingWorkflow(null);
    } catch (error) {
      console.error("Save failed:", error);
    }
  };

  const handleDeleteWorkflow = async () => {
    if (!deletingWorkflow?.id) return;
    try {
      await deleteWorkflow({ id: deletingWorkflow.id }).unwrap();
      setDeleteDialogOpen(false);
      setDeletingWorkflow(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const filteredData = workflowList.filter(
    (item) =>
      item.workflowName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.triggerType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.triggerCondition?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredData.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  // Helper: count actions from stored JSON string
  const getActionCount = (actionsStr) => {
    try {
      const arr = JSON.parse(actionsStr);
      return Array.isArray(arr) ? arr.length : 0;
    } catch {
      return 0;
    }
  };

  const resetForm = () => {
    setFormData({
      workflowName: "",
      triggerType: "",
      triggerCondition: "",
      actions: [],
      description: "",
      isActive: true,
    });

    setErrors({
      workflowName: "",
      triggerType: "",
      actions: "",
    });

    setEditingWorkflow(null);
    setDialogMode("create");
  };

  const columns = [
    {
      header: t("settingsA.workflows.columns.workflowName"),
      accessor: "workflowName",
      sortable: true,
      render: (row) => <div className="py-2 font-medium text-gray-800">{row.workflowName}</div>,
    },
    {
      header: t("settingsA.workflows.columns.triggerType"),
      accessor: "triggerType",
      render: (row) => (
        <div className="py-2">
          <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2 py-1 rounded-md">
            {t(`settingsA.workflows.triggerTypes.${keySlug(row.triggerType)}`, { defaultValue: row.triggerType })}
          </span>
        </div>
      ),
    },
    {
      header: t("settingsA.workflows.columns.condition"),
      accessor: "triggerCondition",
      render: (row) => (
        <div className="py-2 text-sm text-gray-500 italic">
          {row.triggerCondition || "—"}
        </div>
      ),
    },
    {
      // Show count of actions, not the raw JSON string
      header: t("settingsA.workflows.columns.actionsCount"),
      accessor: "actions",
      render: (row) => {
        const count = getActionCount(row.actions);
        return (
          <div className="py-2">
            <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-md">
              {t("settingsA.workflows.actionCount", { count })}
            </span>
          </div>
        );
      },
    },
    {
      header: t("settingsA.workflows.columns.executions"),
      accessor: "executionCount",
      sortable: true,
      render: (row) => <div className="py-2 text-sm text-gray-600">{row.executionCount ?? 0}</div>,
    },
    {
      header: t("settingsA.workflows.columns.status"),
      accessor: "isActive",
      render: (row) => (
        <div className="py-1">
          <span
            className={`text-xs px-3 py-1 rounded-md font-medium ${row.isActive
              ? "buttonclasscss text-white"
              : "border border-red-400 text-red-500"
              }`}
          >
            {row.isActive ? t("settingsA.workflows.status.active") : t("settingsA.workflows.status.inactive")}
          </span>
        </div>
      ),
    },
    {
      header: t("common.actions"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-600 hover:text-blue-600 transition-colors"
            onClick={() => {
              setDialogMode("edit");
              setEditingWorkflow(row);
              setIsDialogOpen(true);
            }}
          />
          <RiDeleteBin6Line
            className="w-5 h-5 cursor-pointer text-red-400 hover:text-red-600 transition-colors"
            onClick={() => {
              setDeletingWorkflow(row);
              setDeleteDialogOpen(true);
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 w-full">
      {/* ── Create / Edit Dialog ── */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>

        {/* Page Header */}
        <div className="flex justify-between mb-6">
          <p className="text-2xl font-semibold text-gray-700">{t("settingsA.workflows.title")}</p>
          <div className="flex gap-3">
            <DialogTrigger asChild>
              <Button
                variant="danger"
                onClick={() => {
                  setDialogMode("create");
                  setEditingWorkflow(null);
                }}
              >
                <GoPlus size={16} />
                <span>{t("settingsA.workflows.addBtn")}</span>
              </Button>
            </DialogTrigger>
            <Button variant="outline" className="border-gray-300">
              <RxExit size={16} className="rtl:rotate-180" />
              <span>{t("settingsA.workflows.exit")}</span>
            </Button>
          </div>
        </div>

        {/* Dialog */}
        <DialogContent className="max-w-4xl p-0 overflow-hidden outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] flex items-center px-6 py-4 text-white text-xl">
              <h2>{dialogMode === "edit" ? t("settingsA.workflows.editTitle") : t("settingsA.workflows.addTitle")}</h2>
            </div>
          </DialogHeader>

          {/* Scrollable body */}
          <div className="p-6 overflow-y-auto max-h-[70vh] flex flex-col gap-6">

            {/* ── Row 1: Name + Trigger Type + Trigger Condition ── */}
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-700">
                  {t("settingsA.workflows.workflowName")} <span className="text-red-500">*</span>
                </label>
                <Input
                  name="workflowName"
                  value={formData.workflowName}
                  // onChange={handleChange}
                  onChange={(e) => {
                    handleChange(e);

                    if (e.target.value.trim()) {
                      setErrors((prev) => ({ ...prev, workflowName: "" }));
                    }
                  }}
                  placeholder={t("settingsA.workflows.workflowNamePlaceholder")}
                />
                {errors.workflowName && (
                  <p className="text-red-500 text-xs mt-1">{errors.workflowName}</p>
                )}
              </div>

              {/* Trigger Type — dropdown, not free text */}
              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-700">
                  {t("settingsA.workflows.triggerType")} <span className="text-red-500">*</span>
                </label>
                <select
                  name="triggerType"
                  value={formData.triggerType}
                  onChange={(e) => {
                    handleChange(e);

                    if (e.target.value) {
                      setErrors((prev) => ({ ...prev, triggerType: "" }));
                    }
                  }}
                  className="w-full bg-gray-50 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700"
                >
                  <option value="">{t("settingsA.workflows.triggerTypePlaceholder")}</option>
                  {TRIGGER_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t(`settingsA.workflows.triggerTypes.${keySlug(type)}`, { defaultValue: type })}
                    </option>
                  ))}
                </select>
                {errors.triggerType && (
                  <p className="text-red-500 text-xs mt-1">{errors.triggerType}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-700">{t("settingsA.workflows.triggerCondition")}</label>
                <Input
                  name="triggerCondition"
                  value={formData.triggerCondition}
                  onChange={handleChange}
                  placeholder={t("settingsA.workflows.triggerConditionPlaceholder")}
                />

              </div>
            </div>

            {/* ── Row 2: Active + Description ── */}
            <div className="grid grid-cols-3 gap-4">
              {dialogMode === "edit" && (
                <div className="flex flex-col justify-end gap-2">
                  <label className="text-sm text-gray-700">{t("settingsA.workflows.activeStatus")}</label>
                  <CustomSwitch
                    checked={formData.isActive}
                    color="#43A047"
                    onChange={(value) =>
                      setFormData((prev) => ({ ...prev, isActive: value }))
                    }
                  />
                </div>
              )}

              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-sm text-gray-700">{t("settingsA.workflows.description")}</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder={t("settingsA.workflows.descriptionPlaceholder")}
                  className="w-full bg-gray-50 rounded-lg border border-gray-200 p-2 text-sm"
                />
              </div>
            </div>

            {/* ── Actions Builder ── */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  {t("settingsA.workflows.actions")} <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddAction}
                  className="flex items-center gap-1.5 text-sm text-white bg-[#152B40] hover:bg-[#1e3d57] px-3 py-1.5 rounded-lg transition-colors"
                >
                  <GoPlus size={14} />
                  {t("settingsA.workflows.addAction")}
                </button>
              </div>

              {formData.actions.length === 0 ? (
                <div className="border border-dashed border-gray-300 rounded-xl p-8 text-center text-sm text-gray-400">
                  {t("settingsA.workflows.noActions")}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {formData.actions.map((action, i) => (
                    <ActionCard
                      key={i}
                      index={i}
                      action={action}
                      onChange={handleActionChange}
                      onRemove={handleRemoveAction}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Validation error */}
            {errors.actions && (
              <p className="text-red-500 text-xs mt-1">{errors.actions}</p>
            )}
          </div>

          {/* Footer */}
          <DialogFooter className="border-t py-5">
            <div className="flex justify-center gap-4 w-full">
              <DialogClose asChild>
                <Button variant="outline" onClick={resetForm}>{t("common.cancel")}</Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={handleSaveWorkflow}
                disabled={isCreating || isUpdating}
              >
                {dialogMode === "edit"
                  ? isUpdating ? t("settingsA.workflows.updating") : t("settingsA.workflows.updateWorkflow")
                  : isCreating ? t("common.saving") : t("settingsA.workflows.saveWorkflow")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>

        {/* ── Table ── */}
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
            {t("settingsA.workflows.pagesInfo", { page: currentPage, total: totalPages })}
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

      {/* ── Delete Dialog ── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center text-center px-8 py-6">
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700">{t("settingsA.workflows.deleteTitle")}</h2>
            <p className="text-gray-500 text-sm mt-2">{t("settingsA.workflows.deleteConfirm")}</p>
            {deletingWorkflow && (
              <p className="mt-2 font-medium text-gray-800">
                {t("settingsA.workflows.deleteWorkflowName", { name: deletingWorkflow.workflowName })}
              </p>
            )}
          </div>
          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            {t("settingsA.workflows.deleteWarning")}
          </div>
          <div className="flex justify-center gap-4 px-6 py-5">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button variant="danger" disabled={isDeleting} onClick={handleDeleteWorkflow}>
              {isDeleting ? t("settingsA.workflows.deleting") : t("settingsA.workflows.yesDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;