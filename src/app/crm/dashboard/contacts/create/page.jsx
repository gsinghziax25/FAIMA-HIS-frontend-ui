"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  useContactByIdQuery,
  useCreateContactMutation,
  useUpdateContactMutation,
} from "@/features/api/contactApi";
import { useAccountsQuery } from "@/features/api/crmApi";
import PhoneInput from "@/components/formbuilder/PhoneInput";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const countryCodes = [
  { label: "🇮🇳 +91 (India)", value: "+91" },
  { label: "🇸🇦 +966 (Saudi Arabia)", value: "+966" },
  { label: "🇺🇸 +1 (USA)", value: "+1" },
  { label: "🇬🇧 +44 (UK)", value: "+44" },
];

const splitPhoneNumber = (fullNumber, countryCodes) => {
  if (!fullNumber) {
    return { code: "", number: "" };
  }

  const matchedCode = countryCodes.find((c) => fullNumber.startsWith(c.value));

  if (!matchedCode) {
    return {
      code: "",
      number: fullNumber.replace(/[^0-9]/g, "").slice(-10),
    };
  }

  return {
    code: matchedCode.value,
    number: fullNumber.replace(matchedCode.value, "").replace(/[^0-9]/g, ""),
  };
};

const CreateContact = () => {
  const t = useT("crm");
  const router = useRouter();
  const searchParams = useSearchParams();
  const contactId = searchParams.get("contactId");
  const isEdit = !!contactId;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      accountId: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      mobile: "",
      jobTitle: "",
      department: "",
      linkedInUrl: "",
      twitterHandle: "",
      lifecycleStage: "",
      isPrimaryContact: false,
      description: "",
      isActive: true,
      phoneCountryCode: "+91",
      mobileCountryCode: "+91",
    },
  });

  // API
  const { data: accountsData } = useAccountsQuery();
  const { data: contactData, isLoading } = useContactByIdQuery(
    { id: contactId },
    { skip: !contactId }
  );

  const [createContact, { isLoading: isCreating }] = useCreateContactMutation();
  const [updateContact, { isLoading: isUpdating }] = useUpdateContactMutation();

  const accountOptions =
    accountsData?.data?.map((acc) => ({
      label: acc.accountName,
      value: acc.id,
    })) || [];

  // Populate edit
  // useEffect(() => {
  //     if (isEdit && contactData?.data) {
  //         reset(contactData.data);
  //     }
  // }, [contactData, isEdit]);

  useEffect(() => {
    if (isEdit && contactData?.data) {
      const d = contactData.data;

      const phoneSplit = splitPhoneNumber(d.phone, countryCodes);

      const mobileSplit = splitPhoneNumber(d.mobile, countryCodes);

      reset({
        ...d,

        phoneCountryCode: phoneSplit.code,
        phone: phoneSplit.number,
        isActive: d.isActive,
        mobileCountryCode: mobileSplit.code,
        mobile: mobileSplit.number,
      });
    }
  }, [contactData, isEdit]);

  // user data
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
  useEffect(() => {
    const selected = accountOptions.find(
      (acc) => acc.value === watch("accountId")
    );

    if (selected) {
      setValue("accountName", selected.label);
    }
  }, [watch("accountId"), accountOptions]);

  const lifeCycleOptions = [
    "Enquiry",
    "Scheduled",
    "Consulted",
    "Proposed",
    "Admitted",
    "Treated",
    "Lost",
  ].map((value) => ({
    label: t(`contacts.lifecycle.${keySlug(value)}`, { defaultValue: value }),
    value,
  }));

  const onSubmit = async (data) => {
    const user = getUserData();
    const now = new Date().toISOString();

    const fullPhone =
      data.phoneCountryCode && data.phone
        ? `${data.phoneCountryCode}${data.phone}`
        : "";

    const fullMobile =
      data.mobileCountryCode && data.mobile
        ? `${data.mobileCountryCode}${data.mobile}`
        : "";

    const payload = {
      tenantId: user.tenantId,
      entityId: user.entityId,
      accountId: data.accountId,
      accountName: data.accountName,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      // phone: data.phone,
      // mobile: data.mobile,
      phone: fullPhone,
      mobile: fullMobile,
      jobTitle: data.jobTitle,
      department: data.department,
      linkedInUrl: data.linkedInUrl,
      twitterHandle: data.twitterHandle,
      lifecycleStage: data.lifecycleStage,
      isPrimaryContact: data.isPrimaryContact,
      description: data.description,
      isActive: data.isActive,
      isDelete: false,
      ownerId: user.ownerId,
      ownerName: user.ownerName,
    };

    try {
      if (isEdit) {
        const existing = contactData?.data || {};
        await updateContact({
          id: contactId,
          tenantId: user.tenantId,
          entityId: user.entityId,
          leadId: existing.leadId || null,

          accountId: data.accountId,
          accountName: data.accountName,

          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: fullPhone || "",
          mobile: fullMobile || "",
          jobTitle: data.jobTitle,
          department: data.department,
          linkedInUrl: data.linkedInUrl,
          twitterHandle: data.twitterHandle,
          lifecycleStage: data.lifecycleStage,

          isPrimaryContact: data.isPrimaryContact,
          description: data.description,
          isActive: data.isActive,
          isDelete: false,

          ownerId: user.ownerId,
          ownerName: user.ownerName,

          createdOn: existing.createdOn,
          createdBy: existing.createdBy,

          modifyOn: now,
          modifyBy: user.userId,
        }).unwrap();
      } else {
        await createContact({
          ...payload,
          createdOn: now,
          createdBy: user.userId,
        }).unwrap();
      }

      router.push("/crm/dashboard/contacts");
    } catch (err) {
      console.error(err);
    }
  };

  if (isEdit && isLoading)
    return <div className="p-4">{t("common.loading")}</div>;

  return (
    <div className="p-4">
      {/* Back */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => router.back()}
          className="text-gray-600 flex items-center gap-1 cursor-pointer"
        >
          <FaArrowLeftLong className="rtl:rotate-180" /> {t("common.back")}
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">
        {isEdit
          ? t("contacts.create.updateTitle")
          : t("contacts.create.createTitle")}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border border-slate-200 rounded-lg space-y-3"
      >
        {/* ================= BASIC INFO ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("contacts.create.contactInfo")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            <CustomSelect
              label={t("contacts.create.account")}
              name="accountId"
              register={register}
              setValue={setValue}
              value={watch("accountId")}
              options={accountOptions}
              required
              error={errors.accountId}
            />
            <input type="hidden" {...register("accountName")} />

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.firstName")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder={t("contacts.create.firstNamePlaceholder")}
                {...register("firstName", {
                  required: t("contacts.create.firstNameRequired"),
                })}
              />
              {errors.firstName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.lastName")}
              </label>
              <Input
                placeholder={t("contacts.create.lastNamePlaceholder")}
                {...register("lastName")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.email")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder={t("contacts.create.emailPlaceholder")}
                type="email"
                {...register("email", {
                  required: t("contacts.create.emailRequired"),
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t("contacts.create.emailInvalid"),
                  },
                })}
              />

              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* <div>
                            <label className="text-sm font-medium">Phone <span className="text-red-500">*</span></label>
                            <Input placeholder="Enter Phone" {...register("phone", {
                                required: "Phone number is required",
                                pattern: {
                                    value: /^[0-9]{10}$/,
                                    message: "Phone number must be exactly 10 digits",
                                },
                            })} onInput={(e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                            }} />
                            {errors.phone && (
                                <p className="text-red-500 text-sm mt-1">
                                    {errors.phone.message}
                                </p>
                            )}
                        </div> */}

            <PhoneInput
              label={t("contacts.create.phone")}
              name="phone"
              codeName="phoneCountryCode"
              register={register}
              setValue={setValue}
              watch={watch}
              required
              error={errors.phone}
            />

            {/* <div>
                            <label className="text-sm font-medium">Mobile</label>
                            <Input placeholder="Enter Mobile"
                                onInput={(e) => {
                                    e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                                }}
                                {...register("mobile", {
                                    pattern: {
                                        value: /^[0-9]{10}$/,
                                        message: "Mobile number must be exactly 10 digits",
                                    },
                                },)} />
                            {errors.mobile && (
                                <p className="text-red-500 text-sm mt-1">
                                    {errors.mobile.message}
                                </p>
                            )}
                        </div> */}

            <PhoneInput
              label={t("contacts.create.mobile")}
              name="mobile"
              codeName="mobileCountryCode"
              register={register}
              setValue={setValue}
              watch={watch}
              error={errors.mobile}
            />

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.jobTitle")}
              </label>
              <Input
                placeholder={t("contacts.create.jobTitlePlaceholder")}
                {...register("jobTitle")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.department")}
              </label>
              <Input
                placeholder={t("contacts.create.departmentPlaceholder")}
                {...register("department")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.linkedInUrl")}
              </label>
              <Input
                placeholder="https://example.com"
                {...register("linkedInUrl", {
                  pattern: {
                    value: /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/,
                    message: t("contacts.create.urlInvalid"),
                  },
                })}
              />
              {errors.linkedInUrl && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.linkedInUrl.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("contacts.create.twitter")}
              </label>
              <Input
                placeholder="https://example.com"
                {...register("twitterHandle", {
                  pattern: {
                    value: /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/,
                    message: t("contacts.create.urlInvalid"),
                  },
                })}
              />
              {errors.twitterHandle && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.twitterHandle.message}
                </p>
              )}
            </div>

            <div>
              <CustomSelect
                label={t("contacts.create.lifecycleStage")}
                name="lifecycleStage"
                register={register}
                setValue={setValue}
                value={watch("lifecycleStage")}
                options={lifeCycleOptions}
                required
                error={errors.lifecycleStage}
              />
            </div>

            {/* Primary */}
            <div className="flex items-center gap-2 mt-6">
              <input
                id="primaryContact"
                type="checkbox"
                className="accent-red-500 cursor-pointer w-5 h-4"
                {...register("isPrimaryContact")}
              />
              <label
                htmlFor="primaryContact"
                className="text-sm cursor-pointer"
              >
                {t("contacts.create.primaryContact")}
              </label>
            </div>

            {/* Active */}
            {isEdit && (
              <div className="flex items-center gap-2 mt-6">
                <input
                  id="isActive"
                  className="accent-red-500 w-5 h-4 cursor-pointer"
                  type="checkbox"
                  {...register("isActive")}
                />
                <label htmlFor="isActive" className="text-sm cursor-pointer">
                  {t("contacts.create.isActive")}
                </label>
              </div>
            )}
          </div>
        </div>

        <hr />

        {/* ================= DESCRIPTION ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("contacts.create.description")}
          </h2>

          <textarea
            rows={4}
            placeholder={t("contacts.create.descriptionPlaceholder")}
            className="w-full border rounded-md px-3 py-2"
            {...register("description")}
          />
        </div>

        {/* ================= ACTION ================= */}
        <div className="flex justify-center gap-4 p-6">
          <Button variant="outline" onClick={() => router.back()}>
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
              ? t("contacts.create.updateTitle")
              : t("contacts.create.createTitle")}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateContact;
