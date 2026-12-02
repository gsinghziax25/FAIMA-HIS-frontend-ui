"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  BadgeCheck,
  BriefcaseMedical,
  GraduationCap,
  Languages,
  Mail,
  Phone,
  Stethoscope,
  TriangleAlert,
  UserRoundSearch,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import { useDoctorByIdQuery } from "@/features/api/doctorApi";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useT } from "@/lib/i18n/useT";

const isDoctorProvider = (p) =>
  !p?.providerTypeName || p.providerTypeName.toLowerCase() === "doctor";

export const doctorLabel = (p) =>
  [p?.providerName, p?.providerCode ? `(${p.providerCode})` : null]
    .filter(Boolean)
    .join(" ");

// Non-doctor users (nurses, coordinators, admins) have no inbox of their own, so
// they pick the doctor whose inbox they are working on. The doctor's profile is
// shown before confirming so the wrong "Dr. Khan" is not picked by name alone.
export default function DoctorPickerDialog({
  open,
  onOpenChange,
  initialDoctor = null,
  onConfirm,
}) {
  const t = useT("opd");
  const loadProviders = useProviderMasterList();
  const [doctorId, setDoctorId] = useState(initialDoctor?.id ?? null);
  // Seeds the Select so the current doctor's name shows before the list loads.
  const seedOptions = useMemo(
    () => (initialDoctor ? [initialDoctor] : []),
    [initialDoctor]
  );

  useEffect(() => {
    if (open) setDoctorId(initialDoctor?.id ?? null);
  }, [open, initialDoctor]);

  // The provider master list holds every provider type; only doctors own an inbox.
  const loadDoctors = useCallback(
    async (search, page) => {
      const res = await loadProviders(search, page);
      return {
        options: (res.options ?? []).filter(isDoctorProvider),
        hasMore: res.hasMore,
      };
    },
    [loadProviders]
  );

  const { data, isFetching, isError, refetch } = useDoctorByIdQuery(
    { id: doctorId },
    { skip: !doctorId }
  );
  const doctor = data?.data ?? null;
  const ready = Boolean(doctor && doctor.id === doctorId && !isFetching);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 p-0" showCloseButton>
        <div className="bg-[#446986] px-6 py-5 pe-14">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("doctorInbox.proxy.dialogTitle")}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-white/80">
            {t("doctorInbox.proxy.dialogDescription")}
          </DialogDescription>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
          <Select
            label={t("doctorInbox.proxy.doctorLabel")}
            value={doctorId}
            onChange={(value) => setDoctorId(value)}
            loadOptions={loadDoctors}
            defaultOptions={seedOptions}
            getOptionLabel={doctorLabel}
            getOptionValue={(p) => p.id}
            placeholder={t("doctorInbox.proxy.doctorPlaceholder")}
            searchPlaceholder={t("doctorInbox.proxy.searchPlaceholder")}
          />

          {!doctorId ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
              <UserRoundSearch className="text-slate-400" size={32} />
              <p className="text-sm text-slate-500">
                {t("doctorInbox.proxy.emptyHint")}
              </p>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-6 text-center">
              <TriangleAlert className="text-red-600" size={26} />
              <p className="text-sm text-red-700">
                {t("doctorInbox.proxy.profileError")}
              </p>
              <button
                type="button"
                onClick={refetch}
                className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                {t("doctorInbox.retry")}
              </button>
            </div>
          ) : !ready ? (
            <ProfileSkeleton />
          ) : (
            <DoctorProfileCard doctor={doctor} />
          )}
        </div>

        <DialogFooter className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => onConfirm(doctor)}
            className="rounded-md bg-[#446986] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a5a73] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("doctorInbox.proxy.confirm")}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DoctorAvatar({ doctor, size = "h-16 w-16 text-xl" }) {
  const [broken, setBroken] = useState(false);
  const initials = (doctor?.providerName ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  if (doctor?.profileImageUrl && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={doctor.profileImageUrl}
        alt=""
        onError={() => setBroken(true)}
        className={`${size} shrink-0 rounded-full object-cover ring-2 ring-white`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-[#446986]/10 font-semibold text-[#446986] ring-2 ring-white`}
    >
      {initials || <Stethoscope size={20} />}
    </span>
  );
}

function DoctorProfileCard({ doctor }) {
  const t = useT("opd");
  const roleLine = [doctor.designation, doctor.specializationName]
    .filter(Boolean)
    .join(" · ");

  const facts = [
    { icon: GraduationCap, label: t("doctorInbox.proxy.qualification"), value: doctor.qualification },
    {
      icon: BriefcaseMedical,
      label: t("doctorInbox.proxy.experience"),
      value:
        doctor.experienceYears != null
          ? t("doctorInbox.proxy.years", { count: doctor.experienceYears })
          : null,
    },
    { icon: BadgeCheck, label: t("doctorInbox.proxy.registration"), value: doctor.registrationNumber },
    { icon: Languages, label: t("doctorInbox.proxy.languages"), value: doctor.languagesSpoken },
    { icon: Phone, label: t("doctorInbox.phone"), value: doctor.contactNumber, ltr: true },
    { icon: Mail, label: t("doctorInbox.proxy.email"), value: doctor.email, ltr: true },
  ].filter((f) => f.value);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div className="flex items-center gap-4 bg-slate-50 p-4">
        <DoctorAvatar doctor={doctor} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-lg font-semibold text-slate-800">
              <bdi>{doctor.providerName}</bdi>
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                doctor.isActive === false
                  ? "bg-slate-200 text-slate-600"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {doctor.isActive === false
                ? t("doctorInbox.proxy.inactive")
                : t("doctorInbox.proxy.active")}
            </span>
          </div>
          {roleLine ? (
            <p className="text-sm text-slate-600">
              <bdi>{roleLine}</bdi>
            </p>
          ) : null}
          {doctor.providerCode ? (
            <p className="mt-0.5 text-xs text-slate-500">
              <bdi dir="ltr">{doctor.providerCode}</bdi>
            </p>
          ) : null}
        </div>
      </div>

      {facts.length ? (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-slate-200 p-4 sm:grid-cols-2">
          {facts.map(({ icon: Icon, label, value, ltr }) => (
            <div key={label} className="flex min-w-0 items-start gap-2">
              <Icon size={16} className="mt-0.5 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="break-words text-sm font-medium text-slate-800">
                  <bdi dir={ltr ? "ltr" : undefined}>{value}</bdi>
                </dd>
              </div>
            </div>
          ))}
        </dl>
      ) : null}

      {doctor.summary || doctor.awards ? (
        <div className="space-y-2 border-t border-slate-200 p-4 text-sm text-slate-600">
          {doctor.summary ? <p>{doctor.summary}</p> : null}
          {doctor.awards ? (
            <p className="flex items-start gap-2">
              <Award size={16} className="mt-0.5 shrink-0 text-amber-500" />
              <span>{doctor.awards}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-slate-200 p-4" aria-busy="true">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/2 rounded bg-slate-200" />
          <div className="h-3 w-1/3 rounded bg-slate-200" />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-8 rounded bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
