"use client";
import { use } from "react";

import {
  useAppointmentByIdQuery,
  usePatientByIdQuery,
} from "@/features/api/appointmentApi";
import { usePatientAddressByPatientIdQuery } from "@/features/api/patientApi";
import BackButton from "@/components/layout/BackButton";
import PageWrapper from "@/components/layout/PageWrapper";
import {
  FiCalendar,
  FiClock,
  FiBriefcase,
  FiMapPin,
  FiFlag,
  FiMessageSquare,
  FiExternalLink,
} from "react-icons/fi";
import { FaUserDoctor } from "react-icons/fa6";
import { MdOutlineDirectionsWalk } from "react-icons/md";
import { BiPlusMedical } from "react-icons/bi";
import { FaUser } from "react-icons/fa";
import Link from "next/link";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";
import ProfileImage from "@/components/reuseableComponents/ProfileImage";

/* ---------- Small presentational helpers ---------- */

// Numeric API status -> dictionary slug (status.<slug>) + colours.
const STATUS_MAP = {
  1: { slug: "scheduled", classes: "bg-blue-50 text-blue-700 border-blue-200" },
  2: {
    slug: "confirmed",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  3: {
    slug: "checked_in",
    classes: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  4: {
    slug: "in_progress",
    classes: "bg-amber-50 text-amber-700 border-amber-200",
  },
  5: {
    slug: "completed",
    classes: "bg-green-50 text-green-700 border-green-200",
  },
  6: { slug: "cancelled", classes: "bg-red-50 text-red-700 border-red-200" },
  7: {
    slug: "rescheduled",
    classes: "bg-violet-50 text-violet-700 border-violet-200",
  },
  8: {
    slug: "no_show",
    classes: "bg-slate-100 text-slate-700 border-slate-300",
  },
  0: { slug: null, classes: "bg-gray-50 text-gray-700 border-gray-200" },
};

const StatusBadge = ({ status }) => {
  const t = useT("appointment");
  const { slug, classes } = STATUS_MAP[status] ?? STATUS_MAP[0];

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium border ${classes}`}
    >
      {slug ? t(`status.${slug}`) : t("detail.statusUnknown")}
    </span>
  );
};

const InfoItem = ({ icon: Icon, label, value, colSpan = 1 }) => (
  <div
    className={`flex items-start gap-2 ${colSpan === 3 ? "col-span-3" : ""}`}
  >
    <span className="flex items-center justify-center w-12 h-12 text-red-500 shrink-0 bg-red-50 rounded-lg">
      <Icon size={24} />
    </span>
    <div className="min-w-0">
      <p className="text-sm text-neutral-400">{label}</p>
      <p className="text-md font-medium text-neutral-800 wrap-break-words">
        {value}
      </p>
    </div>
  </div>
);

const KeyValueRow = ({ label, value, ltr = false }) => (
  <div className="flex items-center justify-between gap-3 py-3">
    <span className="text-sm text-neutral-400">{label}</span>
    <span className="text-[16px] text-neutral-600 font-medium">
      {ltr ? <bdi>{value}</bdi> : value}
    </span>
  </div>
);

const SectionHeading = ({ children }) => (
  <h4 className="text-[16px] font-semibold text-neutral-600 mb-4">
    {children}
  </h4>
);

const AddressCard = ({ title, address }) => {
  const t = useT("appointment");

  if (!address) {
    return (
      <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3">
        <p className="text-sm font-semibold text-neutral-700">{title}</p>
        <p className="mt-1 text-xs text-neutral-400">
          {t("detail.addressNotAvailable")}
        </p>
      </div>
    );
  }

  const addressLines = [
    address.address1,
    address.address2,
    address.address3,
    address.address4,
    address.address5,
  ].filter((value) => value?.trim());

  const locationParts = [address.areaName, address.cityName].filter(Boolean);

  const regionParts = [address.stateName, address.countryName].filter(Boolean);

  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-3">
      {/* Address type */}
      <div className="flex items-center gap-2 mb-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-red-50 text-red-500">
          <FiMapPin size={14} />
        </span>

        <p className="text-sm font-semibold text-neutral-700">{title}</p>
      </div>

      {/* Address lines */}
      {addressLines.length > 0 && (
        <div className="text-sm leading-5 text-neutral-600">
          {addressLines.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      )}

      {/* Area / City */}
      {locationParts.length > 0 && (
        <p className="mt-1 text-sm text-neutral-600">
          {locationParts.join(", ")}
        </p>
      )}

      {/* State / Country / PIN */}
      {(regionParts.length > 0 || address.postCode) && (
        <p className="text-sm text-neutral-600">
          {regionParts.join(", ")}
          {address.postCode && ` - ${address.postCode}`}
        </p>
      )}

      {/* Contact */}
      {/* {address.contactNumber1 && (
        <div className="mt-2 flex items-center gap-2 border-t border-gray-200 pt-2">
          <span className="text-xs text-neutral-400">Contact</span>
          <span className="text-xs font-medium text-neutral-600">
            {address.contactNumber1}
          </span>
        </div>
      )} */}
    </div>
  );
};

/* ---------- Main page ---------- */

const AppoinmentPatientDetailPage = ({ params }) => {
  const { id } = use(params);
  const t = useT("appointment");
  const fmt = useLocaleFormat();

  const { data: appData, isLoading: isAppointmentLoading } =
    useAppointmentByIdQuery(id, { skip: !id });
  const { data: patientRes, isLoading: isPatientLoading } = usePatientByIdQuery(
    appData?.patientId,
    { skip: !appData?.patientId }
  );
  const { data: patientAdd } = usePatientAddressByPatientIdQuery(
    appData?.patientId,
    { skip: !appData?.patientId }
  );

  const correspondenceAddress = patientAdd?.data?.find(
    (item) => item.addressType === 0
  );

  const permanentAddress = patientAdd?.data?.find(
    (item) => item.addressType === 1
  );

  const getValue = (value) => {
    if (value == null) return "-";
    if (typeof value === "string" && value.trim() === "") return "-";
    return value;
  };

  const formatDate = (date) => (date ? fmt.date(date) : "-");

  const formatTime = (date) =>
    date
      ? new Intl.DateTimeFormat(timeLocale(fmt.lang), {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date(date))
      : "-";

  const fullPatientName = [
    patientRes?.patientName,
    patientRes?.patientMiddleName,
    patientRes?.patientLastName,
  ]
    .filter(Boolean)
    .join(" ");

  const basicInfo = [
    {
      key: "mrn",
      label: t("detail.basic.mrn"),
      value: getValue(patientRes?.mrnNumber),
      ltr: true,
    },
    {
      key: "dob",
      label: t("detail.basic.dob"),
      value: formatDate(patientRes?.dob),
    },
    {
      key: "gender",
      label: t("detail.basic.gender"),
      value:
        patientRes?.gender === 0
          ? t("detail.gender.male")
          : patientRes?.gender === 1
          ? t("detail.gender.female")
          : "-",
    },
    {
      key: "bloodGroup",
      label: t("detail.basic.bloodGroup"),
      value: getValue(patientRes?.bloodGroup),
    },
    {
      key: "phone",
      label: t("detail.basic.phone"),
      value: getValue(patientRes?.contactNumber),
      ltr: true,
    },
    {
      key: "email",
      label: t("detail.basic.email"),
      value: getValue(patientRes?.emailId),
      ltr: true,
    },
  ];

  const appInfo = [
    {
      key: "doctor",
      icon: FaUserDoctor,
      label: t("detail.fields.doctor"),
      value: getValue(appData?.providerName),
    },
    {
      key: "department",
      icon: FiBriefcase,
      label: t("detail.fields.department"),
      value: getValue(appData?.specialityName),
    },
    {
      key: "service",
      icon: BiPlusMedical,
      label: t("detail.fields.service"),
      value: getValue(appData?.subServiceName ?? appData?.serviceName),
    },
    {
      key: "location",
      icon: FiMapPin,
      label: t("detail.fields.location"),
      value: getValue(appData?.locationName),
    },
    {
      key: "walkIn",
      icon: MdOutlineDirectionsWalk,
      label: t("detail.fields.walkIn"),
      value:
        appData?.isWalkIn == null
          ? "-"
          : appData.isWalkIn
          ? t("common.yes")
          : t("common.no"),
    },
    {
      key: "priority",
      icon: FiFlag,
      label: t("detail.fields.priority"),
      value: getValue(appData?.priority),
    },
    {
      key: "notes",
      icon: FiMessageSquare,
      label: t("detail.fields.notes"),
      value: getValue(appData?.notes),
      colSpan: 3,
    },
  ];

  if (isAppointmentLoading || isPatientLoading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center h-64 text-neutral-400 text-sm">
          {t("detail.loading")}
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="flex items-center justify-between pb-4 border-gray-200">
        <div className="flex items-center gap-3">
          <BackButton />
          <div>
            <h3 className="text-2xl font-semibold text-neutral-600 uppercase">
              {t("detail.title")}
            </h3>
            <p className="text-sm text-neutral-500">{t("detail.subtitle")}</p>
          </div>
        </div>

        {/* <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-600 border border-gray-200 rounded-lg hover:bg-gray-50">
            <FiX size={16} />
            Cancel Appointment
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-600 border border-gray-200 rounded-lg hover:bg-gray-50">
            <FiRefreshCw size={16} />
            Reschedule
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-600 border border-gray-200 rounded-lg hover:bg-gray-50">
            <FiPrinter size={16} />
            Print
          </button>
        </div> */}
      </div>

      <div className="grid grid-cols-8 gap-6 w-full h-full mt-4">
        {/* Left: Patient sidebar */}
        <div className="col-span-8 lg:col-span-2 bg-white border border-gray-100 p-5 rounded-xl">
          <div className="flex items-center gap-3">
            {patientRes?.patientImageUrl ? (
              <ProfileImage
                imageClassName="h-20 w-20 rounded-full bg-gray-100 shadow object-cover rounded-full"
                src={patientRes.patientImageUrl}
                alt={name || ""}
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white border flex items-center justify-center overflow-hidden p-1">
                <FaUser className="w-full h-full text-gray-400 mt-2" />
              </div>
            )}

            {/* <div>
              <p className="text-lg font-semibold text-primary">
                {fullPatientName || "-"}
              </p>
              <p className="text-sm text-neutral-400">
                {getValue(patientRes?.mrnNumber)}
              </p>
              <div className="mt-2">
                <StatusBadge status={appData?.status} />
              </div>
            </div> */}
            <div>
              <div className="flex items-center gap-2">
                <p className="text-lg font-semibold text-primary">
                  {fullPatientName || "-"}
                </p>

                <Link
                  href={`/dashboard/patientCreation/${patientRes?.id}`}
                  target="_blank"
                  title={t("detail.viewProfileTitle")}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline"
                >
                  <FiExternalLink size={12} />
                  {t("detail.viewProfile")}
                </Link>
              </div>

              <p className="text-sm text-neutral-400">
                <bdi>{getValue(patientRes?.mrnNumber)}</bdi>
              </p>

              <div className="mt-2">
                <StatusBadge status={appData?.status} />
              </div>
            </div>
          </div>

          <hr className="my-5 border-gray-100" />

          <SectionHeading>{t("detail.basicInfo")}</SectionHeading>
          <div className="divide-y divide-gray-100">
            {basicInfo.map((item) => (
              <KeyValueRow
                key={item.key}
                label={item.label}
                value={item.value}
                ltr={item.ltr}
              />
            ))}
          </div>

          {patientAdd?.data?.length > 0 && (
            <>
              <hr className="my-5 border-gray-100" />

              <SectionHeading>{t("detail.addressInfo")}</SectionHeading>

              <div className="space-y-3">
                <AddressCard
                  title={t("detail.correspondenceAddress")}
                  address={correspondenceAddress}
                />

                <AddressCard
                  title={t("detail.permanentAddress")}
                  address={permanentAddress}
                />
              </div>
            </>
          )}
        </div>

        {/* Right: Appointment details */}
        <div className="col-span-8 lg:col-span-6 bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-5 bg-gray-300/50">
            <div>
              <p className="text-lg font-semibold text-neutral-700">
                {t("detail.appointment")}{" "}
                <span className="text-neutral-400 font-normal ms-2">
                  <bdi>#{getValue(appData?.appointmentNumber)}</bdi>
                </span>
              </p>
              <div className="flex items-center gap-4 mt-1 text-sm text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <FiCalendar size={18} />
                  <p className="text-[16px] text-neutral-500">
                    {formatDate(appData?.appointmentDate)}
                  </p>
                </span>
                <span className="w-px h-4 bg-gray-200" />
                <span className="flex items-center gap-1.5">
                  <FiClock size={16} />
                  <p className="text-[16px] text-neutral-500">
                    <bdi>{formatTime(appData?.startTime)}</bdi> -{" "}
                    <bdi>{formatTime(appData?.endTime)}</bdi>
                  </p>
                </span>
              </div>
            </div>
            <StatusBadge status={appData?.status} />
          </div>

          {/* <hr className=" border-gray-100" /> */}

          <div className="p-5">
            <SectionHeading>{t("detail.appointmentInfo")}</SectionHeading>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-10 px-5">
            {appInfo.map((item) => (
              <InfoItem
                key={item.key}
                icon={item.icon}
                label={item.label}
                value={item.value}
                colSpan={item.colSpan}
              />
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default AppoinmentPatientDetailPage;
