"use client";

import React from "react";
import { useActivitiesByRelatedQuery, useCompleteActivityMutation, useCreateActivityMutation, useDeleteActivityMutation } from "@/features/api/activityApi";
import {
  FiPhone,
  FiMail,
  FiCheckCircle,
  FiCalendar,
} from "react-icons/fi";
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTrigger } from "@/components/ui/Dialog";
import { MdDelete, MdOutlinePendingActions } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";
import { FaCheck } from "react-icons/fa6";
import { useState } from "react";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useUsersQuery } from "@/features/api/usersApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

// helper: format date
const formatDate = (date, lang) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString(dateLocale(lang), {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// helper: icon based on activity type
const getActivityIcon = (type) => {
  switch (type) {
    case "Call":
      return <FiPhone className="text-red-500 text-xl" />;
    case "Email":
      return <FiMail className="text-blue-500 text-xl" />;
    default:
      return <FiCalendar className="text-gray-500 text-xl" />;
  }
};

// helper: status badge
const getStatusUI = (status, t) => {
  if (status === "Completed") {
    return <FiCheckCircle className="text-green-500 text-2xl" />;
  }

  return (
    <span className="bg-yellow-100 text-yellow-600 px-3 py-1 rounded-md text-sm font-medium">
      {t(`leadsC.activities.status.${keySlug(status)}`, { defaultValue: status })}
    </span>
  );
};

const Activities = ({ id, relatedToType = "Lead" }) => {
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const { user } = useAuth();
  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const userId = user?.userData?.user?.id;
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState(null);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [outcome, setOutcome] = useState("");
  const [open, setOpen] = useState(false);

  const { data, error, isLoading } = useActivitiesByRelatedQuery({
    relatedToId: id,
    relatedToType
  });

  const { data: userData } = useUsersQuery();
  const userList = userData?.data || [];

  const activities = data?.data || [];

  const userOptions = userList.map((u) => ({
    label: `${u.firstname || ""} ${u.lastName || ""}`.trim(),
    value: u.id,
  }));

  const [createActivity, { isLoading: isCreating }] = useCreateActivityMutation();
  const [completeActivity, { isLoading: isCompleting }] = useCompleteActivityMutation();
  const [deleteActivity, { isLoading: isDeleting }] = useDeleteActivityMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      activityType: "",
      subject: "",
      description: "",
      dueDate: "",
      startDate: "",
      durationMinutes: "",
      priority: "",
      status: "",
      isReminderSet: false,
      reminderDateTime: "",
      isActive: true,
      assignedToId: "",
    }
  });

  useEffect(() => {
    reset({
      activityType: "",
      priority: "",
      status: "",
      isReminderSet: false,
      isActive: true
    });
  }, []);

  const typeLabel = (v) => t(`leadsC.activities.type.${keySlug(v)}`, { defaultValue: v });
  const priorityLabel = (v) => t(`leadsC.activities.priority.${keySlug(v)}`, { defaultValue: v });
  const statusLabel = (v) => t(`leadsC.activities.status.${keySlug(v)}`, { defaultValue: v });

  const activityTypeOptions = [
    { label: typeLabel("Call"), value: "Call" },
    { label: typeLabel("Email"), value: "Email" },
    { label: typeLabel("Meeting"), value: "Meeting" },
    { label: typeLabel("Task"), value: "Task" },
    { label: typeLabel("Note"), value: "Note" },
    { label: typeLabel("Appointment"), value: "Appointment" },
  ];

  const priorityOptions = [
    { label: priorityLabel("Low"), value: "Low" },
    { label: priorityLabel("Medium"), value: "Medium" },
    { label: priorityLabel("High"), value: "High" },
  ];

  const statusOptions = [
    { label: statusLabel("Pending"), value: "Pending" },
    { label: statusLabel("In Progress"), value: "In Progress" },
    { label: statusLabel("Completed"), value: "Completed" },
    { label: statusLabel("Cancelled"), value: "Cancelled" },
  ];

  const onSubmit = async (formData) => {
    const now = new Date().toISOString();
    const payload = {
      tenantId,
      entityId,
      activityType: formData.activityType,
      subject: formData.subject,
      description: formData.description,
      relatedToType,
      relatedToId: id,
      relatedToName: "",
      assignedToId: formData.assignedToId || userId,
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
      completedOn: formData.completedOn ? new Date(formData.completedOn).toISOString() : null,
      durationMinutes: parseInt(formData.durationMinutes) || 0,
      priority: formData.priority,
      status: formData.status,
      outcome: formData.outcome,
      isReminderSet: formData.isReminderSet,
      reminderDateTime: formData.reminderDateTime ? new Date(formData.reminderDateTime).toISOString() : null,
      isActive: true,
      isDelete: false,
      createdOn: now,
      createdBy: userId
    };

    await createActivity(payload);
    reset();
    setOpen(false);
  };

  function handleDelete() {
    if (!deletingActivity) return;
    deleteActivity({ id: deletingActivity?.id });
    setDeleteDialogOpen(false);
  }

  const handleCompleteSubmit = async () => {
    if (!selectedActivity) return;

    await completeActivity({
      id: selectedActivity.id,
      outcome,
      modifiedBy: userId
    });

    setCompleteDialogOpen(false);
    setSelectedActivity(null);
    setOutcome("");
  };

  const isReminderSet = watch("isReminderSet");
  const startDate = watch("startDate");
  const dueDate = watch("dueDate");

  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const minDateTime = getCurrentDateTime();

  if (isLoading) return <div>{t("leadsC.activities.loading")}</div>;
  if (error) return <div>{t("leadsC.activities.loadFailed")}</div>;

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <div className="flex justify-between mb-4">
          <h2 className="text-xl md:text-2xl font-semibold">{t("leadsC.activities.title")}</h2>
          <DialogTrigger asChild>
            <Button variant="danger" onClick={() => setOpen(true)}>{t("leadsC.activities.addActivity")}</Button>
          </DialogTrigger>
        </div>

        <div className="space-y-3">
          {activities.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-center text-gray-500 border-dashed border border-gray-200 rounded-lg">
              <div className="mb-4">
                <MdOutlinePendingActions className="w-12 h-12" />
              </div>
              <h3 className="text-sm font-medium text-gray-700">{t("leadsC.activities.emptyTitle")}</h3>
              <p className="text-xs text-gray-500 mt-1">
                {t("leadsC.activities.emptyHint")}
              </p>
            </div>
          )}

          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between bg-gray-100 rounded-lg p-4 gap-3"
            >
              {/* LEFT */}
              <div className="flex items-center gap-3 text-gray-700 flex-wrap">
                {getActivityIcon(activity.activityType)}
                <span className="font-medium">{typeLabel(activity.activityType)}</span>
                <span className="hidden sm:inline text-gray-400">•</span>
                <span>{activity.subject}</span>
                <span className="hidden sm:inline text-gray-400">•</span>
                <span className="text-gray-500"><bdi>{formatDate(activity.dueDate, lang)}</bdi></span>
                <div className="self-start sm:self-auto">
                  {getStatusUI(activity.status, t)}
                </div>
              </div>

              {/* RIGHT */}
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => { setDeletingActivity(activity); setDeleteDialogOpen(true); }}
                  variant="outline"
                  size="sm"
                  className="self-start sm:self-auto"
                >
                  <MdDelete />
                </Button>

                {activity.status !== "Completed" && (
                  <Button
                    onClick={() => {
                      setSelectedActivity(activity);
                      setOutcome(activity?.outcome || "");
                      setCompleteDialogOpen(true);
                    }}
                    variant="outline"
                    size="sm"
                    className="self-start sm:self-auto"
                  >
                    <FaCheck />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* ── Create Activity Dialog ── */}
        <DialogContent className="max-w-5xl outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>{t("leadsC.activities.createActivity")}</h2>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">

            {/* ── Section 1: Activity Info ── */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {t("leadsC.activities.sections.info")}
              </p>

              <div className="grid grid-cols-4 gap-4">

                {/* Activity Type */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.type")} <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register("activityType", { required: t("leadsC.activities.validation.typeRequired") })}
                    className="w-full border border-gray-400 rounded-lg px-3 py-2 bg-white text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#152B40]"
                  >
                    <option value="">{t("leadsC.activities.placeholders.selectType")}</option>
                    {activityTypeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {errors.activityType && (
                    <p className="text-red-500 text-sm">{errors.activityType.message}</p>
                  )}
                </div>

                {/* Subject */}
                <div className="col-span-3 flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.subject")} <span className="text-red-500">*</span>
                  </label>
                  <Input
                    {...register("subject", { required: t("leadsC.activities.validation.subjectRequired") })}
                    placeholder={t("leadsC.activities.placeholders.subject")}
                  />
                  {errors.subject && (
                    <p className="text-red-500 text-sm">{errors.subject.message}</p>
                  )}
                </div>

                {/* Priority */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.priority")} <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register("priority", { required: t("leadsC.activities.validation.priorityRequired") })}
                    className="w-full border border-gray-400 rounded-lg px-3 py-2 bg-white text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#152B40]"
                  >
                    <option value="">{t("leadsC.activities.placeholders.selectPriority")}</option>
                    {priorityOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {errors.priority && (
                    <p className="text-red-500 text-sm">{errors.priority.message}</p>
                  )}
                </div>

                {/* Status */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.status")} <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register("status", { required: t("leadsC.activities.validation.statusRequired") })}
                    className="w-full border border-gray-400 rounded-lg px-3 py-2 bg-white text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#152B40]"
                  >
                    <option value="">{t("leadsC.activities.placeholders.selectStatus")}</option>
                    {statusOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {errors.status && (
                    <p className="text-red-500 text-sm">{errors.status.message}</p>
                  )}
                </div>

                {/* Duration */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.duration")}
                    <span className="text-gray-400 font-normal text-xs ms-1">({t("leadsC.activities.fields.durationUnit")})</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    onKeyDown={(e) => {
                      if (["-", "+", "e", "E", "."].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    {...register("durationMinutes", {
                      pattern: {
                        value: /^[0-9]+$/,
                        message: t("leadsC.activities.validation.durationInvalid"),
                      },
                    })}
                    placeholder={t("leadsC.activities.placeholders.duration")}
                  />
                </div>

                {/* Assign To */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.assignTo")} <span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register("assignedToId", { required: t("leadsC.activities.validation.assigneeRequired") })}
                    className="w-full border border-gray-400 rounded-lg px-3 py-2 bg-white text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#152B40]"
                  >
                    <option value="">{t("leadsC.activities.placeholders.selectAssignee")}</option>
                    {userOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {errors.assignedToId && (
                    <p className="text-red-500 text-sm">{errors.assignedToId.message}</p>
                  )}
                </div>

              </div>
            </div>

            {/* ── Divider ── */}
            <div className="border-t border-gray-100" />

            {/* ── Section 2: Dates ── */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {t("leadsC.activities.sections.dates")}
              </p>

              <div className="grid grid-cols-4 gap-4">

                {/* Start Date */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    {t("leadsC.activities.fields.startDate")} <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="datetime-local"
                    min={minDateTime}
                    {...register("startDate", {
                      required: t("leadsC.activities.validation.startRequired"),
                      validate: (value) => {
                        const selected = new Date(value);
                        const now = new Date();
                        if (selected < now) return t("leadsC.activities.validation.startFuture");
                        if (dueDate && selected > new Date(dueDate)) return t("leadsC.activities.validation.startBeforeDue");
                        return true;
                      }
                    })}
                  />
                  {errors.startDate && (
                    <p className="text-red-500 text-sm">{errors.startDate.message}</p>
                  )}
                </div>

                {/* Due Date */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">{t("leadsC.activities.fields.dueDate")}</label>
                  <Input
                    type="datetime-local"
                    min={startDate || minDateTime}
                    {...register("dueDate", {
                      validate: (value) => {
                        if (!value) return true;
                        const due = new Date(value);
                        if (startDate && due < new Date(startDate)) return t("leadsC.activities.validation.dueAfterStart");
                        if (due < new Date()) return t("leadsC.activities.validation.duePast");
                        return true;
                      }
                    })}
                  />
                  {errors.dueDate && (
                    <p className="text-red-500 text-sm">{errors.dueDate.message}</p>
                  )}
                </div>

              </div>
            </div>

            {/* ── Divider ── */}
            <div className="border-t border-gray-100" />

            {/* ── Section 3: Reminder ── */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {t("leadsC.activities.sections.reminder")}
              </p>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-red-500 cursor-pointer"
                    {...register("isReminderSet")}
                  />
                  <span className="text-sm font-medium text-gray-700">{t("leadsC.activities.fields.setReminder")}</span>
                </label>

                {isReminderSet && (
                  <div className="flex flex-col gap-1 flex-1 max-w-xs">
                    <label className="text-xs text-gray-500">{t("leadsC.activities.fields.reminderDateTime")}</label>
                    <Input
                      type="datetime-local"
                      {...register("reminderDateTime")}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* ── Divider ── */}
            <div className="border-t border-gray-100" />

            {/* ── Section 4: Description ── */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">{t("leadsC.activities.fields.description")}</label>
              <textarea
                rows={3}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:outline-none focus:ring-1 focus:ring-[#152B40] resize-none"
                placeholder={t("leadsC.activities.placeholders.description")}
                {...register("description")}
              />
            </div>

            {/* ── Footer Buttons ── */}
            <div className="flex justify-end gap-3 pt-1">
              <DialogClose>
                <Button variant="outline" type="button">{t("common.cancel")}</Button>
              </DialogClose>
              <Button type="submit" variant="danger" disabled={isCreating}>
                {isCreating ? t("leadsC.activities.creating") : t("leadsC.activities.createActivity")}
              </Button>
            </div>

          </form>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md rounded-4xl p-0 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center text-center px-8 py-6">
            <RiDeleteBin6Line className="text-red-500 w-16 h-16 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-600">{t("leadsC.activities.delete.title")}</h2>
            <p className="text-gray-500 text-sm mt-2">{t("leadsC.activities.delete.confirm")}</p>
            {deletingActivity && (
              <p className="mt-2 font-medium text-gray-800">{deletingActivity.subject}</p>
            )}
          </div>

          <div className="bg-red-50 text-red-500 text-sm py-3 text-center flex items-center justify-center gap-2">
            <span>⚠</span>
            <span>{t("leadsC.activities.delete.warning")}</span>
          </div>

          <div className="flex justify-center gap-4 px-6 py-4 mb-3">
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button variant="danger" disabled={isDeleting} onClick={handleDelete}>
              {isDeleting ? t("leadsC.activities.delete.deleting") : t("leadsC.activities.delete.yesDelete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Complete Activity Dialog ── */}
      <Dialog open={completeDialogOpen} onOpenChange={setCompleteDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <div className="bg-green-600 text-white p-4 text-lg rounded-t-md">
              {t("leadsC.activities.complete.title")}
            </div>
          </DialogHeader>

          <div className="p-5 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">{t("leadsC.activities.fields.outcome")} *</label>
              <textarea
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder={t("leadsC.activities.placeholders.outcome")}
                rows={4}
                className="w-full border rounded-md p-2 mt-1"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCompleteDialogOpen(false);
                  setSelectedActivity(null);
                  setOutcome("");
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="danger"
                onClick={handleCompleteSubmit}
                disabled={isCompleting || !outcome}
              >
                {isCompleting ? t("leadsC.activities.complete.completing") : t("leadsC.activities.complete.title")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Activities;