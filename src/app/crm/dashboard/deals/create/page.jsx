"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";

import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  useCreateDealMutation,
  useDealByIdQuery,
  useUpdateDealMutation,
} from "@/features/api/dealApi";
import { useContactsQuery, useAccountsQuery } from "@/features/api/contactApi";
import {
  usePipelinesQuery,
  useDealStagesByPipelineQuery,
} from "@/features/api/pipelineApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const CreateDeal = () => {
  const t = useT("crm");
  const router = useRouter();
  const searchParams = useSearchParams();
  const dealId = searchParams.get("dealId");
  const isEdit = !!dealId;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      dealName: "",
      accountId: "",
      accountName: "",
      contactId: "",
      contactName: "",
      pipelineId: "",
      pipelineName: "",
      dealStageId: "",
      stageName: "",
      stageColor: "#ffffff",
      amount: "",
      currency: "SAR",
      probability: "",
      expectedCloseDate: "",
      actualCloseDate: "",
      dealSource: "",
      description: "",
      lostReason: "",
      serviceType: "",
      departmentName: "",
      admissionType: "",
      isActive: true,
    },
  });

  // ── API queries ─────────────────────────────────────────────────────────────
  const { data: dealData, isLoading } = useDealByIdQuery(
    { id: dealId },
    { skip: !dealId }
  );
  const { data: accountData } = useAccountsQuery();
  const { data: contactData } = useContactsQuery();
  const { data: pipelineData } = usePipelinesQuery();

  const selectedPipelineId = watch("pipelineId");
  const { data: dealStageData } = useDealStagesByPipelineQuery(
    { pipelineId: selectedPipelineId },
    { skip: !selectedPipelineId }
  );

  const [createDeal, { isLoading: isCreating }] = useCreateDealMutation();
  const [updateDeal, { isLoading: isUpdating }] = useUpdateDealMutation();

  // ── Populate form on edit ───────────────────────────────────────────────────
  useEffect(() => {
    if (isEdit && dealData?.data) {
      const d = dealData.data;
      reset({
        ...d,
        expectedCloseDate: d.expectedCloseDate
          ? d.expectedCloseDate.split("T")[0]
          : "",
        actualCloseDate: d.actualCloseDate
          ? d.actualCloseDate.split("T")[0]
          : "",
      });
    }
  }, [dealData, reset, isEdit]);

  // ── Option lists ────────────────────────────────────────────────────────────
  const accountList = accountData?.data || [];
  const contactList = contactData?.data || [];
  const pipelineList = pipelineData?.data || [];
  const dealStageList = dealStageData?.data || [];

  const accountOptions = accountList.map((item) => ({
    label: item.accountName,
    value: item.id,
  }));

  const contactOptions = contactList.map((item) => ({
    label:
      item.fullName || `${item.firstName || ""} ${item.lastName || ""}`.trim(),
    value: item.id,
  }));

  const pipelineOptions = pipelineList.map((item) => ({
    label: item.pipelineName,
    value: item.id,
  }));

  const dealStageOptions = dealStageList.map((item) => ({
    label: item.stageName,
    value: item.id,
  }));

  const currencyOptions = [
    { label: "SAR", value: "SAR" },
    { label: "USD", value: "USD" },
    { label: "INR", value: "INR" },
  ];

  const probabilityOptions = [
    { label: "10%", value: "10" },
    { label: "25%", value: "25" },
    { label: "50%", value: "50" },
    { label: "75%", value: "75" },
    { label: "90%", value: "90" },
    { label: "100%", value: "100" },
  ];

  // Option values stay English (sent to the API); only the displayed label is translated.
  const enumOptions = (family, values) =>
    values.map((v) => ({
      label: t(`deals.enums.${family}.${keySlug(v)}`, { defaultValue: v }),
      value: v,
    }));

  const dealSourceOptions = enumOptions("source", [
    "Patient",
    "Website",
    "Referral",
    "Advertisement",
    "Walk-In",
    "Social Media",
  ]);

  const serviceTypeOptions = enumOptions("serviceType", [
    "OPD Consultation",
    "IPD Admission",
    "Day Care",
    "Surgery",
    "Health Checkup Package",
    "Corporate Package",
    "Medical Tourism Package",
  ]);

  const departmentOptions = enumOptions("department", [
    "OPD",
    "IPD",
    "Emergency",
    "ICU",
    "Surgery",
    "Radiology",
    "Laboratory",
  ]);

  const admissionTypeOptions = enumOptions("admissionType", [
    "New",
    "Follow-Up",
    "Emergency",
    "Re-Admission",
  ]);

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
        ownerId: user.id || user.nameid || "",
        ownerName: user.userName || user.firstname || "",
        userId: user.id || user.nameid || "",
      };
    } catch {
      return {};
    }
  };

  // ── Submit ───
  const onSubmit = async (data) => {
    const user = getUserData();
    const now = new Date().toISOString();

    // Resolve names from selected IDs
    const selectedAccount = accountList.find((a) => a.id === data.accountId);
    const selectedContact = contactList.find((c) => c.id === data.contactId);
    const selectedPipeline = pipelineList.find((p) => p.id === data.pipelineId);
    const selectedStage = dealStageList.find((s) => s.id === data.dealStageId);

    const basePayload = {
      tenantId: user.tenantId,
      entityId: user.entityId,

      dealName: data.dealName || "",
      accountId: data.accountId || null,
      accountName: selectedAccount?.accountName || "",
      contactId: data.contactId || null,
      contactName:
        selectedContact?.fullName ||
        `${selectedContact?.firstName || ""} ${
          selectedContact?.lastName || ""
        }`.trim() ||
        "",
      pipelineId: data.pipelineId || null,
      pipelineName: selectedPipeline?.pipelineName || "",
      dealStageId: data.dealStageId || null,
      stageName: selectedStage?.stageName || "",
      stageColor: selectedStage?.stageColor || data.stageColor || "#ffffff",

      ownerId: user.ownerId,
      ownerName: user.ownerName,

      amount: parseFloat(data.amount) || 0,
      currency: "SAR",
      probability: parseInt(data.probability) || 0,

      expectedCloseDate: data.expectedCloseDate
        ? new Date(data.expectedCloseDate).toISOString()
        : null,
      actualCloseDate: data.actualCloseDate
        ? new Date(data.actualCloseDate).toISOString()
        : null,

      dealSource: data.dealSource || "",
      description: data.description || "",
      lostReason: data.lostReason || "",
      serviceType: data.serviceType || "",
      departmentName: data.departmentName || "",
      admissionType: data.admissionType || "",

      isActive: data.isActive !== false,
      isDelete: false,
    };

    try {
      if (isEdit) {
        const existing = dealData?.data || {};
        await updateDeal({
          ...basePayload,
          id: dealId,
          createdOn: existing.createdOn,
          createdBy: existing.createdBy,
          modifyOn: now,
          modifyBy: user.userId,
        }).unwrap();
      } else {
        await createDeal({
          ...basePayload,
          createdOn: now,
          createdBy: user.userId,
        }).unwrap();
      }
      router.push("/crm/dashboard/deals");
    } catch (err) {
      console.error("Deal save error:", err);
    }
  };

  if (isEdit && isLoading)
    return <div className="p-4">{t("common.loading")}</div>;

  return (
    <div className="p-4">
      {/* Back */}
      <div className="flex items-center gap-2 mb-6">
        <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />
        <button
          onClick={() => router.back()}
          className="text-md text-gray-600 cursor-pointer"
        >
          {t("common.back")}
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">
        {isEdit ? t("deals.create.updateTitle") : t("deals.create.createTitle")}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-2 border-[#648096] rounded-lg space-y-3"
      >
        {/* ── Basic Deal Info ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("deals.create.sections.basic")}
          </h2>
          <div className="grid grid-cols-4 gap-x-4 gap-y-8">
            <div>
              <label className="md:text-sm lg:text-base font-medium">
                {t("deals.create.fields.dealName")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                className="mt-2"
                placeholder={t("deals.create.placeholders.dealName")}
                {...register("dealName", {
                  required: t("deals.create.validation.dealNameRequired"),
                })}
              />
              {errors.dealName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.dealName.message}
                </p>
              )}
            </div>

            <CustomSelect
              label={t("deals.create.fields.account")}
              name="accountId"
              register={register}
              setValue={setValue}
              value={watch("accountId")}
              options={accountOptions}
              required
              error={errors.accountId}
            />

            <CustomSelect
              label={t("deals.create.fields.contact")}
              name="contactId"
              register={register}
              setValue={setValue}
              value={watch("contactId")}
              options={contactOptions}
            />

            <CustomSelect
              label={t("deals.create.fields.pipeline")}
              name="pipelineId"
              register={register}
              setValue={(name, val) => {
                setValue(name, val);
                // Reset stage when pipeline changes
                setValue("dealStageId", "");
              }}
              value={watch("pipelineId")}
              options={pipelineOptions}
              required
              error={errors.pipelineId}
            />

            <CustomSelect
              label={t("deals.create.fields.dealStage")}
              name="dealStageId"
              register={register}
              setValue={setValue}
              value={watch("dealStageId")}
              options={dealStageOptions}
              required
              error={errors.dealStageId}
            />

            <CustomSelect
              label={t("deals.create.fields.dealSource")}
              name="dealSource"
              register={register}
              setValue={setValue}
              value={watch("dealSource")}
              options={dealSourceOptions}
              required
              error={errors.dealSource}
            />
          </div>
        </div>

        <hr />

        {/* ── Deal Value ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("deals.create.sections.value")}
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">
                {t("deals.create.fields.amount")}
              </label>
              <div className="flex">
                <span className="flex items-center px-3 border border-e-0 rounded-s-md bg-gray-100 text-gray-600 text-sm">
                  SAR
                </span>
                <Input
                  type="number"
                  placeholder="0.00"
                  className="rounded-s-none"
                  {...register("amount", {
                    pattern: {
                      value: /^[0-9]*$/,
                      message: t("deals.create.validation.onlyNumbers"),
                    },
                    validate: (value) => {
                      if (!value) return true;

                      if (Number(value) < 0)
                        return t("deals.create.validation.positive");
                      return true;
                    },
                  })}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^0-9]/g, "");
                  }}
                />
              </div>
              {errors.amount && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.amount.message}
                </p>
              )}
            </div>

            {/* <CustomSelect
              label="Currency"
              name="currency"
              register={register}
              setValue={setValue}
              value={watch("currency")}
              options={currencyOptions}
            /> */}

            <CustomSelect
              label={t("deals.create.fields.probability")}
              name="probability"
              register={register}
              setValue={setValue}
              value={watch("probability")}
              options={probabilityOptions}
            />

            <div>
              <label className="text-sm font-medium">
                {t("deals.create.fields.expectedCloseDate")}
              </label>
              <Input type="date" {...register("expectedCloseDate")} />
            </div>

            {isEdit && (
              <div>
                <label className="text-sm font-medium">
                  {t("deals.create.fields.actualCloseDate")}
                </label>
                <Input type="date" {...register("actualCloseDate")} />
              </div>
            )}
          </div>
        </div>

        <hr />

        {/* ── Clinical / Hospital Info ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("deals.create.sections.clinical")}
          </h2>
          <div className="grid grid-cols-4 gap-4">
            <CustomSelect
              label={t("deals.create.fields.serviceType")}
              name="serviceType"
              register={register}
              setValue={setValue}
              value={watch("serviceType")}
              options={serviceTypeOptions}
            />

            <CustomSelect
              label={t("deals.create.fields.department")}
              name="departmentName"
              register={register}
              setValue={setValue}
              value={watch("departmentName")}
              options={departmentOptions}
            />

            <CustomSelect
              label={t("deals.create.fields.admissionType")}
              name="admissionType"
              register={register}
              setValue={setValue}
              value={watch("admissionType")}
              options={admissionTypeOptions}
            />
          </div>
        </div>

        <hr />

        {/* ── Lost Reason ── */}
        {isEdit && (
          <>
            <div className="p-6">
              <h2 className="font-semibold text-lg mb-6 border-b pb-2">
                {t("deals.create.sections.additional")}
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">
                    {t("deals.create.fields.lostReason")}
                  </label>
                  <Input
                    placeholder={t("deals.create.placeholders.lostReason")}
                    {...register("lostReason")}
                  />
                </div>

                <div className="flex items-center gap-3 mt-5">
                  <input
                    id="isActive"
                    type="checkbox"
                    className="w-4 h-4 accent-red-500 cursor-pointer"
                    {...register("isActive")}
                  />
                  <label
                    htmlFor="isActive"
                    className="text-sm font-medium cursor-pointer"
                  >
                    {t("deals.create.fields.active")}
                  </label>
                </div>
              </div>
            </div>
            <hr />
          </>
        )}

        {/* ── Description ── */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("deals.create.sections.description")}
          </h2>
          <div>
            <label className="text-sm font-medium">
              {t("deals.create.fields.notes")}
            </label>
            <textarea
              rows={4}
              placeholder={t("deals.create.placeholders.notes")}
              className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-1 focus:ring-[#648096] border-gray-400 focus:border-[#446986]"
              {...register("description", {
                maxLength: {
                  value: 1000,
                  message: t("deals.create.validation.notesMax"),
                },
              })}
              onInput={(e) => {
                e.target.value = e.target.value.slice(0, 1000);
              }}
            />
            {errors.notes && (
              <p className="text-red-500 text-sm mt-1">
                {errors.description.message}
              </p>
            )}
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
                ? t("deals.create.saveUpdate")
                : t("deals.create.saveCreate")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateDeal;
