"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Printer, Plus, Loader2 } from "lucide-react";

import {
  useCreateReferralMutation,
  useGetReferralsByVisitQuery,
} from "@/features/api/opdWorkflowApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { openOpdPdf } from "@/utils/opdPdf";
import {
  Navigation,
  Stethoscope,
  FileText,
  Hourglass,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
import { useProviderBySpecialityQuery } from "@/features/api/appointmentApi";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useDirection } from "@/context/DirectionContext";
import ReferralSlotPicker from "@/components/referral/ReferralSlotPicker";
import { useGetAppointmentTypeMasterQuery } from "@/features/api/opdMasterApi";
import { formatAppointmentDate } from "@/utils/helpers";

const PRIORITIES = ["Routine", "Urgent", "Emergency"];

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const statusBadge = (status?: string) => {
  if (status === "Accepted") return "bg-blue-50 text-blue-700 border-blue-200";
  if (status === "Completed")
    return "bg-green-50 text-green-700 border-green-200";
  if (status === "Rejected") return "bg-red-50 text-red-700 border-red-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Pending
};

const priorityBadge = (priority?: string) => {
  if (priority === "Emergency") return "bg-red-50 text-red-700 border-red-200";
  if (priority === "Urgent")
    return "bg-orange-50 text-orange-700 border-orange-200";
  return "bg-blue-50 text-blue-700 border-blue-200"; // Routine
};

const typeIcon = (type?: string) => {
  if (type === "Consult")
    return <Stethoscope className="h-4 w-4 text-purple-600" />;
  return <Navigation className="h-4 w-4 text-red-600" />;
};

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-slate-600";

// ── Validation ──
const buildSchema = (t: any) =>
  yup.object().shape({
    mode: yup.string().oneOf(["Internal", "External"]).required(),
    referralType: yup.string().required(t("referral.validation.typeRequired")),
    referredToProviderId: yup.string().when("mode", {
      is: "Internal",
      then: (s) => s.required(t("referral.validation.doctorRequired")),
      otherwise: (s) => s.notRequired(),
    }),
    referredToFacility: yup.string().when("mode", {
      is: "External",
      then: (s) => s.required(t("referral.validation.facilityRequired")),
      otherwise: (s) => s.notRequired(),
    }),
    // An internal referral is always booked with the referred doctor's real slot.
    appointmentDate: yup.string().when("mode", {
      is: "Internal",
      then: (s) => s.required(t("referral.validation.slotRequired")),
      otherwise: (s) => s.notRequired(),
    }),
    appointmentTime: yup.string().when("mode", {
      is: "Internal",
      then: (s) => s.required(t("referral.validation.slotRequired")),
      otherwise: (s) => s.notRequired(),
    }),
    specialty: yup.string().nullable(),
    specialtyId: yup
      .string()
      .required(t("referral.validation.specialtyRequired")),
    priority: yup.string().required(t("referral.validation.priorityRequired")),
    reason: yup.string().required(t("referral.validation.reasonRequired")),

    // Optional: the server defaults to the facility's referral appointment type.
    appointmentTypeId: yup.string().nullable(),
  });

type FormValues = yup.InferType<ReturnType<typeof buildSchema>>;

const defaultValues: FormValues = {
  mode: "Internal",
  referralType: "",
  referredToProviderId: "",
  referredToFacility: "",
  appointmentDate: "",
  appointmentTime: "",
  specialty: "",
  specialtyId: "",
  priority: PRIORITIES[0],
  reason: "",
  appointmentTypeId: "",
};

function ReferralCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-slate-200 bg-white p-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-lg bg-slate-200" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-20 rounded bg-slate-200" />
            <div className="h-2.5 w-14 rounded bg-slate-100" />
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-5 w-14 rounded-full bg-slate-200" />
          <div className="h-5 w-14 rounded-full bg-slate-100" />
        </div>
      </div>

      {/* Referred To / Specialty */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <div className="h-2.5 w-16 rounded bg-slate-100" />
          <div className="h-3.5 w-24 rounded bg-slate-200" />
        </div>
        <div className="space-y-1.5">
          <div className="h-2.5 w-14 rounded bg-slate-100" />
          <div className="h-3.5 w-20 rounded bg-slate-200" />
        </div>
      </div>

      {/* Reason */}
      <div className="mt-3 space-y-1.5">
        <div className="h-2.5 w-12 rounded bg-slate-100" />
        <div className="h-3.5 w-full max-w-[220px] rounded bg-slate-200" />
      </div>

      {/* Footer */}
      <div className="mt-4 grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-2 w-14 rounded bg-slate-200" />
            <div className="h-2.5 w-10 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RefferalTab({ opVisitId }: { opVisitId: string }) {
  const t: any = useT("opd");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const schema = useMemo(() => buildSchema(t), [t]);
  const priorityOptions = useMemo(
    () =>
      PRIORITIES.map((p) => ({
        label: t(`referral.priority.${keySlug(p)}`, { defaultValue: p }),
        value: p,
      })),
    [t]
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const loadSpecialityOptions = useSpecialityList();

  const { data: referralsResponse, isLoading } = useGetReferralsByVisitQuery(
    opVisitId,
    {
      skip: !opVisitId,
    }
  );
  const [createReferral, { isLoading: saving }] = useCreateReferralMutation();

  const {
    control,
    handleSubmit,
    watch,
    register,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema) as any,
    defaultValues,
  });

  const mode = watch("mode");
  const specialtyId = watch("specialtyId");
  const providerId = watch("referredToProviderId");
  const appointmentDate = watch("appointmentDate");
  const appointmentTime = watch("appointmentTime");

  const isInternal = mode === "Internal";

  const { data: appointmentTypesResponse } = useGetAppointmentTypeMasterQuery(
    undefined,
    { skip: !isInternal }
  );

  // Doctors filtered by chosen specialty
  const { data: doctorsBySpecialty, isFetching: loadingDoctorsBySpecialty } =
    useProviderBySpecialityQuery(specialtyId, { skip: !specialtyId });

  const appointmentTypeOptions = useMemo(
    () =>
      (appointmentTypesResponse?.data ?? [])
        .filter((x: any) => x.isActive)
        .map((x: any) => ({ label: x.name, value: x.id })),
    [appointmentTypesResponse]
  );

  // Doctor changed -> the previously picked slot belongs to someone else
  useEffect(() => {
    setValue("appointmentDate", "");
    setValue("appointmentTime", "");
  }, [providerId, setValue]);

  const doctorOptions = useMemo(() => {
    const source = specialtyId ? asList(doctorsBySpecialty) : [];
    return source
      .map((d: any) => ({
        value: String(d?.id ?? ""),
        label:
          d?.providerName ||
          d?.name ||
          d?.firstName ||
          t("referral.unnamedProvider"),
      }))
      .filter((d: any) => d.value);
  }, [specialtyId, doctorsBySpecialty, t]);

  useEffect(() => {
    setValue("referredToProviderId", "");
  }, [specialtyId, setValue]);

  const referralRows = useMemo(
    () =>
      asList(referralsResponse).map((item: any) => ({
        referralId: item?.id,
        referralType: item?.referralType || "-",
        referredToLabel: item?.referredToFacility
          ? t("referral.kind.facility")
          : item?.referredToProviderId
          ? t("referral.kind.provider")
          : "-",
        referredToValue:
          item?.providerMasterName ||
          item?.referredToFacility ||
          (item?.referredToProviderId ? t("referral.assignedDoctor") : "-"),
        specialty: item?.specialty || "-",
        reason: item?.reason || "-",
        priority: item?.priority || "-",
        status: item?.status || "Pending",
        feedback: item?.feedback || "-",
        referralDate: item?.referralDate
          ? new Date(item.referralDate).toLocaleDateString(dateLocale(lang), {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
        expiryDate: item?.expiryDate
          ? new Date(item.expiryDate).toLocaleDateString(dateLocale(lang), {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
        // appointmentDate: item?.appointmentDate
        //   ? new Date(item.appointmentDate).toLocaleString(dateLocale(lang), {
        //       day: "2-digit",
        //       month: "short",
        //       year: "numeric",
        //       hour: "2-digit",
        //       minute: "2-digit",
        //     })
        //   : "-",
        appointmentDate: formatAppointmentDate(item?.appointmentDate, lang),
        appointmentNo: item?.appointmentNo || "",
        appointmentStatus: item?.appointmentStatus ?? null,
      })),
    [referralsResponse, lang, t]
  );

  const handlePrintReferralLetter = async (referralId: string) => {
    try {
      await openOpdPdf(`/api/opd/referral/${referralId}/letter-pdf`);
    } catch (error) {
      handleApiError(
        error,
        t("referral.toast.letterFailed"),
        t("referral.toast.letterFailed")
      );
    }
  };

  const onSubmit = async (values: FormValues) => {
    const internal = values.mode === "Internal";
    try {
      await createReferral({
        opVisitId,
        referralType: values.referralType,
        referredToProviderId: internal ? values.referredToProviderId : null,
        referredToFacility: !internal ? values.referredToFacility : null,
        // The doctor's real slot: the referral and its appointment are created together.
        appointmentDate: internal ? values.appointmentDate : null,
        appointmentTime: internal ? values.appointmentTime : null,
        appointmentTypeId: internal ? values.appointmentTypeId || null : null,
        specialty: values.specialty || null,
        priority: values.priority,
        reason: values.reason,
      }).unwrap();
      reset(defaultValues);
      handleApiSuccess(t("referral.toast.sent"));
      setDrawerOpen(false);
    } catch (error) {
      handleApiError(
        error,
        t("referral.toast.createFailed"),
        t("referral.toast.createFailed")
      );
    }
  };

  const resetForm = () => reset(defaultValues);

  const handleCancel = () => {
    resetForm();
    setDrawerOpen(false);
  };

  const handleDrawerOpenChange = (open: boolean) => {
    if (!open) resetForm();
    setDrawerOpen(open);
  };

  return (
    <div className="w-full space-y-4 ">
      <div className="flex items-center justify-between px-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {t("referral.title")}
          </h2>
          <p className="text-xs text-slate-400">
            {t("referral.count", { count: referralRows.length })}
          </p>
        </div>

        <Drawer
          side={direction === "rtl" ? "left" : "right"}
          size="md"
          width={"512px"}
          open={drawerOpen}
          onOpenChange={handleDrawerOpenChange}
        >
          <DrawerTrigger>
            <Button
              variant={"danger"}
              className="flex h-10 items-center gap-1.5"
            >
              <Plus size={16} />
              {t("referral.add")}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>{t("referral.newTitle")}</DrawerHeader>
            <DrawerBody>
              <div className="space-y-5">
                {/* Internal / External toggle */}
                <div className="flex gap-2">
                  {(["Internal", "External"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setValue("mode", m, { shouldValidate: true });
                        if (m === "External") {
                          setValue("appointmentDate", "");
                          setValue("appointmentTime", "");
                          setValue("appointmentTypeId", "");
                        }
                      }}
                      className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                        mode === m
                          ? "border-red-200 bg-red-500 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {m === "Internal"
                        ? t("referral.mode.internal")
                        : t("referral.mode.external")}
                    </button>
                  ))}
                </div>

                <div>
                  <label className={labelClass}>
                    {t("referral.fields.specialty")}{" "}
                    <span className="text-red-400 text-lg">*</span>
                  </label>
                  <Controller
                    name="specialtyId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        loadOptions={loadSpecialityOptions}
                        getOptionLabel={(o) => o?.specialityName}
                        getOptionValue={(o) => o?.id}
                        value={field.value}
                        onChange={(_, raw) => {
                          field.onChange(raw?.id ?? "");
                          setValue("specialty", raw?.specialityName ?? "");
                        }}
                        placeholder={t("referral.placeholders.specialty")}
                        searchPlaceholder={t(
                          "referral.placeholders.searchSpecialty"
                        )}
                      />
                    )}
                  />
                  {errors.specialtyId && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.specialtyId.message}
                    </p>
                  )}
                </div>

                {mode === "Internal" ? (
                  <div>
                    <label className={labelClass}>
                      {t("referral.fields.referToDoctor")}{" "}
                      <span className="text-red-400 text-lg">*</span>
                    </label>
                    <Controller
                      name="referredToProviderId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={doctorOptions}
                          value={field.value}
                          onChange={(val) => field.onChange(val)}
                          placeholder={t("referral.placeholders.doctor")}
                          searchPlaceholder={t(
                            "referral.placeholders.searchDoctors"
                          )}
                          loading={loadingDoctorsBySpecialty}
                          disabled={!specialtyId}
                        />
                      )}
                    />
                    {errors.referredToProviderId && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.referredToProviderId.message}
                      </p>
                    )}

                    {/* The referral is booked with the doctor's real slot (same schedule as appointment booking). */}
                    {providerId && (
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className={labelClass}>
                            {t("referral.fields.appointmentType")}
                          </label>
                          <Controller
                            name="appointmentTypeId"
                            control={control}
                            render={({ field }) => (
                              <Select
                                options={appointmentTypeOptions}
                                value={field.value}
                                onChange={(val) => field.onChange(val)}
                                searchable={false}
                                placeholder={t(
                                  "referral.placeholders.appointmentType"
                                )}
                              />
                            )}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            {t("referral.fields.appointmentSlot")}{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <ReferralSlotPicker
                            providerId={providerId}
                            value={{
                              date: appointmentDate || null,
                              slotTime: appointmentTime || null,
                            }}
                            onChange={(v: any) => {
                              setValue("appointmentDate", v.date || "", {
                                shouldValidate: !!v.date,
                              });
                              setValue("appointmentTime", v.slotTime || "", {
                                shouldValidate: !!v.slotTime,
                              });
                            }}
                          />
                          {(errors.appointmentDate ||
                            errors.appointmentTime) && (
                            <p className="mt-1 text-xs text-red-500">
                              {errors.appointmentDate?.message ||
                                errors.appointmentTime?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className={labelClass}>
                      {t("referral.fields.facility")}
                    </label>
                    <Controller
                      name="referredToFacility"
                      control={control}
                      render={({ field }) => (
                        <input
                          {...field}
                          placeholder={t("referral.placeholders.facility")}
                          className={inputClass}
                        />
                      )}
                    />
                    {errors.referredToFacility && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.referredToFacility.message}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className={labelClass}>
                    {t("referral.fields.referralType")}{" "}
                    <span className="text-red-400 text-lg">*</span>
                  </label>

                  <Controller
                    name="referralType"
                    control={control}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="text"
                        placeholder={t("referral.placeholders.referralType")}
                        className={inputClass}
                      />
                    )}
                  />
                  {errors.referralType && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.referralType.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    {t("referral.fields.priority")}
                  </label>
                  <Controller
                    name="priority"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={priorityOptions}
                        value={field.value}
                        onChange={(val) => field.onChange(val)}
                        searchable={false}
                        placeholder={t("referral.placeholders.priority")}
                      />
                    )}
                  />
                  {errors.priority && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.priority.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    {t("referral.fields.reason")}{" "}
                    <span className="text-red-400 text-lg">*</span>
                  </label>

                  <textarea
                    {...register("reason")}
                    placeholder={t("referral.placeholders.reason")}
                    className="border w-full p-3 rounded-lg"
                    rows={4}
                  />

                  {errors.reason && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.reason.message}
                    </p>
                  )}
                </div>
              </div>
            </DrawerBody>
            <DrawerFooter>
              <div className="flex w-full justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={handleSubmit(onSubmit)}
                  disabled={saving}
                >
                  {saving ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" />{" "}
                      {t("referral.sending")}
                    </span>
                  ) : (
                    t("referral.send")
                  )}
                </Button>
              </div>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <ReferralCardSkeleton key={i} />
          ))}
        </div>
      ) : referralRows.length === 0 ? (
        <div className="mx-4 flex flex-col items-center justify-center rounded-lg border-gray-100 border mb-4  bg-white px-6 py-14 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 ring-8 ring-blue-50/50">
            <FileText className="h-6 w-6 text-primary" />
          </span>
          <p className="text-sm font-semibold text-slate-800">
            {t("referral.empty.title")}
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
            {t("referral.empty.body")}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 px-4 mb-4">
            {referralRows.map((row) => (
              <div
                key={row.referralId}
                className="rounded-lg border border-slate-200 bg-white p-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
                      {typeIcon(row.referralType)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {row.referralType}
                      </p>
                      <p className="text-xs text-slate-400">
                        {t("referral.card.referralType")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                        row.status
                      )}`}
                    >
                      {row.status === "-"
                        ? row.status
                        : t(`referral.status.${keySlug(row.status)}`, {
                            defaultValue: row.status,
                          })}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${priorityBadge(
                        row.priority
                      )}`}
                    >
                      {row.priority === "-"
                        ? row.priority
                        : t(`referral.priority.${keySlug(row.priority)}`, {
                            defaultValue: row.priority,
                          })}
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePrintReferralLetter(row.referralId)}
                      className="text-slate-400 hover:text-slate-600"
                      title={t("referral.printLetter")}
                      aria-label={t("referral.printLetter")}
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Referred To / Specialty */}
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-start gap-2">
                    <FileText className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-400">
                        {t("referral.card.referredTo")}{" "}
                        {row.referredToLabel !== "-" && (
                          <span>({row.referredToLabel})</span>
                        )}
                      </p>
                      <p className="font-semibold text-primary">
                        {row.referredToValue}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Stethoscope className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-400">
                        {t("referral.card.specialty")}
                      </p>
                      <p className="font-semibold text-primary">
                        {row.specialty}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Reason */}
                <div className="mt-3 flex items-start gap-2 text-sm">
                  <FileText className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">
                      {t("referral.card.reason")}
                    </p>
                    <p className="font-semibold text-gray-600">{row.reason}</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                    <div>
                      <p className="text-slate-400">
                        {t("referral.card.referralDate")}
                      </p>
                      <p className="font-semibold text-slate-700">
                        {row.referralDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Hourglass className="h-3.5 w-3.5 text-slate-400" />
                    <div>
                      <p className="text-slate-400">
                        {t("referral.card.expiryDate")}
                      </p>
                      <p className="font-semibold text-slate-700">
                        {row.expiryDate}
                      </p>
                    </div>
                  </div>
                  {row.appointmentDate !== "-" && (
                    <div className="col-span-2 flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                      <div>
                        <p className="text-slate-400">
                          {t("referral.card.appointment")}
                        </p>
                        <p className="font-semibold text-slate-700">
                          <bdi>{row.appointmentDate}</bdi>
                          {row.appointmentNo && (
                            <>
                              {" · "}
                              <bdi>{row.appointmentNo}</bdi>
                            </>
                          )}
                          {row.appointmentStatus != null && (
                            <>
                              {" · "}
                              {t(
                                `referral.apptStatus.s${row.appointmentStatus}`,
                                { defaultValue: "" }
                              )}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                  {/* <div className="flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                    <div>
                      <p className="text-slate-400">Feedback</p>
                      <p className="font-semibold text-slate-700">
                        {row.feedback}
                      </p>
                    </div>
                  </div> */}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
