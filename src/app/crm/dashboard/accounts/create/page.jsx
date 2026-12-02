"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  useAccountsQuery,
  useAccountByIdQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
} from "@/features/api/crmApi";
import PhoneInput from "@/components/formbuilder/PhoneInput";
import { Country, State, City } from "country-state-city";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const countryCodes = [
  { label: "🇮🇳 +91 (India)", value: "+91" },
  { label: "🇸🇦 +966 (Saudi Arabia)", value: "+966" },
  { label: "🇺🇸 +1 (USA)", value: "+1" },
  { label: "🇬🇧 +44 (UK)", value: "+44" },
];

const splitPhoneNumber = (fullNumber) => {

  if (!fullNumber) {
    return { code: "+91", number: "" };
  }

  const matchedCode = countryCodes.find(c =>
    fullNumber.startsWith(c.value)
  );

  if (!matchedCode) {

    return {

      code: "+91",

      number: fullNumber
        .replace(/[^0-9]/g, "")
        .slice(-10)

    };

  }

  return {

    code: matchedCode.value,

    number: fullNumber
      .replace(matchedCode.value, "")
      .replace(/[^0-9]/g, "")
      .slice(-10)

  };

};

const CreateAccount = () => {
  const t = useT("crm");
  const router = useRouter();
  const searchParams = useSearchParams();
  const accountId = searchParams.get("accountId");
  const isEdit = !!accountId;
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      accountName: "",
      industry: "",
      accountType: "",
      annualRevenue: "",
      numberOfEmployees: "",
      website: "",
      phone: "",
      email: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      description: "",
      parentAccountId: "",
      parentAccountName: "",
      ownerId: "",
      ownerName: "",
      isActive: true,
      phoneCountryCode: "+91",
    },
  });

  const hasParent = watch("hasParent");
  const watchedParentAccountId = watch("parentAccountId");

  // ── API hooks ──
  const { data: accountsData } = useAccountsQuery();
  const { data: accountByIdData, isLoading: isLoadingAccount } =
    useAccountByIdQuery({ id: accountId }, { skip: !accountId });

  const [createAccount, { isLoading: isCreating }] = useCreateAccountMutation();
  const [updateAccount, { isLoading: isUpdating }] = useUpdateAccountMutation();

  const accountList = accountsData?.data || [];

  // Filter out the current account from parent options (can't be its own parent)
  const parentAccountOptions = accountList
    .filter((acc) => acc.id !== accountId)
    .map((acc) => ({
      label: acc.accountName,
      value: acc.id,
      accountName: acc.accountName,
    }));

  // ── Populate form in edit mode ──
  useEffect(() => {
    if (isEdit && accountByIdData?.data) {
      const acc = accountByIdData.data;

      const phoneSplit =
        splitPhoneNumber(acc.phone);

      reset({
        accountName: acc.accountName || "",
        industry: acc.industry || "",
        accountType: acc.accountType || "",
        annualRevenue: acc.annualRevenue || "",
        numberOfEmployees: acc.numberOfEmployees || "",
        website: acc.website || "",
        // phone: acc.phone || "",
        phoneCountryCode: phoneSplit.code,
        phone: phoneSplit.number,
        email: acc.email || "",
        addressLine1: acc.addressLine1 || "",
        addressLine2: acc.addressLine2 || "",
        city: acc.city || "",
        state: acc.state || "",
        postalCode: acc.postalCode || "",
        country: acc.country || "",
        description: acc.description || "",
        parentAccountId: acc.parentAccountId || "",
        parentAccountName: acc.parentAccountName || "",
        ownerId: acc.ownerId || "",
        ownerName: acc.ownerName || "",
        isActive: acc.isActive ?? true,
        hasParent: !!acc.parentAccountId,
      });
      if (acc.country) setSelectedCountry(acc.country);
      if (acc.state) setSelectedState(acc.state);
    }
  }, [accountByIdData, isEdit, reset]);

  // ── Sync parentAccountName when parentAccountId changes ──
  useEffect(() => {
    if (watchedParentAccountId) {
      const found = parentAccountOptions.find(
        (o) => o.value === watchedParentAccountId
      );
      if (found) {
        setValue("parentAccountName", found.accountName);
      }
    } else {
      setValue("parentAccountName", "");
    }
  }, [watchedParentAccountId]);

  // ── Clear parent fields when checkbox unchecked ──
  useEffect(() => {
    if (!hasParent) {
      setValue("parentAccountId", "");
      setValue("parentAccountName", "");
    }
  }, [hasParent]);

  // ── Get user data from localStorage ──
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
        createdBy: user.id || user.nameid || "",
      };
    } catch {
      return {};
    }
  };

  // ── Submit ──
  const onSubmit = async (data) => {
    const userData = getUserData();
    const now = new Date().toISOString();

    const fullPhone =
      data.phoneCountryCode && data.phone
        ? `${data.phoneCountryCode}${data.phone}`
        : "";

    const payload = {
      tenantId: userData.tenantId,
      entityId: userData.entityId,
      accountName: data.accountName,
      industry: data.industry,
      accountType: data.accountType,
      annualRevenue: Number(data.annualRevenue) || 0,
      numberOfEmployees: Number(data.numberOfEmployees) || 0,
      website: data.website,
      // phone: data.phone,
      phone: fullPhone,
      email: data.email,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      country: data.country,
      description: data.description,
      parentAccountId: data.parentAccountId || null,
      parentAccountName: data.parentAccountName || null,
      ownerId: userData.ownerId,
      ownerName: userData.ownerName,
      isActive: data.isActive ?? true,
      isDelete: false,
      createdOn: now,
      createdBy: userData.createdBy,
    };

    try {
      if (isEdit) {
        await updateAccount({ ...payload, id: accountId }).unwrap();
      } else {
        await createAccount(payload).unwrap();
      }
      router.push("/crm/dashboard/accounts");
    } catch (error) {
      console.error("Account save error:", error);
    }
  };

  const countryOptions = Country.getAllCountries().map((c) => ({
    label: c.name,
    value: c.name,
  }));

  // const stateOptions = selectedCountry
  //   ? State.getStatesOfCountry(selectedCountry).map((s) => ({
  //     label: s.name,
  //     value: s.isoCode,
  //   }))
  //   : [];

  // const cityOptions = selectedCountry && selectedState
  //   ? City.getCitiesOfState(selectedCountry, selectedState).map((c) => ({
  //     label: c.name,
  //     value: c.name,
  //   }))
  //   : [];

  const stateOptions = selectedCountry
    ? (() => {
      const iso = Country.getAllCountries().find(c => c.name === selectedCountry)?.isoCode;
      return iso
        ? State.getStatesOfCountry(iso).map((s) => ({
          label: s.name,
          value: s.name,
        }))
        : [];
    })()
    : [];

  const cityOptions = selectedCountry && selectedState
    ? (() => {
      const countryIso = Country.getAllCountries().find(c => c.name === selectedCountry)?.isoCode;
      const stateIso = countryIso
        ? State.getStatesOfCountry(countryIso).find(s => s.name === selectedState)?.isoCode
        : null;
      return countryIso && stateIso
        ? City.getCitiesOfState(countryIso, stateIso).map((c) => ({
          label: c.name,
          value: c.name,
        }))
        : [];
    })()
    : [];

  // ─ Options ─
  const industryOptions = [
    "Healthcare",
    "Finance",
    "Technology",
    "Manufacturing",
    "Retail",
    "Education",
    "Real Estate",
    "Hospitality",
    "Other",
  ].map((v) => ({ label: t(`accounts.industry.${keySlug(v)}`, { defaultValue: v }), value: v }));

  const accountTypeOptions = [
    "Customer",
    "Partner",
    "Prospect",
    "Vendor",
    "Competitor",
    "Other",
  ].map((v) => ({ label: t(`accounts.type.${keySlug(v)}`, { defaultValue: v }), value: v }));

  if (isEdit && isLoadingAccount) {
    return (
      <div className="p-4 flex items-center justify-center min-h-50">
        <p className="text-gray-500">{t("accounts.form.loadingAccount")}</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Back */}
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => router.back()} className="text-md text-gray-600 cursor-pointer flex items-center gap-1">
          <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />  {t("common.back")}
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">
        {isEdit ? t("accounts.form.titleUpdate") : t("accounts.form.titleCreate")}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-2 border-[#648096] rounded-lg space-y-3"
      >
        {/* ================= Account Info ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("accounts.form.sections.accountInfo")}
          </h2>

          <div className="grid grid-cols-4 gap-x-4 gap-y-8">
            <div>
              <label className="md:text-sm lg:text-base font-medium">
                {t("accounts.form.accountName")} <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder={t("accounts.form.accountNamePlaceholder")}
                className="mt-2"
                {...register("accountName", { required: t("accounts.form.errors.accountNameRequired") })}
              />
              {errors.accountName && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.accountName.message}
                </p>
              )}
            </div>

            <CustomSelect
              label={t("accounts.form.industry")}
              name="industry"
              register={register}
              setValue={setValue}
              value={watch("industry")}
              options={industryOptions}
              required
              error={errors.industry}
            />

            <CustomSelect
              label={t("accounts.form.accountType")}
              name="accountType"
              register={register}
              setValue={setValue}
              value={watch("accountType")}
              options={accountTypeOptions}
              required
              error={errors.accountType}
            />

            <div>
              <label className="md:text-sm lg:text-base font-medium">{t("accounts.form.annualRevenue")}</label>
              <Input
                type="number"
                className="mt-2"
                placeholder="0"
                {...register("annualRevenue", {
                  pattern: {
                    value: /^[0-9]*$/,
                    message: t("accounts.form.errors.onlyNumbers")
                  },
                  validate: (value) => {
                    if (!value) return true;

                    if (Number(value) < 0)
                      return t("accounts.form.errors.mustBePositive");
                    return true;
                  }
                })}
                onInput={(e) => {
                  e.target.value =
                    e.target.value.replace(/[^0-9]/g, "");
                }}
              />
              {errors.annualRevenue && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.annualRevenue.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">{t("accounts.form.numberOfEmployees")}</label>
              <Input
                type="number"
                placeholder="0"
                {...register("numberOfEmployees", {

                  pattern: {
                    value: /^[0-9]*$/,
                    message: t("accounts.form.errors.onlyNumbers")
                  },

                  validate: (value) => {
                    if (!value) return true;

                    if (Number(value) < 0)
                      return t("accounts.form.errors.mustBePositive");
                    return true;
                  }
                })}
                onInput={(e) => {
                  e.target.value =
                    e.target.value.replace(/[^0-9]/g, "");

                }}
              />
              {errors.numberOfEmployees && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.numberOfEmployees.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">{t("accounts.form.website")}</label>
              <Input
                placeholder="https://example.com"
                {...register("website", {
                  pattern: {
                    value: /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/,
                    message: t("accounts.form.errors.invalidWebsite"),
                  },
                })}
              />
              {errors.website && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.website.message}
                </p>
              )}
            </div>

            {/* Is Active */}
            {isEdit && (
              <div className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  id="isActive"
                  className="w-4 h-4 accent-red-500 cursor-pointer"
                  {...register("isActive")}
                  defaultChecked
                />
                <label
                  htmlFor="isActive"
                  className="text-sm font-medium cursor-pointer"
                >
                  {t("accounts.form.isActive")}
                </label>
              </div>
            )}
          </div>
        </div>

        <hr />

        {/* ================= Contact Info ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("accounts.form.sections.contactInfo")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            {/* <div>
              <label className="text-sm font-medium">Phone <span className="text-red-500">*</span></label>
              <Input placeholder="+966"
                onInput={(e) => {
                  e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                }}
                {...register("phone", {
                  required: "Phone number is required.",
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: "Phone number must be exactly 10 digits",
                  },
                })} />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div> */}

            <PhoneInput
              label={t("accounts.form.phone")}
              name="phone"
              codeName="phoneCountryCode"
              register={register}
              setValue={setValue}
              watch={watch}
              required
              error={errors.phone}
            />

            <div>
              <label className="text-sm font-medium">{t("accounts.form.email")}</label>
              <Input
                type="email"
                placeholder={t("accounts.form.emailPlaceholder")}
                {...register("email", {
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t("accounts.form.errors.invalidEmail"),
                  },
                })}
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <hr />

        {/* ================= Address ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">{t("accounts.form.sections.address")}</h2>

          <div className="grid grid-cols-4 gap-x-4 gap-y-8">
            <div>
              <label className="text-sm font-medium">{t("accounts.form.addressLine1")}</label>
              <Input placeholder={t("accounts.form.addressLine1Placeholder")} {...register("addressLine1")} />
            </div>

            <div>
              <label className="text-sm font-medium">{t("accounts.form.addressLine2")}</label>
              <Input placeholder={t("accounts.form.addressLine2Placeholder")} {...register("addressLine2")} />
            </div>

            <div>
              {/* <label className="text-sm font-medium">Country</label>
              <Input placeholder="Country" {...register("country")} /> */}
              <CustomSelect
                label={t("accounts.form.country")}
                name="country"
                register={register}
                setValue={setValue}
                value={watch("country")}
                options={countryOptions}
                onChange={(val) => {
                  setValue("country", val);
                  setValue("state", "");
                  setValue("city", "");
                  setSelectedCountry(val);
                  setSelectedState("");
                }}
              />
            </div>

            <div>
              {/* <label className="text-sm font-medium">State</label>
              <Input placeholder="State" {...register("state")} /> */}
              <CustomSelect
                label={t("accounts.form.state")}
                name="state"
                register={register}
                setValue={setValue}
                value={watch("state")}
                options={stateOptions}
                onChange={(val) => {
                  setValue("state", val);
                  setValue("city", "");
                  setSelectedState(val);
                }}
              />
            </div>

            <div>
              {/* <label className="text-sm font-medium">City</label>
              <Input placeholder="City" {...register("city")} /> */}
              <CustomSelect
                label={t("accounts.form.city")}
                name="city"
                register={register}
                setValue={setValue}
                value={watch("city")}
                options={cityOptions}
              />
            </div>

            <div>
              <label className="text-sm font-medium">{t("accounts.form.postalCode")}</label>
              <Input placeholder={t("accounts.form.postalCode")} type={"number"} {...register("postalCode", {
                pattern: {
                  value: /^[0-9]{5,6}$/,
                  message: t("accounts.form.errors.postalCode"),
                },
              })}
                onInput={(e) => {
                  e.target.value = e.target.value
                    .replace(/[^0-9]/g, "")
                    .slice(0, 6);;
                }}
              />
              {errors.postalCode && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.postalCode.message}
                </p>
              )}
            </div>


          </div>
        </div>

        <hr />

        {/* ================= Parent Account ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("accounts.form.sections.parentAccount")}
          </h2>

          {/* Checkbox */}
          <div className="flex items-center gap-2 mb-4">
            <input
              type="checkbox"
              id="hasParent"
              className="w-4 h-4 accent-[#446986] cursor-pointer"
              {...register("hasParent")}
            />
            <label
              htmlFor="hasParent"
              className="text-sm font-medium cursor-pointer"
            >
              {t("accounts.form.hasParent")}
            </label>
          </div>

          {/* Conditional dropdown */}
          {hasParent && (
            <div className="grid grid-cols-4 gap-4">
              <CustomSelect
                label={t("accounts.form.parentAccount")}
                name="parentAccountId"
                register={register}
                setValue={setValue}
                value={watch("parentAccountId")}
                options={parentAccountOptions}
                placeholder={t("accounts.form.parentPlaceholder")}
              />
            </div>
          )}
        </div>

        <hr />

        {/* ================= Description ================= */}
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("accounts.form.sections.description")}
          </h2>

          <div>
            <label className="text-sm font-medium">{t("common.notes")}</label>
            <textarea
              rows={4}
              placeholder={t("accounts.form.descriptionPlaceholder")}
              className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-1 focus:ring-[#648096] border-gray-400 focus:border-[#446986]"
              {...register("description",
                {
                  maxLength: {
                    value: 1000,
                    message: t("accounts.form.errors.notesMax"),
                  },
                }
              )}
              onInput={(e) => {
                e.target.value = e.target.value.slice(0, 1000);
              }}
            />
            {errors.notes && (
              <p className="text-red-500 text-sm mt-1">
                {errors.notes.message}
              </p>
            )}
          </div>
        </div>

        {/* ================= Submit ================= */}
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
                ? isEdit
                  ? t("accounts.form.updating")
                  : t("accounts.form.creating")
                : isEdit
                  ? t("accounts.form.titleUpdate")
                  : t("accounts.form.titleCreate")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateAccount;