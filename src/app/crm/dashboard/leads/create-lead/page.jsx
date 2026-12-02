"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  useCreateLeadMutation,
  useLazyDuplicateLeadsQuery,
  useLeadByIdQuery,
  useLeadSourcesQuery,
  useLeadStatusQuery,
  useUpdateLeadMutation,
} from "@/features/api/leadApi";
import { useReferringDoctorsQuery } from "@/features/api/referringDoctorApi";
import { useInsuranceProvidersQuery } from "@/features/api/insuranceProviderApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import PhoneInput from "@/components/formbuilder/PhoneInput";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { setCountry, setState } from "@/features/slices/geoLocationSlice";
import { Country, State, City } from "country-state-city";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const splitPhoneNumber = (fullNumber, countryCodes) => {
  if (!fullNumber) {
    return {
      code: "",
      number: "",
    };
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
    number: fullNumber
      .replace(matchedCode.value, "")
      .replace(/[^0-9]/g, "")
      .slice(-10),
  };
};

const zipRules = {
  IN: { min: 6, max: 6 }, // India
  SA: { min: 5, max: 5 }, // Saudi Arabia
  US: { min: 5, max: 5 }, // USA (basic)
};

const CreateLead = () => {
  const t = useT("crm");
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const leadId = searchParams.get("leadId");
  const isEdit = !!leadId;
  const [includeExternalDoctor, setIncludeExternalDoctor] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateData, setDuplicateData] = useState([]);

  const { selectedCountry, selectedState } = useSelector(
    (state) => state.geoLocation
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      leadType: "",
      gender: "",
      dob: "",
      age: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      mobile: "",
      complaint: "",
      specialty: "",
      treatmentValue: "",
      referringDoctor: "",
      insuranceProvider: "",
      policyNumber: "",
      nationality: "",
      language: "",
      companyName: "",
      industry: "",
      leadStatus: "",
      leadStatusColor: "",
      leadSource: "",
      lifecycle: "",
      score: "",
      address: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      zip: "",
      country: "",
      jobTitle: "",
      website: "",
      notes: "",
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const { data: leadData, isLoading } = useLeadByIdQuery(
    { id: leadId },
    { skip: !leadId }
  );
  const [triggerDuplicateCheck, { data: duplicateLeads }] =
    useLazyDuplicateLeadsQuery();
  const { data: leadSouce } = useLeadSourcesQuery();
  const { data: leadStatus } = useLeadStatusQuery();
  const { data: referringDoctor } = useReferringDoctorsQuery();
  const { data: insuranceProvider } = useInsuranceProvidersQuery();
  // his doctor
  const { data: hisDoctors } = useDoctorsQuery();
  const hisDoctorOptions = (hisDoctors?.data || []).map((item) => ({
    label: item.providerName,
    value: item.id,
  }));

  useEffect(() => {
    if (isEdit && leadData?.data) {
      const d = leadData.data;

      if (d.country) dispatch(setCountry(d.country));
      if (d.state) dispatch(setState(d.state));

      const phoneSplit = splitPhoneNumber(d.phone, countryCodes);

      const mobileSplit = splitPhoneNumber(d.mobile, countryCodes);
      reset({
        ...d,
        phoneCountryCode: phoneSplit.code || "",
        phone: phoneSplit.number,

        mobileCountryCode: mobileSplit.code || "",
        mobile: mobileSplit.number,
        // map API field names back to form field names
        dob: d.dateOfBirth ? d.dateOfBirth.split("T")[0] : "",
        complaint: d.chiefComplaint || "",
        specialty: d.specialtyInterest || "",
        treatmentValue: d.estimatedTreatmentValue || "",
        referringDoctor: d.referringDoctorId || "",
        insuranceProvider: d.insuranceProviderId || "",
        policyNumber: d.insurancePolicyNumber || "",
        language: d.preferredLanguage || "",
        leadStatus: d.leadStatusId || "",
        leadSource: d.leadSourceId || "",
        lifecycle: d.lifecycleStage || "",
        score: d.leadScore || "",
        zip: d.postalCode || "",
        notes: d.description || "",
      });
    }
  }, [leadData, reset]);

  const sourceList = leadSouce?.data || [];
  const statusList = leadStatus?.data || [];
  const referringDoctorList = referringDoctor?.data || [];
  const providerList = insuranceProvider?.data || [];

  const [createLead, { isLoading: isLeadCreating }] = useCreateLeadMutation();
  const [updateLead, { isLoading: isLeadUpdating }] = useUpdateLeadMutation();

  const leadSourceOptions = sourceList.map((item) => ({
    label: item.sourceName,
    value: item.id,
  }));

  const countryOptions = Country.getAllCountries().map((c) => ({
    label: c.name,
    value: c.name, // iso2 equivalent in this package
  }));

  const stateOptions = selectedCountry
    ? (() => {
        // reverse-lookup iso code from the saved country name
        const iso = Country.getAllCountries().find(
          (c) => c.name === selectedCountry
        )?.isoCode;
        return iso
          ? State.getStatesOfCountry(iso).map((s) => ({
              label: s.name,
              value: s.name, // saves name ✅
            }))
          : [];
      })()
    : [];

  const cityOptions =
    selectedCountry && selectedState
      ? (() => {
          // reverse-lookup both iso codes
          const countryIso = Country.getAllCountries().find(
            (c) => c.name === selectedCountry
          )?.isoCode;
          const stateIso = countryIso
            ? State.getStatesOfCountry(countryIso).find(
                (s) => s.name === selectedState
              )?.isoCode
            : null;
          return countryIso && stateIso
            ? City.getCitiesOfState(countryIso, stateIso).map((c) => ({
                label: c.name,
                value: c.name,
              }))
            : [];
        })()
      : [];

  const leadStatusOptions = [...(statusList || [])]
    .sort((a, b) => a.statusOrder - b.statusOrder)
    .filter((s) => s.isActive)
    .map((item) => ({
      label: item.statusName,
      value: item.id,
    }));

  const referringDoctorOptions = referringDoctorList.map((item) => ({
    label: item.name,
    value: item.id,
  }));

  const insuranceProviderOptions = providerList.map((item) => ({
    label: item.providerName,
    value: item.id,
  }));

  const countryCodes = [
    { label: "🇮🇳 +91 (India)", value: "+91" },
    { label: "🇸🇦 +966 (Saudi Arabia)", value: "+966" },
    { label: "🇺🇸 +1 (USA)", value: "+1" },
    { label: "🇬🇧 +44 (UK)", value: "+44" },
  ];

  // Option values stay English (sent to the API); only the displayed label is translated.
  const enumOptions = (group, values) =>
    values.map((value) => ({
      label: t(`leadsA.create.options.${group}.${keySlug(value)}`, {
        defaultValue: value,
      }),
      value,
    }));

  const leadTypeOptions = enumOptions("leadType", [
    "Patient",
    "Corporate",
    "Medical Tourism",
    "Referral Partner",
    "Insurance",
    "Empanelment",
  ]);

  const lifeCycleOptions = enumOptions("lifecycle", [
    "Enquiry",
    "Scheduled",
    "Consulted",
    "Proposed",
    "Admitted",
    "Treated",
    "Cancelled",
    "NoShow",
    "Lost",
  ]);

  const genderOptions = enumOptions("gender", ["Male", "Female", "Other"]);
  const languageOptions = enumOptions("language", [
    "English",
    "Arabic",
    "Hindi",
  ]);
  const industryOptions = enumOptions("industry", [
    "Healthcare",
    "Finance",
    "Technology",
    "Manufacturing",
  ]);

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

  const dob = watch("dob");

  useEffect(() => {
    if (!dob) return;

    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    setValue("age", age);
  }, [dob, setValue]);

  const handleDuplicateCheck = async () => {
    const email = watch("email");
    const phone = watch("phone") || watch("mobile");

    if (!email && !phone) return;

    try {
      const res = await triggerDuplicateCheck({ email, phone }).unwrap();

      if (res?.data?.length > 0) {
        setDuplicateData(res.data);
        setShowDuplicateModal(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const onSubmit = async (data) => {
    const user = getUserData();
    const now = new Date().toISOString();

    // Resolve names from selected IDs
    const selectedStatus = statusList.find((s) => s.id === data.leadStatus);
    const selectedSource = sourceList.find((s) => s.id === data.leadSource);
    const selectedDoctor = referringDoctorList.find(
      (d) => d.id === data.referringDoctor
    );
    const selectedProvider = providerList.find(
      (p) => p.id === data.insuranceProvider
    );

    const fullPhone =
      data.phoneCountryCode && data.phone
        ? `${data.phoneCountryCode}${data.phone}`
        : "";

    const fullMobile =
      data.mobileCountryCode && data.mobile
        ? `${data.mobileCountryCode}${data.mobile}`
        : "";

    const basePayload = {
      tenantId: user.tenantId,
      entityId: user.entityId,
      ownerId: user.ownerId,
      ownerName: user.ownerName,

      leadSourceId: data.leadSource || null,
      leadSourceName: selectedSource?.sourceName || "",
      leadStatusId: data.leadStatus || null,
      leadStatusName: selectedStatus?.statusName || "",
      leadStatusColor: data.leadStatusColor || "",

      leadType: data.leadType || "",
      gender: data.gender || "",
      dateOfBirth: data.dob ? new Date(data.dob).toISOString() : null,
      chiefComplaint: data.complaint || "",
      specialtyInterest: data.specialty || "",

      referringDoctorId: data.referringDoctor || null,
      referringDoctorName: selectedDoctor?.name || "",
      insuranceProviderId: data.insuranceProvider || null,
      insuranceProviderName: selectedProvider?.providerName || "",
      insurancePolicyNumber: data.policyNumber || "",

      nationality: data.nationality || "",
      preferredLanguage: data.language || "",
      estimatedTreatmentValue: parseFloat(data.treatmentValue) || 0,

      firstName: data.firstName || "",
      lastName: data.lastName || "",
      jobTitle: data.jobTitle || "",
      email: data.email || "",
      // phone: data.phone || "",
      phone: fullPhone || "",
      // mobile: data.mobile || "",
      mobile: fullMobile,
      companyName: data.companyName || "",
      website: data.website || "",
      industry: data.industry || "",

      addressLine1: data.addressLine1 || "",
      addressLine2: data.addressLine2 || "",
      city: data.city || "",
      state: data.state || "",
      postalCode: data.zip || "",
      country: data.country || "",

      leadScore: parseInt(data.score) || 0,
      lifecycleStage: data.lifecycle || "",
      description: data.notes || "",
      isActive: data.isActive !== false,
      isDelete: false,
    };

    try {
      if (isEdit) {
        const existing = leadData?.data || {};
        await updateLead({
          ...basePayload,
          id: leadId,
          createdOn: existing.createdOn,
          createdBy: existing.createdBy,
          modifyOn: now,
          modifyBy: user.userId,
        }).unwrap();
      } else {
        await createLead({
          ...basePayload,
          createdOn: now,
          createdBy: user.userId,
        }).unwrap();
      }
      // router.push("/crm/dashboard/leads");
      router.back();
    } catch (err) {
      console.error(err);
    }
  };

  const mergedDoctorOptions = includeExternalDoctor
    ? [...referringDoctorOptions, ...hisDoctorOptions]
    : referringDoctorOptions;

  if (isEdit && isLoading)
    return <div className="p-4">{t("common.loading")}</div>;

  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => router.back()}
          className="text-md text-gray-600 cursor-pointer flex items-center gap-1"
        >
          <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />{" "}
          {t("common.back")}
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">
        {isEdit ? t("leadsA.create.title.update") : t("leadsA.create.title.create")}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-2 border-[#648096] rounded-lg  space-y-3"
      >
        {/* ================= Patient Info ================= */}

        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.patientInfo")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            <CustomSelect
              label={t("leadsA.create.fields.leadType")}
              name="leadType"
              register={register}
              setValue={setValue}
              value={watch("leadType")}
              options={leadTypeOptions}
              required
              error={errors.leadType}
            />

            <CustomSelect
              label={t("leadsA.create.fields.gender")}
              name="gender"
              register={register}
              setValue={setValue}
              value={watch("gender")}
              options={genderOptions}
              required
              error={errors.gender}
            />

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.dob")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                {...register("dob", {
                  required: t("leadsA.create.errors.dobRequired"),
                })}
              />
              {errors.dob && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.dob.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.age")}
              </label>
              <Input
                type="number"
                placeholder={t("leadsA.create.placeholders.age")}
                {...register("age")}
                readOnly
              />
            </div>
          </div>
        </div>

        <hr />

        {/* ================= Contact Info ================= */}

        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.contactInfo")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.firstName")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.firstName")}
                {...register("firstName", {
                  required: t("leadsA.create.errors.firstNameRequired"),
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
                {t("leadsA.create.fields.lastName")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.lastName")}
                {...register("lastName")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.email")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.email")}
                type="email"
                {...register("email", {
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: t("leadsA.create.errors.emailInvalid"),
                  },
                  onBlur: handleDuplicateCheck, // 👈 keep this here (important)
                })}
              />

              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* <div>
                            <label className="text-sm font-medium">Phone</label>
                            <Input placeholder="+966" {...register("phone", {
                                pattern: {
                                    value: /^[0-9]{10}$/,
                                    message: "Phone number must be exactly 10 digits",
                                },
                            })} onBlur={handleDuplicateCheck} onInput={(e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                            }} />
                            {errors.phone && (
                                <p className="text-red-500 text-sm mt-1">
                                    {errors.phone.message}
                                </p>
                            )}
                        </div> */}
            <PhoneInput
              label={t("leadsA.create.fields.phone")}
              name="phone"
              codeName="phoneCountryCode"
              register={register}
              setValue={setValue}
              watch={watch}
              error={errors.phone}
              // onBlur={handleDuplicateCheck}
              onBlur={!isEdit ? handleDuplicateCheck : undefined}
            />

            {/* <div>
                            <label className="text-sm font-medium">Mobile <span className="text-red-500">*</span></label>
                            <Input placeholder="+966"
                                onInput={(e) => {
                                    e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                                }}
                                {...register("mobile", {
                                    required: "Mobile number is required",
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
              label={t("leadsA.create.fields.mobile")}
              name="mobile"
              codeName="mobileCountryCode"
              register={register}
              setValue={setValue}
              watch={watch}
              required
              error={errors.mobile}
            />

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.jobTitle")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.jobTitle")}
                {...register("jobTitle")}
              />
            </div>

            {/* <div>
                            <label className="text-sm font-medium">Website</label>
                            <Input placeholder="https://example.com" {...register("website")} />
                        </div> */}
            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.website")}
              </label>

              <Input
                placeholder="https://example.com"
                {...register("website", {
                  pattern: {
                    value: /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/,
                    message: t("leadsA.create.errors.websiteInvalid"),
                  },
                })}
              />

              {errors.website && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.website.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <hr />

        {/* ================= Clinical Info ================= */}

        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.clinicalInfo")}
          </h2>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.chiefComplaint")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.enter")}
                {...register("complaint")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.specialtyInterest")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.enter")}
                {...register("specialty")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.estTreatmentValue")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.enter")}
                {...register("treatmentValue", {
                  pattern: {
                    value: /^\d+(\.\d{1,2})?$/,
                    message: t("leadsA.create.errors.amountInvalid"),
                  },
                })}
                onInput={(e) => {
                  let value = e.target.value;

                  // remove everything except numbers and dot
                  value = value.replace(/[^0-9.]/g, "");

                  // allow only one dot
                  const parts = value.split(".");
                  if (parts.length > 2) {
                    value = parts[0] + "." + parts[1];
                  }

                  // limit to 2 decimal places
                  if (parts[1]) {
                    value = parts[0] + "." + parts[1].slice(0, 2);
                  }

                  e.target.value = value;
                }}
              />
              {errors.treatmentValue && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.treatmentValue.message}
                </p>
              )}
            </div>
          </div>
        </div>
        <hr />

        {/* ================= Referral & Insurance ================= */}

        <div className="p-6">
          <h2 className="font-semibold text-lg mb-4 border-b pb-2">
            {t("leadsA.create.sections.referralInsurance")}
          </h2>
          {/* Checkbox */}
          <div className="flex items-center gap-2 mb-4">
            <input
              id="externalDoctorCheckbox"
              type="checkbox"
              checked={includeExternalDoctor}
              onChange={(e) => setIncludeExternalDoctor(e.target.checked)}
              className="w-4 h-4 accent-red-500 cursor-pointer"
            />
            <label
              htmlFor="externalDoctorCheckbox"
              className="text-sm cursor-pointer"
            >
              {t("leadsA.create.includeExternalDoctors")}
            </label>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <CustomSelect
              label={t("leadsA.create.fields.referringDoctor")}
              name="referringDoctor"
              register={register}
              setValue={setValue}
              value={watch("referringDoctor")}
              options={mergedDoctorOptions}
            />

            <CustomSelect
              label={t("leadsA.create.fields.insuranceProvider")}
              name="insuranceProvider"
              register={register}
              setValue={setValue}
              value={watch("insuranceProvider")}
              options={insuranceProviderOptions}
            />

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.policyNumber")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.enter")}
                {...register("policyNumber")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.nationality")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.enter")}
                {...register("nationality")}
              />
            </div>

            <CustomSelect
              label={t("leadsA.create.fields.language")}
              name="language"
              register={register}
              setValue={setValue}
              value={watch("language")}
              options={languageOptions}
            />
          </div>
        </div>

        {/* ================= Corporate Info ================= */}
        <hr />
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.corporateInfo")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.companyName")}
              </label>
              <Input
                placeholder={t("leadsA.create.placeholders.companyName")}
                {...register("companyName")}
              />
            </div>

            <CustomSelect
              label={t("leadsA.create.fields.industry")}
              name="industry"
              register={register}
              setValue={setValue}
              value={watch("industry")}
              options={industryOptions}
            />
          </div>
        </div>

        {/* ================= Lead Classification ================= */}
        <hr />
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.leadClassification")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            <CustomSelect
              label={t("leadsA.create.fields.leadStatus")}
              name="leadStatus"
              register={register}
              setValue={setValue}
              value={watch("leadStatus")}
              options={leadStatusOptions}
              required
              error={errors.leadStatus}
            />

            <CustomSelect
              label={t("leadsA.create.fields.leadSource")}
              name="leadSource"
              register={register}
              setValue={setValue}
              value={watch("leadSource")}
              options={leadSourceOptions}
              required
              error={errors.leadSource}
            />

            <CustomSelect
              label={t("leadsA.create.fields.lifecycle")}
              name="lifecycle"
              register={register}
              setValue={setValue}
              value={watch("lifecycle")}
              options={lifeCycleOptions}
            />

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.score")}
              </label>

              <Input
                placeholder={t("leadsA.create.placeholders.score")}
                {...register("score", {
                  validate: (value) => {
                    if (value === "" || value === null) return true;

                    const num = Number(value);

                    if (isNaN(num)) return t("leadsA.create.errors.scoreNumeric");
                    if (num < 0 || num > 100)
                      return t("leadsA.create.errors.scoreRange");

                    return true;
                  },
                })}
                onInput={(e) => {
                  let value = e.target.value;

                  value = value.replace(/[^0-9]/g, "");
                  value = value.replace(/^0+(?=\d)/, "");

                  if (Number(value) > 100) {
                    value = "100";
                  }

                  e.target.value = value;
                }}
              />

              {errors.score && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.score.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.statusColor")}
              </label>

              <div className="flex items-center gap-2">
                {/* Color Picker */}
                <input
                  type="color"
                  value={watch("leadStatusColor") || "#000000"}
                  onChange={(e) => setValue("leadStatusColor", e.target.value)}
                  className="w-10 h-9 rounded border border-gray-200 cursor-pointer p-0.5"
                />

                {/* Text Input */}
                <Input
                  placeholder="#000000"
                  value={watch("leadStatusColor") || ""}
                  onChange={(e) => setValue("leadStatusColor", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= Address ================= */}
        <hr />
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.address")}
          </h2>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.addressLine1")}
              </label>
              <Input
                placeholder={t("leadsA.create.fields.addressLine1")}
                {...register("addressLine1")}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.addressLine2")}
              </label>
              <Input
                placeholder={t("leadsA.create.fields.addressLine2")}
                {...register("addressLine2")}
              />
            </div>

            <div>
              {/* <label className="text-sm font-medium">Country</label>
                            <Input placeholder="Country" {...register("country")} /> */}
              <CustomSelect
                label={t("leadsA.create.fields.country")}
                name="country"
                register={register}
                setValue={setValue}
                value={watch("country")}
                options={countryOptions}
                onChange={(val) => {
                  setValue("country", val);
                  setValue("state", "");
                  setValue("city", "");
                  dispatch(setCountry(val));
                }}
              />
            </div>

            <div>
              {/* <label className="text-sm font-medium">State</label>
                            <Input placeholder="State" {...register("state")} /> */}
              <CustomSelect
                label={t("leadsA.create.fields.state")}
                name="state"
                register={register}
                setValue={setValue}
                value={watch("state")}
                options={stateOptions}
                onChange={(val) => {
                  setValue("state", val);
                  setValue("city", "");
                  dispatch(setState(val));
                }}
              />
            </div>

            <div>
              {/* <label className="text-sm font-medium">City</label>
                            <Input placeholder="City" {...register("city")} /> */}
              <CustomSelect
                label={t("leadsA.create.fields.city")}
                name="city"
                register={register}
                setValue={setValue}
                value={watch("city")}
                options={cityOptions}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                {t("leadsA.create.fields.zip")}
              </label>
              <Input
                placeholder={t("leadsA.create.fields.zip")}
                {...register("zip", {
                  pattern: {
                    value: /^[0-9]{5,6}$/,
                    message: t("leadsA.create.errors.zipInvalid"),
                  },
                })}
                onInput={(e) => {
                  e.target.value = e.target.value
                    .replace(/[^0-9]/g, "")
                    .slice(0, 6);
                }}
              />
              {errors.zip && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.zip.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ================= Description ================= */}
        <hr />
        <div className="p-6">
          <h2 className="font-semibold text-lg mb-6 border-b pb-2">
            {t("leadsA.create.sections.description")}
          </h2>

          <div>
            <label className="text-sm font-medium">
              {t("leadsA.create.fields.notes")}
            </label>
            <textarea
              rows={4}
              placeholder={t("leadsA.create.placeholders.notes")}
              className="w-full border rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-1 focus:ring-[#648096] border-gray-400 focus:border-[#446986]"
              {...register("notes", {
                maxLength: {
                  value: 1000,
                  message: t("leadsA.create.errors.notesMax"),
                },
              })}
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
        <div className="flex items-center justify-center p-6 ">
          <div className="flex gap-4">
            <Button
              variant={"outline"}
              type="button"
              onClick={() => router.back()}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant={"danger"}
              type="submit"
              disabled={isLeadCreating || isLeadUpdating}
            >
              {isLeadCreating || isLeadUpdating
                ? t("common.saving")
                : isEdit
                ? t("leadsA.create.title.update")
                : t("leadsA.create.title.create")}
            </Button>
          </div>
        </div>
        {showDuplicateModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl w-130 border border-yellow-200">
              {/* Header */}
              <div className="flex items-center gap-3 px-6 py-4 border-b bg-yellow-50 rounded-t-xl">
                <div className="bg-yellow-100 p-2 rounded-full">
                  <AlertTriangle className="text-yellow-600" size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-yellow-700">
                    {t("leadsA.create.duplicate.title")}
                  </h2>
                  <p className="text-sm text-yellow-600">
                    {t("leadsA.create.duplicate.subtitle")}
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="p-5">
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm p-3 rounded-md mb-4">
                  {t("leadsA.create.duplicate.notice")}
                </div>

                <div className="space-y-3 max-h-[260px] overflow-auto pe-1">
                  {duplicateData.map((lead) => (
                    <div
                      key={lead.id}
                      className="border border-gray-200 hover:border-yellow-400 transition rounded-lg p-3 flex justify-between items-center bg-white shadow-sm"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {lead.fullName}
                        </p>

                        <p className="text-sm text-gray-500">
                          <bdi>{lead.email}</bdi>
                        </p>

                        <p className="text-sm text-gray-500">
                          <bdi>{lead.phone}</bdi>
                        </p>
                      </div>

                      <Button
                        variant="outline"
                        className=""
                        onClick={() =>
                          router.push(`/crm/dashboard/leads/${lead.id}`)
                        }
                      >
                        {t("common.view")}
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-end gap-3 mt-6">
                  <Button
                    variant="outline"
                    className="border-gray-300"
                    onClick={() => setShowDuplicateModal(false)}
                  >
                    {t("common.cancel")}
                  </Button>

                  <Button
                    variant={"danger"}
                    className=" text-white"
                    onClick={() => setShowDuplicateModal(false)}
                  >
                    {t("leadsA.create.duplicate.createAnyway")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CreateLead;
