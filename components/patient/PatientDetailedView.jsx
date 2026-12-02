"use client";

import React, { useState } from "react";
import {
  usePatientAddressByPatientIdQuery,
  usePatientByIdQuery,
} from "@/features/api/patientApi";
import { usePatientArabicByPatientIdQuery } from "@/features/api/patientArabicApi";
import { ADDRESS_TYPE } from "@/utils/Patientformatters";
import { SkeletonCard, SkeletonSidebar } from "./components/Skeleton";
import BackButton from "../layout/BackButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Sidebar from "./components/Sidebar";
import OverviewTab from "./components/OverviewTab";
import PatientAddressTab from "./components/PatientAddressTab";
import { usePatientAppointmentHistoryQuery } from "@/features/api/appointmentApi";
import { CalendarPlus, CalendarDays } from "lucide-react";
import { fullName } from "@/utils/Patientformatters";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { usePatientOptions } from "./usePatientOptions";
import ConsentStatusBadge from "./registration/ConsentStatusBadge";
import usePatientConsent from "./registration/usePatientConsent";
import PostRegistrationActions from "./print/PostRegistrationActions";
import { useRouter } from "next/navigation";
import AppointmentsHistoryTab from "./components/AppointmentsHistoryTab";

const TABS = ["overview", "address", "appointments"];

const PatientDetailedView = ({ id }) => {
  const t = useT("patient");
  const options = usePatientOptions();
  const fmt = useLocaleFormat();
  const [activeTab, setActiveTab] = useState("overview");
  const router = useRouter()

  const {
    data: patientRes,
    isLoading: patientLoading,
    isError: patientError,
  } = usePatientByIdQuery(id, { skip: !id });

  const { data: addressRes, isLoading: addressLoading } =
    usePatientAddressByPatientIdQuery(id, { skip: !id });

  const { data: patientArabicRes } = usePatientArabicByPatientIdQuery(id, {
    skip: !id,
  });

  const isLoading = patientLoading || addressLoading;

  const patient = patientRes?.data ?? null;
  const consent = usePatientConsent(patient?.id);
  const patientArabic = patientArabicRes?.data ?? null;
  const addresses = addressRes?.data ?? [];
  const correspondence = addresses.find(
    (a) => a.addressType === ADDRESS_TYPE.CORRESPONDENCE
  );
  const permanent = addresses.find(
    (a) => a.addressType === ADDRESS_TYPE.PERMANENT
  );
  const isSameAddress =
    correspondence && permanent && correspondence.id !== permanent.id
      ? correspondence.address1 === permanent.address1 &&
        correspondence.cityId === permanent.cityId
      : false;

  if (!id) {
    return <EmptyState message={t("detail.empty.noPatient")} />;
  }

  if (!isLoading && patientError) {
    return (
      <EmptyState message={t("detail.empty.loadFailed")} />
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left */}
        <div className="flex items-start gap-3">
          <BackButton />

          <div>
            <h1 className="text-xl font-bold uppercase text-primary">
              {t("detail.title")}
            </h1>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
              <span className="font-semibold text-primary">
                {fullName(patient)}
              </span>

              <span>•</span>
              <span>
                {t("detail.mrn")} <bdi>{patient?.mrnNumber || "—"}</bdi>
              </span>

              <span>•</span>
              <span>
                {patient?.age === null || patient?.age === undefined
                  ? "—"
                  : patient.age >= 1
                  ? t("common.years", { count: patient.age })
                  : Math.round(patient.age * 365) < 31
                  ? t("registration.age.days", { count: Math.round(patient.age * 365) })
                  : t("registration.age.months", { count: Math.round(patient.age * 12) })}
              </span>

              <span>•</span>
              <span>{options.genderText(patient?.gender)}</span>

              <span>•</span>
              <ConsentStatusBadge status={consent.status} />

              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {fmt.date(patient?.dob)}
              </span>
            </div>
          </div>
        </div>

        {/* Right */}
        <button
          onClick={() => router.push('/dashboard/appointmentCreation/addNew')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 cursor-pointer"
        >
          <CalendarPlus className="h-4 w-4" />
          {t("detail.scheduleAppointment")}
        </button>
      </div>

      {patient && (
        <div className="mb-4 rounded-xl bg-white p-4">
          <PostRegistrationActions patient={patient} entityName="" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        {/* Sidebar */}
        {isLoading ? (
          <SkeletonSidebar />
        ) : (
          <Sidebar patient={patient} correspondence={correspondence} />
        )}

        {/* Main content */}
        <div className="min-w-0 rounded-xl bg-white p-4 sm:p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              {TABS.map((tab) => (
                <TabsTrigger key={tab} value={tab}>
                  {t(`detail.tabs.${tab}`)}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-6">
              {isLoading ? (
                <>
                  <SkeletonCard fields={5} />
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <SkeletonCard fields={2} />
                    <SkeletonCard fields={2} />
                  </div>
                </>
              ) : (
                <OverviewTab
                  patient={patient}
                  patientArabic={patientArabic}
                  correspondence={correspondence}
                  permanent={permanent}
                  isSameAddress={isSameAddress}
                />
              )}
            </TabsContent>
            <TabsContent value="address" className="mt-6">
              {isLoading ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <SkeletonCard fields={8} />
                  <SkeletonCard fields={8} />
                </div>
              ) : (
                <PatientAddressTab
                  correspondence={correspondence}
                  permanent={permanent}
                  isSameAddress={isSameAddress}
                />
              )}
            </TabsContent>
            <TabsContent value="appointments" className="mt-2">
              <AppointmentsHistoryTab id={id} />
            </TabsContent> 
          </Tabs>
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div className="flex min-h-[40vh] items-center justify-center text-sm text-slate-500">
    {message}
  </div>
);

export default PatientDetailedView;
