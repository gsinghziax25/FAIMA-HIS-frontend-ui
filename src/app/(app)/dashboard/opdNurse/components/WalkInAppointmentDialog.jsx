"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";

import {
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

import Select from "@/components/ui/Select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { usePatientList } from "@/hooks/usePatientList";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
import { usePatientPostMutation } from "@/features/api/patientApi";
import { getAuthContext } from "@/hooks/useAuth";
import { useCountryList } from "@/hooks/useAsyncOptions/useCountryList";
import { useResidenceQuery } from "@/features/api/geoApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useDoctorBySubServiceIdQuery } from "@/features/api/doctorApi";
import { useGetAppointmentTypeMasterQuery } from "@/features/api/opdMasterApi";
import { useT } from "@/lib/i18n/useT";
import {
  useServiceMasterBySpecialityIdQuery,
  useSubServiceByServiceIdQuery,
} from "@/features/api/serviceMaster";

// Use your actual doctor/provider hook here.
// Example:
// import { useDoctorList } from "@/hooks/useAsyncOptions/useDoctorList";

const WalkInAppointmentDialog = ({
  onSubmit,
  isSubmitting = false,
  appointmentsData,
  initialPatient = null, // optional patient DTO to preselect (post-registration "Create walk-in visit")
}) => {
  const t = useT("opd");
  const patientList = usePatientList();
  const specialityList = useSpecialityList();
  const countryList = useCountryList();

  const [patientSearch, setPatientSearch] = useState("");
  const [patientHasNoResult, setPatientHasNoResult] = useState(false);
  const [showCreatePatient, setShowCreatePatient] = useState(false);

  const [createPatient, { isLoading: creatingPatient }] =
    usePatientPostMutation();
  const { data: residences } = useResidenceQuery();

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patientId: initialPatient?.id ?? "",
      providerId: "",
      departmentId: "",
      serviceId: "",
      subServiceId: "",
      appointmentTypeId: "",
      reasonForVisit: "",

      // New patient fields
      "newPatient.firstName": "",
      "newPatient.lastName": "",
      "newPatient.dob": "",
      "newPatient.gender": "",
      "newPatient.phone": "",
      "newPatient.nationalityId": "",
      "newPatient.nationalIdOrPassport": "",
      "newPatient.residencyId": "",
    },
  });

  // The preselected patient can arrive after the dialog mounted (it is fetched by id), and useForm only reads
  // defaultValues once, so apply it when it shows up.
  useEffect(() => {
    if (initialPatient?.id) setValue("patientId", initialPatient.id);
  }, [initialPatient, setValue]);

  const selectedDepartmentId = watch("departmentId");
  const selectedServiceId = watch("serviceId");
  const selectedSubServiceId = watch("subServiceId");
  const { currentData: departmentServices } =
    useServiceMasterBySpecialityIdQuery(selectedDepartmentId, {
      skip: !selectedDepartmentId,
    });
  const { currentData: serviceSubServices } = useSubServiceByServiceIdQuery(
    selectedServiceId,
    { skip: !selectedServiceId }
  );
  const serviceOptions = (departmentServices?.data ?? departmentServices ?? [])
    .filter((item) => item.isActive !== false && !item.isDelete)
    .map((item) => ({ value: item.id, label: item.serviceName || item.name }));
  const subServiceOptions = (
    serviceSubServices?.data ??
    serviceSubServices ??
    []
  )
    .filter((item) => item.isActive !== false && !item.isDelete)
    .map((item) => ({
      value: item.id,
      label: item.subServiceName || item.name,
    }));

  const onlyServiceId =
    serviceOptions.length === 1 ? serviceOptions[0].value : "";

  const onlySubServiceId =
    subServiceOptions.length === 1 ? subServiceOptions[0].value : "";

  useEffect(() => {
    if (onlyServiceId)
      setValue("serviceId", onlyServiceId, { shouldValidate: true });
  }, [onlyServiceId, setValue]);

  useEffect(() => {
    if (onlySubServiceId)
      setValue("subServiceId", onlySubServiceId, { shouldValidate: true });
  }, [onlySubServiceId, setValue]);
  const { userId, tenantId, entityId } = getAuthContext();
  const { currentData: doctorsBySubService, isFetching: isLoadingDoctors } =
    useDoctorBySubServiceIdQuery(
      { subServiceId: selectedSubServiceId },
      { skip: !selectedSubServiceId }
    );

  useEffect(() => {
    setValue("providerId", "");
  }, [selectedSubServiceId, setValue]);

  const { data: appointmentType } = useGetAppointmentTypeMasterQuery();

  const providerOptions = (
    selectedSubServiceId ? doctorsBySubService?.data ?? [] : []
  )
    .filter((provider) => provider.isActive !== false && !provider.isDelete)
    .map((provider) => ({
      value: provider.id,
      label: provider.providerName,
    }));

  const appointmentTypeOptions =
    appointmentType?.data
      ?.filter((item) => item.isActive)
      .map((app) => ({
        value: app.id,
        label: app?.name,
      })) || [];

  const residenceOptions =
    residences?.data
      ?.filter(
        (residence) =>
          residence.isActive === true && residence.isDelete === false
      )
      .map((residence) => ({
        label: residence.residencyDisplayName,
        value: residence.id,
      })) || [];

  /**
   * ---------------------------------------------------------
   * Patient async loader
   * ---------------------------------------------------------
   */
  const loadPatients = useCallback(
    async (search, page) => {
      const result = await patientList(search, page);

      const options = result?.options ?? [];

      setPatientSearch(search);
      setPatientHasNoResult(search.trim().length >= 2 && options.length === 0);

      return {
        options,
        hasMore: result?.hasMore ?? false,
      };
    },
    [patientList]
  );

  /**
   * ---------------------------------------------------------
   * Speciality async loader
   * ---------------------------------------------------------
   *
   * Your existing useSpecialityList should return:
   *
   * {
   *   options: [...],
   *   hasMore: true/false
   * }
   */
  const loadSpecialities = useCallback(
    async (search, page) => {
      const result = await specialityList(search, page);

      return {
        options: result?.options ?? [],
        hasMore: result?.hasMore ?? false,
      };
    },
    [specialityList]
  );

  /**
   * ---------------------------------------------------------
   * Create Patient
   * ---------------------------------------------------------
   */
  const handleCreatePatient = async (data) => {
    try {
      const genderMap = {
        male: 0,
        female: 1,
        other: 2,
      };

      const formData = new FormData();

      formData.append("PatientName", data.firstName.trim());
      formData.append("PatientLastName", data.lastName?.trim() ?? "");
      formData.append("DOB", data.dob);
      //   formData.append("Age", "0");
      formData.append("Gender", String(genderMap[data.gender] ?? 2));
      formData.append("ContactNumber", data.phone.trim());

      formData.append("NationalityId", data.nationalityId ?? "");

      formData.append(
        "NationalIdOrPassport",
        data.nationalIdOrPassport?.trim() ?? ""
      );

      formData.append("ResidencyId", data.residencyId ?? "");

      formData.append("TenantId", tenantId ?? "");
      formData.append("EntityId", entityId ?? "");
      formData.append("IsActive", "true");
      formData.append("IsDelete", "false");
      formData.append("CreatedBy", userId ?? "");
      formData.append("CreatedOn", new Date().toISOString());

      const result = await createPatient(formData).unwrap();

      if (!result?.success) {
        handleApiError({
          data: {
            message: result?.message,
          },
        });

        return;
      }

      // Success
      handleApiSuccess({
        en: result?.message || t("walkIn.newPatient.created"),
        ar: t("walkIn.newPatient.created"),
      });

      const createdPatient = result?.data ?? result;

      const patientId = createdPatient?.id ?? createdPatient?.patientId;

      if (!patientId) {
        throw new Error("Patient was created but patient ID was not returned.");
      }

      /**
       * Auto-select newly created patient
       */
      setValue("patientId", patientId, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setShowCreatePatient(false);
      setPatientHasNoResult(false);

      return patientId;
    } catch (error) {
      console.error("Create patient failed:", error);

      throw error;
    }
  };

  /**
   * ---------------------------------------------------------
   * Form submit
   * ---------------------------------------------------------
   */
  const submitWalkInAppointment = (formData) => {
    const payload = {
      patientId: formData.patientId,
      providerId: formData.providerId,
      departmentId: formData.departmentId,
      appointmentTypeId: formData.appointmentTypeId,
      reasonForVisit: formData.reasonForVisit.trim(),
      serviceId: formData.serviceId,
      subServiceId: formData.subServiceId,
    };

    onSubmit?.(payload);
  };

  const handleCancel = () => {
    reset({
      patientId: "",
      providerId: "",
      departmentId: "",
      serviceId: "",
      subServiceId: "",
      appointmentTypeId: "",
      reasonForVisit: "",

      "newPatient.firstName": "",
      "newPatient.lastName": "",
      "newPatient.dob": "",
      "newPatient.gender": "",
      "newPatient.phone": "",
      "newPatient.nationalityId": "",
      "newPatient.nationalIdOrPassport": "",
      "newPatient.residencyId": "",
    });

    // Reset your local states too
    setPatientSearch("");
    setPatientHasNoResult(false);
    setShowCreatePatient(false);
  };

  return (
    <DialogContent className="w-[calc(100%-2rem)] max-w-3xl max-h-[90vh] overflow-hidden p-0">
      <form
        onSubmit={handleSubmit(submitWalkInAppointment)}
        className="flex max-h-[90vh] flex-col"
      >
        {/* =====================================================
            HEADER
        ====================================================== */}
        <DialogHeader className="shrink-0 bg-primary px-6 py-5">
          <DialogTitle className="text-lg font-semibold text-white">
            {t("walkIn.title")}
          </DialogTitle>

          <DialogDescription className="text-sm text-gray-200">
            {t("walkIn.description")}
          </DialogDescription>
        </DialogHeader>

        {/* =====================================================
            BODY
        ====================================================== */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-6">
            {/* =================================================
                PATIENT SECTION
            ================================================== */}
            <section>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900">
                  {t("walkIn.patient.title")}
                </h3>

                <p className="text-xs text-gray-500">
                  {t("walkIn.patient.hint")}
                </p>
              </div>

              <Controller
                name="patientId"
                control={control}
                rules={{
                  required: t("walkIn.patient.required"),
                }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                      setShowCreatePatient(false);
                      setPatientHasNoResult(false);
                    }}
                    loadOptions={loadPatients}
                    defaultOptions={initialPatient ? [initialPatient] : []}
                    placeholder={t("walkIn.patient.placeholder")}
                    searchPlaceholder={t("walkIn.patient.searchPlaceholder")}
                    getOptionLabel={(patient) =>
                      `${patient?.patientName ?? ""} ${
                        patient?.patientLastName ?? ""
                      }${
                        patient?.contactNumber
                          ? ` — ${patient.contactNumber}`
                          : ""
                      }`
                    }
                    getOptionValue={(patient) => patient?.id}
                    searchable
                    debounceMs={350}
                    noResultsText={
                      patientSearch.trim().length < 2
                        ? t("walkIn.patient.typeMore")
                        : t("walkIn.patient.notFound")
                    }
                    error={errors.patientId}
                  />
                )}
              />

              {/* Create patient action */}
              {patientHasNoResult && !showCreatePatient && (
                <div className="mt-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-amber-800">
                      {t("walkIn.patient.notFound")}
                    </p>

                    <p className="mt-0.5 text-xs text-amber-700">
                      {t("walkIn.patient.createPrompt")}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => setShowCreatePatient(true)}
                  >
                    {t("walkIn.patient.createButton")}
                  </Button>
                </div>
              )}

              {/* =================================================
                  CREATE PATIENT FORM
              ================================================== */}
              {showCreatePatient && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">
                        {t("walkIn.newPatient.title")}
                      </h4>

                      <p className="text-xs text-gray-500">
                        {t("walkIn.newPatient.hint")}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowCreatePatient(false)}
                      className="text-xs font-medium text-gray-500 hover:text-gray-900"
                    >
                      {t("common.cancel")}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.firstName")}
                        <span className="ms-1 text-red-500">*</span>
                      </label>

                      <Input
                        {...register("newPatient.firstName", {
                          required: t("walkIn.newPatient.firstNameRequired"),
                        })}
                        placeholder={t(
                          "walkIn.newPatient.firstNamePlaceholder"
                        )}
                      />

                      {errors.newPatient?.firstName && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.newPatient.firstName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.lastName")}
                      </label>

                      <Input
                        {...register("newPatient.lastName")}
                        placeholder={t("walkIn.newPatient.lastNamePlaceholder")}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.dob")}
                        <span className="ms-1 text-red-500">*</span>
                      </label>

                      <Input
                        type="date"
                        max={new Date().toISOString().split("T")[0]}
                        {...register("newPatient.dob", {
                          required: t("walkIn.newPatient.dobRequired"),
                        })}
                      />

                      {errors.newPatient?.dob && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.newPatient.dob.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.gender")}
                        <span className="ms-1 text-red-500">*</span>
                      </label>

                      <select
                        {...register("newPatient.gender", {
                          required: t("walkIn.newPatient.genderRequired"),
                        })}
                        className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
                      >
                        <option value="">
                          {t("walkIn.newPatient.genderSelect")}
                        </option>
                        <option value="male">
                          {t("walkIn.newPatient.genderMale")}
                        </option>
                        <option value="female">
                          {t("walkIn.newPatient.genderFemale")}
                        </option>
                        <option value="other">
                          {t("walkIn.newPatient.genderOther")}
                        </option>
                      </select>

                      {errors.newPatient?.gender && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.newPatient.gender.message}
                        </p>
                      )}
                    </div>

                    <div className="">
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.phone")}
                        <span className="ms-1 text-red-500">*</span>
                      </label>

                      <Input
                        type="tel"
                        {...register("newPatient.phone", {
                          required: t("walkIn.newPatient.phoneRequired"),
                        })}
                        placeholder={t("walkIn.newPatient.phonePlaceholder")}
                      />

                      {errors.newPatient?.phone && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.newPatient.phone.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.nationality")}
                        <span className="ms-1 text-red-500">*</span>
                      </label>
                      <Controller
                        name="newPatient.nationalityId"
                        control={control}
                        rules={{
                          required: t("walkIn.newPatient.nationalityRequired"),
                        }}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onChange={(value) => field.onChange(value)}
                            loadOptions={async (search, page) => {
                              const result = await countryList(search, page);

                              return {
                                options: result?.options ?? [],
                                hasMore: result?.hasMore ?? false,
                              };
                            }}
                            placeholder={t(
                              "walkIn.newPatient.nationalityPlaceholder"
                            )}
                            searchPlaceholder={t(
                              "walkIn.newPatient.countrySearch"
                            )}
                            getOptionLabel={(country) =>
                              country?.name ??
                              country?.countryName ??
                              country?.label ??
                              ""
                            }
                            getOptionValue={(country) => country?.id}
                            searchable
                            debounceMs={300}
                            error={errors.newPatient?.nationalityId}
                          />
                        )}
                      />
                    </div>

                    {/* National ID / Passport */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.nationalId")}
                      </label>

                      <Input
                        {...register("newPatient.nationalIdOrPassport")}
                        placeholder={t(
                          "walkIn.newPatient.nationalIdPlaceholder"
                        )}
                      />

                      {errors.newPatient?.nationalIdOrPassport && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.newPatient.nationalIdOrPassport.message}
                        </p>
                      )}
                    </div>

                    {/* Residency */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        {t("walkIn.newPatient.residency")}
                        <span className="ms-1 text-red-500">*</span>
                      </label>
                      <Controller
                        name="newPatient.residencyId"
                        control={control}
                        rules={{
                          required: t("walkIn.newPatient.residencyRequired"),
                        }}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onChange={(value) => field.onChange(value)}
                            options={residenceOptions}
                            placeholder={t(
                              "walkIn.newPatient.residencyPlaceholder"
                            )}
                            searchPlaceholder={t(
                              "walkIn.newPatient.residencySearch"
                            )}
                            getOptionLabel={(option) => option.label}
                            getOptionValue={(option) => option.value}
                            searchable
                            error={errors.newPatient?.residencyId}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button
                      type="button"
                      variant="danger"
                      disabled={creatingPatient}
                      onClick={async () => {
                        const newPatientData = {
                          firstName: watch("newPatient.firstName"),
                          lastName: watch("newPatient.lastName"),
                          dob: watch("newPatient.dob"),
                          gender: watch("newPatient.gender"),
                          phone: watch("newPatient.phone"),

                          nationalityId: watch("newPatient.nationalityId"),
                          nationalIdOrPassport: watch(
                            "newPatient.nationalIdOrPassport"
                          ),
                          residencyId: watch("newPatient.residencyId"),
                        };

                        try {
                          await handleCreatePatient(newPatientData);
                        } catch {
                          // API error handled above
                        }
                      }}
                    >
                      {creatingPatient
                        ? t("walkIn.newPatient.creating")
                        : t("walkIn.newPatient.createAndSelect")}
                    </Button>
                  </div>
                </div>
              )}
            </section>

            {/* Appointment Type */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium">
                  {t("walkIn.appointmentType.label")}
                  <span className="ms-1 text-red-500">*</span>
                </label>

                <Controller
                  name="appointmentTypeId"
                  control={control}
                  rules={{
                    required: t("walkIn.appointmentType.required"),
                  }}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      options={appointmentTypeOptions}
                      placeholder={t("walkIn.appointmentType.placeholder")}
                      searchPlaceholder={t("walkIn.appointmentType.search")}
                      searchable
                      error={errors.appointmentTypeId}
                    />
                  )}
                />
              </div>
            </div>

            {/* =================================================
                APPOINTMENT DETAILS
            ================================================== */}
            <section>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900">
                  {t("walkIn.details.title")}
                </h3>

                <p className="text-xs text-gray-500">
                  {t("walkIn.details.hint")}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Speciality */}
                <Controller
                  name="departmentId"
                  control={control}
                  rules={{
                    required: t("walkIn.details.specialityRequired"),
                  }}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      // onChange={(value, option) => {
                      //   field.onChange(value);
                      //   handleSpecialityChange(value, option);
                      // }}

                      onChange={(value) => {
                        setValue("serviceId", "");
                        setValue("subServiceId", "");
                        setValue("departmentId", value, {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        });

                        setValue("providerId", "", {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }}
                      loadOptions={loadSpecialities}
                      placeholder={t("walkIn.details.specialityPlaceholder")}
                      searchPlaceholder={t("walkIn.details.specialitySearch")}
                      getOptionLabel={(item) =>
                        item?.name ??
                        item?.specialityName ??
                        item?.departmentName ??
                        item?.label ??
                        ""
                      }
                      getOptionValue={(item) => item?.id}
                      searchable
                      debounceMs={300}
                      error={errors.departmentId}
                    />
                  )}
                />

                {/* Doctor */}
                <Controller
                  name="serviceId"
                  control={control}
                  rules={{ required: "Please select a service" }}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value);
                        setValue("subServiceId", "");
                        setValue("providerId", "");
                      }}
                      options={serviceOptions}
                      disabled={!selectedDepartmentId}
                      placeholder="Select service"
                      searchable
                      error={errors.serviceId}
                    />
                  )}
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                name="subServiceId"
                control={control}
                rules={{ required: "Please select a sub-service" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                      setValue("providerId", "");
                    }}
                    options={subServiceOptions}
                    disabled={!selectedServiceId}
                    placeholder="Select sub-service"
                    searchable
                    error={errors.subServiceId}
                  />
                )}
              />
              <Controller
                name="providerId"
                control={control}
                rules={{
                  required: t("walkIn.details.doctorRequired"),
                }}
                render={({ field }) => (
                  <Select
                    key={selectedSubServiceId || "no-sub-service"}
                    value={field.value}
                    // onChange={(value) => field.onChange(value)}
                    onChange={(value) =>
                      setValue("providerId", value, {
                        shouldDirty: true,
                        shouldTouch: true,
                        shouldValidate: true,
                      })
                    }
                    options={providerOptions}
                    disabled={!selectedSubServiceId || isLoadingDoctors}
                    loading={isLoadingDoctors}
                    placeholder={
                      selectedSubServiceId
                        ? t("walkIn.details.doctorPlaceholder")
                        : "Select a sub-service first"
                    }
                    searchPlaceholder={t("walkIn.details.doctorSearch")}
                    searchable
                    debounceMs={300}
                    noResultsText={
                      selectedSubServiceId
                        ? t("walkIn.details.doctorNotFound")
                        : "Select a sub-service first"
                    }
                    error={errors.providerId}
                  />
                )}
              />
            </section>

            {/* =================================================
                REASON
            ================================================== */}
            <section>
              <label className="mb-1.5 block text-sm font-medium text-gray-900">
                {t("walkIn.reason.label")}
                <span className="ms-1 text-red-500">*</span>
              </label>

              <textarea
                {...register("reasonForVisit", {
                  required: t("walkIn.reason.required"),
                  minLength: {
                    value: 2,
                    message: t("walkIn.reason.minLength"),
                  },
                })}
                rows={4}
                placeholder={t("walkIn.reason.placeholder")}
                className="w-full resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15"
              />

              {errors.reasonForVisit && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.reasonForVisit.message}
                </p>
              )}
            </section>
          </div>
        </div>

        {/* =====================================================
            FOOTER
        ====================================================== */}
        <DialogFooter className="shrink-0 border-t bg-gray-50 px-6 py-4">
          <DialogClose asChild>
            <Button type="button" variant="outline" onClick={handleCancel}>
              {t("common.cancel")}
            </Button>
          </DialogClose>

          <Button type="submit" variant="danger" disabled={isSubmitting}>
            {isSubmitting
              ? t("walkIn.actions.booking")
              : t("walkIn.actions.submit")}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
};

export default WalkInAppointmentDialog;
