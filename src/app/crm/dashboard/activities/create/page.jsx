"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";

import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  useCreateActivityMutation,
  useActivityByIdQuery,
  useUpdateActivityMutation,
} from "@/features/api/activityApi";
import { useContactsQuery, useAccountsQuery } from "@/features/api/contactApi";
import { useDealsQuery } from "@/features/api/dealApi";
import { useLeadsPagedMutation } from "@/features/api/leadApi";
import { useUsersQuery } from "@/features/api/usersApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";


const formatDateTimeLocal = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const CreateActivity = () => {
  const t = useT("crm");
  const router = useRouter();
  const searchParams = useSearchParams();
  const activityId = searchParams.get("activityId");
  const isEdit = !!activityId;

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
      relatedToType: "",
      relatedToId: "",
      assignedToId: "",
      relatedToName: "",
      dueDate: "",
      startDate: "",
      completedOn: "",
      durationMinutes: "",
      priority: "",
      status: "",
      outcome: "",
      isReminderSet: false,
      reminderDateTime: "",
      isActive: true,
    },
  });

  // ── API queries ─────────────────────────────────────────────────────────────
  const { data: activityData, isLoading } = useActivityByIdQuery(
    { id: activityId },
    { skip: !activityId }
  );
  const { data: contactData } = useContactsQuery();
  const { data: accountData } = useAccountsQuery();
  const { data: dealData } = useDealsQuery();
  const { data: user } = useUsersQuery();

  const [getAllLeads] = useLeadsPagedMutation();
  const [leadList, setLeadList] = useState([]);

  useEffect(() => {
    getAllLeads({ pageNumber: 1, pageSize: 200, searchTerm: "", sortBy: "", sortDescending: true })
      .unwrap()
      .then((res) => setLeadList(res?.data?.items || []))
      .catch(() => { });
  }, []);

  const [createActivity, { isLoading: isCreating }] = useCreateActivityMutation();
  const [updateActivity, { isLoading: isUpdating }] = useUpdateActivityMutation();

  // ── Populate form on edit ───────────────────────────────────────────────────
  useEffect(() => {
    if (isEdit && activityData?.data) {
      const d = activityData.data;
      reset({
        ...d,
        // dueDate: d.dueDate ? d.dueDate.split("T")[0] : "",
        // startDate: d.startDate ? d.startDate.split("T")[0] : "",
        // completedOn: d.completedOn ? d.completedOn.split("T")[0] : "",
        // reminderDateTime: d.reminderDateTime ? d.reminderDateTime.split("T")[0] : "",
        startDate: formatDateTimeLocal(d.startDate),
        dueDate: formatDateTimeLocal(d.dueDate),
        completedOn: formatDateTimeLocal(d.completedOn),
        reminderDateTime: formatDateTimeLocal(d.reminderDateTime),
      });
    }
  }, [activityData, reset, isEdit]);

  // ── Option lists ───
  const contactList = contactData?.data || [];
  const accountList = accountData?.data || [];
  const dealList = dealData?.data || [];
  const userData = user?.data || [];


  const relatedToType = watch("relatedToType");

  const userOptions = userData.map((u) => ({
    label: `${u.firstname || ""} ${u.lastName || ""}`.trim(),
    value: u.id,
  }));

  // Dynamically resolve related-to options based on selected type
  const relatedToOptions = (() => {
    switch (relatedToType) {
      case "Lead":
        return leadList.map((i) => ({ label: i.fullName || `${i.firstName || ""} ${i.lastName || ""}`.trim(), value: i.id }));
      case "Contact":
        return contactList.map((i) => ({ label: i.fullName || `${i.firstName || ""} ${i.lastName || ""}`.trim(), value: i.id }));
      case "Account":
        return accountList.map((i) => ({ label: i.accountName, value: i.id }));
      case "Deal":
        return dealList.map((i) => ({ label: i.dealName, value: i.id }));
      default:
        return [];
    }
  })();

  // Option values stay English (sent to the API); only labels are translated.
  const typeOptions = (key, values) =>
    values.map((v) => ({ label: t(`activities.${key}.${keySlug(v)}`, { defaultValue: v }), value: v }));

  const activityTypeOptions = typeOptions("type", ["Call", "Email", "Meeting", "Task", "Note", "Appointment"]);

  const relatedToTypeOptions = typeOptions("relatedType", ["Lead", "Contact", "Account", "Deal", "Appointment"]);

  const priorityOptions = typeOptions("priority", ["Low", "Medium", "High"]);

  const statusOptions = typeOptions("status", ["Pending", "In Progress", "Completed", "Cancelled"]);

  // ── Helper: get user data from localStorage ──
  const getUserData = () => {
    try {
      const raw = localStorage.getItem("hisuser");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      const user = parsed?.userData?.user || {};
      return {
        tenantId: user.tenantId || "",
        entityId: user.selectedEntityId || "",
        userId: user.id || user.nameid || "",
      };
    } catch {
      return {};
    }
  };

  // ── Resolve relatedToName from current list ──
  const resolveRelatedToName = (id) => {
    const allLists = { Lead: leadList, Contact: contactList, Account: accountList, Deal: dealList };
    const list = allLists[relatedToType] || [];
    const found = list.find((i) => i.id === id);
    if (!found) return "";
    if (relatedToType === "Account") return found.accountName || "";
    if (relatedToType === "Deal") return found.dealName || "";
    return found.fullName || `${found.firstName || ""} ${found.lastName || ""}`.trim();
  };

  // ── Submit ───
  const onSubmit = async (data) => {
    const user = getUserData();
    const now = new Date().toISOString();

    const basePayload = {
      tenantId: user.tenantId,
      entityId: user.entityId,

      activityType: data.activityType || "",
      subject: data.subject || "",
      description: data.description || "",

      relatedToType: data.relatedToType || "",
      relatedToId: data.relatedToId || null,
      relatedToName: resolveRelatedToName(data.relatedToId),

      // assignedToId: user.userId || null,
      assignedToId: data.assignedToId || null,
      assignedToName: null,

      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : null,
      startDate: data.startDate ? new Date(data.startDate).toISOString() : null,
      // completedOn: data.completedOn ? new Date(data.completedOn).toISOString() : null,
      durationMinutes: parseInt(data.durationMinutes) || 0,

      priority: data.priority || "",
      status: data.status || "",
      // outcome: data.outcome || "",

      isReminderSet: !!data.isReminderSet,
      reminderDateTime: data.reminderDateTime ? new Date(data.reminderDateTime).toISOString() : null,

      isActive: data.isActive !== false,
      isDelete: false,
    };

    try {
      if (isEdit) {
        const existing = activityData?.data || {};
        await updateActivity({
          ...basePayload,
          id: activityId,
          createdOn: existing.createdOn,
          createdBy: existing.createdBy,
          modifyOn: now,
          modifyBy: user.userId,
        }).unwrap();
      } else {
        await createActivity({
          ...basePayload,
          createdOn: now,
          createdBy: user.userId,
        }).unwrap();
      }
      router.push("/crm/dashboard/activities");
    } catch (err) {
      console.error("Activity save error:", err);
    }
  };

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

  if (isEdit && isLoading) return <div className="p-4">{t("common.loading")}</div>;

  const isReminderSet = watch("isReminderSet");

  return (
    <div className="p-4">
      {/* Back */}
      <div className="flex items-center gap-2 mb-6">

        <button
          onClick={() => router.back()}
          className="text-md text-gray-600 cursor-pointer flex items-center gap-1"
        >
          <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" /> {t("common.back")}
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">
        {isEdit ? t("activities.form.updateTitle") : t("activities.form.createTitle")}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-2 border-[#648096] rounded-lg space-y-3"
      >
        {/* ── Activity Info ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("activities.form.sections.info")}
          </h2>
          <div className="grid grid-cols-4 gap-x-4 gap-y-8">

            <CustomSelect
              label={t("activities.form.fields.activityType")}
              name="activityType"
              register={register}
              setValue={setValue}
              value={watch("activityType")}
              options={activityTypeOptions}
              required
              error={errors.activityType}
            />

            <div className="col-span-2">
              <label className="md:text-sm lg:text-base font-medium">
                {t("activities.form.fields.subject")} <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder={t("activities.form.placeholders.subject")}
                {...register("subject", { required: t("activities.form.validation.subjectRequired") })}
              />
              {errors.subject && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.subject.message}
                </p>
              )}
            </div>

            <CustomSelect
              label={t("activities.form.fields.priority")}
              name="priority"
              register={register}
              setValue={setValue}
              value={watch("priority")}
              options={priorityOptions}
              required
              error={errors.priority}
            />

            <CustomSelect
              label={t("activities.form.fields.status")}
              name="status"
              register={register}
              setValue={setValue}
              value={watch("status")}
              options={statusOptions}
              required
              error={errors.status}
            />

            <div>
              <label className="md:text-sm lg:text-base font-medium">{t("activities.form.fields.duration")}</label>
              <Input
                className="mt-2"
                type="number"
                placeholder={t("activities.form.placeholders.duration")}
                onKeyDown={(e) => {
                  if (["-", "+", "e", "E", "."].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                {...register("durationMinutes", {
                  pattern: {
                    value: /^[0-9]+$/,
                    message: t("activities.form.validation.wholeNumber"),
                  },
                })}
              />
            </div>

            {/* <div>
              <label className="text-sm font-medium">Outcome</label>
              <Input
                placeholder="e.g. Patient agreed to follow-up"
                {...register("outcome")}
              />
            </div> */}

          </div>
        </div>

        <hr />

        {/* ── Related To ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("activities.form.sections.relatedTo")}
          </h2>
          <div className="grid grid-cols-4 gap-4">

            <CustomSelect
              label={t("activities.form.fields.relatedToType")}
              name="relatedToType"
              register={register}
              setValue={(name, val) => {

                setValue(name, val, {
                  shouldValidate: true,
                  shouldDirty: true
                });

                setValue("relatedToId", "", {
                  shouldValidate: true
                });

              }}
              value={watch("relatedToType")}
              options={relatedToTypeOptions}
              required
              error={errors.relatedToType}
            />

            <CustomSelect
              label={t("activities.form.fields.relatedTo")}
              name="relatedToId"
              register={register}
              setValue={setValue}
              value={watch("relatedToId")}
              options={relatedToOptions}
              required
              error={errors.relatedToId}
            />

            <CustomSelect
              label={t("activities.form.fields.assignTo")}
              name="assignedToId"
              register={register}
              setValue={setValue}
              value={watch("assignedToId")}
              options={userOptions}
              required
              error={errors.assignedToId}
            />

          </div>
        </div>

        <hr />

        {/* ── Dates ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("activities.form.sections.dates")}
          </h2>
          <div className="grid grid-cols-4 gap-4">

            <div>
              <label className="md:text-sm lg:text-base font-medium">{t("activities.form.fields.startDate")} <span className="text-red-500">*</span></label>
              <Input type="datetime-local"
                className="mt-1"
                min={!isEdit ? minDateTime : undefined}
                {...register("startDate", {
                  required: t("activities.form.validation.startRequired"),

                  validate: (value) => {

                    const selected = new Date(value);
                    const now = new Date();

                    // ✅ Only apply future validation in CREATE mode
                    if (!isEdit && selected < now) {
                      return t("activities.form.validation.startFuture");
                    }

                    // ❌ still validate relation with due date
                    if (dueDate && selected > new Date(dueDate)) {
                      return t("activities.form.validation.startBeforeDue");
                    }

                    return true;
                  }
                })} />
              {errors.startDate && (
                <p className="text-red-500 text-sm">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label className="md:text-sm lg:text-base font-medium">{t("activities.form.fields.dueDate")}</label>
              <Input
                className="mt-1"
                type="datetime-local"
                min={startDate || minDateTime}
                {...register("dueDate", {
                  // required: "Due date is required",
                  validate: (value) => {

                    const due = new Date(value);

                    // ❌ due must be >= start
                    if (startDate && due < new Date(startDate)) {
                      return t("activities.form.validation.dueAfterStart");
                    }

                    // ❌ cannot be in past
                    if (due < new Date()) {
                      return t("activities.form.validation.duePast");
                    }

                    return true;
                  }
                })}
              />
              {errors.dueDate && (
                <p className="text-red-500 text-sm">{errors.dueDate.message}</p>
              )}
            </div>

            {/* <div>
              <label className="text-sm font-medium">Completed On</label>
              <Input type="date" {...register("completedOn")} />
            </div> */}

          </div>
        </div>

        <hr />

        {/* ── Reminder ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("activities.form.sections.reminder")}
          </h2>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <input
                id="isReminderSet"
                type="checkbox"
                className="w-4 h-4 accent-red-500 cursor-pointer"
                {...register("isReminderSet")}
              />
              <label htmlFor="isReminderSet" className="text-sm font-medium cursor-pointer">
                {t("activities.form.fields.setReminder")}
              </label>
            </div>

            {isReminderSet && (
              <div className="flex items-center gap-3">
                <div>
                  <label className="text-sm font-medium">{t("activities.form.fields.reminderDateTime")}</label>
                  <Input
                    type="datetime-local"
                    {...register("reminderDateTime")}
                    className="w-64"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <hr />

        {/* ── Additional ── */}

        {isEdit && (
          <>
            <div className="p-6">
              <h2 className="font-semibold text-lg mb-6 border-b pb-2">
                {t("activities.form.sections.additional")}
              </h2>
              <div className="flex items-center gap-3 mb-4">
                <input
                  id="isActive"
                  type="checkbox"
                  className="w-4 h-4 accent-red-500 cursor-pointer"
                  {...register("isActive")}
                  defaultChecked
                />
                <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                  {t("activities.form.fields.active")}
                </label>
              </div>
            </div>

            <hr />
          </>
        )}


        {/* ── Description ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("activities.form.sections.description")}
          </h2>
          <div>
            <label className="text-sm font-medium">{t("activities.form.fields.notes")}</label>
            <textarea
              rows={4}
              placeholder={t("activities.form.placeholders.notes")}
              className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-1 focus:ring-[#648096] border-gray-400 focus:border-[#446986]"
              {...register("description")}
            />
          </div>
        </div>

        {/* ── Submit ── */}
        <hr />
        <div className="flex items-center justify-center p-6">
          <div className="flex gap-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.back()}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              type="submit"
              disabled={isCreating || isUpdating}
            >
              {isCreating || isUpdating
                ? t("common.saving")
                : isEdit
                  ? t("activities.form.updateBtn")
                  : t("activities.form.createBtn")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateActivity;