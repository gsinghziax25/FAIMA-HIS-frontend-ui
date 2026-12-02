"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { GoArrowLeft } from "react-icons/go";
import { FiUpload, FiX, FiUser } from "react-icons/fi";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import Select from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useDoctorByIdQuery,
  useDoctorTypeQuery,
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
} from "@/features/api/doctorApi";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import { getStoredUser } from "@/utils/jwt";
import { useT } from "@/lib/i18n/useT";
import {
  buildProviderSchema,
  buildProviderFormData,
  EMPTY_VALUES,
  toFormValues,
  MAX_DOB,
  ALLOWED_IMAGE_TYPES,
} from "./utils";
import Select from "@/components/ui/Select";

const LIST_URL = "/dashboard/doctorCreation";

const EXPERIENCE_RANGES = [
  [0, 5],
  [6, 10],
  [11, 15],
  [16, 20],
  [21, 25],
  [26, 30],
  [31, 35],
  [36, 40],
  [41, 45],
  [46, 50],
];

const LANGUAGES = ["English", "Hindi", "Arabic", "Urdu", "Punjabi"];

const Field = ({ label, required, error, className = "", children }) => (
  <div className={className}>
    {label && (
      <label className="block font-medium mb-2 md:text-sm lg:text-base">
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
    )}
    {children}
    {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
  </div>
);

const ProviderCreation = () => {
  const t = useT("provider");
  const router = useRouter();
  const id = useSearchParams().get("providerId");
  const isEditMode = Boolean(id);
  const fileInputRef = useRef(null);

  const { data: doctorType } = useDoctorTypeQuery();
  const { data: doctorById } = useDoctorByIdQuery({ id }, { skip: !id });
  const { data: speciality } = useSpecialityMasterQuery({
    PageNumber: 1,
    pageSize: 41,
  });
  const [createDoctor, { isLoading: isCreating }] = useCreateDoctorMutation();
  const [updateDoctor, { isLoading: isUpdating }] = useUpdateDoctorMutation();
  const isSaving = isCreating || isUpdating;
  const existing = doctorById?.data;

  const schema = useMemo(() => buildProviderSchema(t), [t]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  // Populate form once the record arrives (replaces the old key-remount trick)
  useEffect(() => {
    if (isEditMode && existing) reset(toFormValues(existing));
  }, [isEditMode, existing, reset]);

  // ---- options ----
  const typeOptions = useMemo(
    () =>
      doctorType?.data
        ?.filter((x) => x.isActive)
        .map((x) => ({ label: x.providerTypeName, value: x.id })) ?? [],
    [doctorType]
  );
  const specialityOptions = useMemo(
    () =>
      speciality?.data
        ?.filter((x) => x.isActive)
        .map((x) => ({ label: x.specialityName, value: x.id })) ?? [],
    [speciality]
  );
  const experienceOptions = useMemo(
    () => [
      ...EXPERIENCE_RANGES.map(([from, to]) => ({
        label: t("doctorCreation.form.experienceRange", { from, to }),
        value: to,
      })),
      {
        label: t("doctorCreation.form.experienceOver", { years: 50 }),
        value: 51,
      },
    ],
    [t]
  );
  const genderOptions = useMemo(
    () => [
      { label: t("doctorCreation.form.genderMale"), value: "male" },
      { label: t("doctorCreation.form.genderFemale"), value: "female" },
    ],
    [t]
  );
  const languageOptions = useMemo(
    () =>
      LANGUAGES.map((l) => ({
        label: t(`doctorCreation.form.languages.${l.toLowerCase()}`, {
          defaultValue: l,
        }),
        value: l,
      })),
    [t]
  );

  // ---- profile image preview ----
  const imageFile = watch("profileImage");
  const previewUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile]
  );
  useEffect(
    () => () => previewUrl && URL.revokeObjectURL(previewUrl),
    [previewUrl]
  );
  const avatarSrc = previewUrl || existing?.profileImageUrl || null;

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    if (file) setValue("profileImage", file, { shouldValidate: true });
    e.target.value = ""; // allow re-selecting same file
  };

  // ---- submit ----
  const onSubmit = async (values) => {
    const user = getStoredUser()?.userData?.user;
    const formData = buildProviderFormData({
      values,
      existing: isEditMode ? existing : null,
      user,
      id: isEditMode ? id : null,
    });

    try {
      if (isEditMode) await updateDoctor({ data: formData }).unwrap();
      else await createDoctor(formData).unwrap();
      router.push(LIST_URL);
    } catch {
      // toast handled in the API layer (transformErrorResponse)
    }
  };
  const selectField = (name, label, options, extra = {}) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Select
          label={label}
          placeholder={t("common.selectField", {
            label,
            defaultValue: "Select {{label}}",
          })}
          required={extra.required ?? true}
          options={options}
          value={field.value}
          onChange={field.onChange}
          error={errors[name]}
          {...extra}
        />
      )}
    />
  );

  // const textField = (name, label, { required = true, ...props } = {}) => (
  //     <Field label={label} required={required} error={errors[name]}>
  //         <Input {...register(name)} aria-invalid={!!errors[name]} {...props} />
  //     </Field>
  // );

  const textField = (
    name,
    label,
    { required = true, placeholder, ...props } = {}
  ) => (
    <Field label={label} required={required} error={errors[name]}>
      <Input
        placeholder={
          placeholder ??
          t("common.enterField", { label, defaultValue: "Enter {{label}}" })
        }
        {...register(name)}
        aria-invalid={!!errors[name]}
        {...props}
      />
    </Field>
  );

  return (
    <div className="p-4 md:p-4 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link
        href={LIST_URL}
        className="my-5 group inline-flex items-center gap-2 duration-300 hover:text-(--primary-red)"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
        {t("common.back")}
      </Link>

      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 border-b border-gray-300">
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("doctorCreation.create.updateTitle")
              : t("doctorCreation.create.createTitle")}
          </CardTitle>
          <CardDescription>
            {t("doctorCreation.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-6"
          >
            {/* Profile image */}
            {/* <div className="flex items-center gap-4">
                            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center">
                                {avatarSrc ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    <FiUser className="h-10 w-10 text-gray-400" />
                                )}
                            </div>
                            <div>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <FiUpload className="me-2" />
                                        {t("doctorCreation.form.profileImage", {
                                            defaultValue: "Upload photo",
                                        })}
                                    </Button>
                                    {imageFile && (
                                        <Button
                                            type="button"
                                            variant="dangerOutline"
                                            aria-label={t("common.remove")}
                                            onClick={() => setValue("profileImage", null)}
                                        >
                                            <FiX />
                                        </Button>
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept={ALLOWED_IMAGE_TYPES.join(",")}
                                    className="hidden"
                                    onChange={pickImage}
                                />
                                {errors.profileImage && (
                                    <p className="text-red-600 text-sm mt-1">
                                        {errors.profileImage.message}
                                    </p>
                                )}
                            </div>
                        </div> */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5">
              {/* {textField("doctorName", t("doctorCreation.form.name"))}
                            {selectField("doctor_type", t("doctorCreation.form.type"), typeOptions)}
                            {textField("qualification", t("doctorCreation.form.qualification"))}
                            {textField("designation", t("doctorCreation.form.designation"))} */}

              <div className="md:col-span-3 grid grid-cols-3 gap-x-6 gap-y-5">
                {textField("doctorName", t("doctorCreation.form.name"))}
                {selectField(
                  "doctor_type",
                  t("doctorCreation.form.type"),
                  typeOptions
                )}
                {textField(
                  "qualification",
                  t("doctorCreation.form.qualification")
                )}
                {textField("designation", t("doctorCreation.form.designation"))}
                {selectField(
                  "experienceYears",
                  t("doctorCreation.form.experienceYears"),
                  experienceOptions
                )}
                {selectField(
                  "specialization",
                  t("doctorCreation.form.specialization"),
                  specialityOptions
                )}
              </div>

              <div className="md:col-span-1 flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gray-300 p-4">
                <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center">
                  {avatarSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarSrc}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FiUser className="h-12 w-12 text-gray-400" />
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FiUpload className="me-2" />
                    {t("doctorCreation.form.profileImage", {
                      defaultValue: "Upload photo",
                    })}
                  </Button>
                  {imageFile && (
                    <Button
                      type="button"
                      variant="dangerOutline"
                      aria-label={t("common.remove")}
                      onClick={() => setValue("profileImage", null)}
                    >
                      <FiX />
                    </Button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_IMAGE_TYPES.join(",")}
                  className="hidden"
                  onChange={pickImage}
                />
                {errors.profileImage && (
                  <p className="text-red-600 text-sm">
                    {errors.profileImage.message}
                  </p>
                )}
              </div>

              {selectField(
                "experienceYears",
                t("doctorCreation.form.experienceYears"),
                experienceOptions
              )}

              {textField(
                "registrationNumber",
                t("doctorCreation.form.registrationNumber")
              )}
              {textField(
                "contactNumber",
                t("doctorCreation.form.contactNumber"),
                {
                  type: "tel",
                  inputMode: "numeric",
                  maxLength: 10,
                }
              )}
              {textField("email", t("doctorCreation.form.email"), {
                type: "email",
              })}
              {textField("address", t("doctorCreation.form.address"), {
                required: false,
              })}
              {textField("dateOfBirth", t("doctorCreation.form.dateOfBirth"), {
                type: "date",
                max: MAX_DOB,
              })}
              {selectField(
                "gender",
                t("doctorCreation.form.gender"),
                genderOptions
              )}
              {selectField(
                "languagesSpoken",
                t("doctorCreation.form.languagesSpoken"),
                languageOptions,
                { multiple: true, required: false }
              )}
              {textField("awards", t("doctorCreation.form.awards"), {
                required: false,
              })}
              {textField("memberships", t("doctorCreation.form.memberships"), {
                required: false,
              })}
              {textField(
                "educationDetails",
                t("doctorCreation.form.educationDetails"),
                {
                  required: false,
                }
              )}
              {textField(
                "publications",
                t("doctorCreation.form.publications"),
                {
                  required: false,
                }
              )}

              {isEditMode && (
                <Field label={t("doctorCreation.form.isActive")} required>
                  <div className="flex gap-6 py-2">
                    {["yes", "no"].map((v) => (
                      <label
                        key={v}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          value={v}
                          {...register("isActive")}
                        />
                        {t(`common.${v}`)}
                      </label>
                    ))}
                  </div>
                </Field>
              )}

              <Field
                label={t("doctorCreation.form.description")}
                error={errors.description}
                className="md:col-span-2"
              >
                <textarea
                  rows={3}
                  maxLength={250}
                  placeholder={t("common.enterField", {
                    label: t("doctorCreation.form.description"),
                    defaultValue: "Enter {{label}}",
                  })}
                  {...register("description")}
                  className="rounded-lg px-4 py-2 border border-gray-400 w-full focus:border-[#446986] focus:ring-1 focus:ring-[#446986] outline-none transition-colors"
                />
              </Field>

              <Field
                label={t("doctorCreation.form.summary")}
                error={errors.summary}
                className="md:col-span-2"
              >
                <textarea
                  rows={4}
                  {...register("summary")}
                  placeholder={t("common.enterField", {
                    label: t("doctorCreation.form.summary"),
                    defaultValue: "Enter {{label}}",
                  })}
                  className="rounded-lg px-4 py-2 border border-gray-400 w-full focus:border-[#446986] focus:ring-1 focus:ring-[#446986] outline-none transition-colors"
                />
              </Field>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
              <Button
                type="button"
                variant="dangerOutline"
                disabled={isSaving}
                onClick={() =>
                  reset(
                    isEditMode && existing
                      ? toFormValues(existing)
                      : EMPTY_VALUES
                  )
                }
              >
                {t("common.reset")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => router.push(LIST_URL)}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant="danger" disabled={isSaving}>
                {isSaving
                  ? isEditMode
                    ? t("doctorCreation.create.updating")
                    : t("doctorCreation.create.creating")
                  : isEditMode
                  ? t("doctorCreation.create.updateButton")
                  : t("doctorCreation.create.saveButton")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProviderCreation;
