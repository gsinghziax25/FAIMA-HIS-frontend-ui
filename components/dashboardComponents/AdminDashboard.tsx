"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  useAppointmentsQuery,
  useAppointmentWithDetailsQuery,
} from "@/features/api/appointmentApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { usePatientsQuery } from "@/features/api/patientApi";
import { useSubServiceMasterQuery } from "@/features/api/serviceMaster";
import { useDoctorAvailabilityMasterGetQuery } from "@/features/api/doctorApi";
import { Calendar, Users, Activity, DollarSign } from "lucide-react";

// Import separated components
import StatCard from "./sub/StatCard";
import QuickLinks from "./sub/QuickLinks";
import DoctorPerformance from "./sub/DoctorPerformance";
import TopServices from "./sub/Topservice";
import DoctorAvailability from "./sub/DoctorAvailablity";
import BillingSummary from "./sub/BillingSummary";
import AppointmentsCard from "./sub/Appointmentscard";
import Link from "next/link";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

/**
 * Component that fetches a single appointment's full details
 * and calls onResolved with the enriched data
 */
const AppointmentDetailFetcher = React.memo(
  ({
    appointmentId,
    onResolved,
  }: {
    appointmentId: string;
    onResolved: (data: any) => void;
  }) => {
    const { data, isLoading, error } = useAppointmentWithDetailsQuery(
      appointmentId,
      {
        skip: !appointmentId,
      }
    );

    useEffect(() => {
      if (data && !isLoading && !error) {
        onResolved(data);
      }
    }, [data, isLoading, error, onResolved]);

    return null;
  }
);

AppointmentDetailFetcher.displayName = "AppointmentDetailFetcher";

function normalizeAppointmentsResponse(response: any): any[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response)) return response;
  return [];
}


const AdminDashboard = () => {
  const t: any = useT("dashboard");
  const [availabilitySearch, setAvailabilitySearch] = useState("");
  const [enrichedAppointments, setEnrichedAppointments] = useState<any[]>([]);
  const today = new Date();
  const todayDate = today.toISOString().split("T")[0];

  const { searchPagination, getPaginationProps } = useDataTablePagination({
    pageSize: 5,
  });

  const queryParams = useMemo(
    () => ({
      ...searchPagination,
      FromDate: todayDate,
      ToDate: todayDate,
    }),
    [searchPagination]
  );

  // Fetch basic appointment list (just IDs and basic info)
  const { data: appointmentsResponse, isLoading: loadingAppointments } =
    useAppointmentsQuery(queryParams, {
      refetchOnMountOrArgChange: true,
    });
  const { data: doctors, isLoading: loadingDoctors } = useDoctorsQuery({});
  const { data: patients, isLoading: loadingPatients } = usePatientsQuery({
    PageNumber: 1,
    PageSize: 1,
  });
  const { data: services, isLoading: loadingServices } =
    useSubServiceMasterQuery({});

  const totalPatient = patients?.totalRecords || 0;
  const todayAppointmentsCount = appointmentsResponse?.totalRecords || 0;

  // Extract appointment list from response
  const appointmentList = useMemo(() => {
    return normalizeAppointmentsResponse(appointmentsResponse);
  }, [appointmentsResponse]);

  const mergedAppointments = useMemo(() => {
    const map = new Map<string, any>();

    for (const apt of appointmentList) {
      if (apt?.id != null) {
        map.set(String(apt.id), apt);
      }
    }

    for (const apt of enrichedAppointments) {
      if (apt?.id != null) {
        const id = String(apt.id);
        const existing = map.get(id) ?? {};
        map.set(id, { ...existing, ...apt });
      }
    }

    return Array.from(map.values());
  }, [appointmentList, enrichedAppointments]);

  // Doctor statistics
  const doctorStats = useMemo(() => {
    if (mergedAppointments.length === 0 || !doctors?.data?.length) {
      return { max: null, min: null };
    }

    const bookings: Record<string, number> = {};

    mergedAppointments.forEach((apt) => {
      if (apt?.providerId) {
        bookings[String(apt.providerId)] =
          (bookings[String(apt.providerId)] || 0) + 1;
      }
    });

    const entries = Object.entries(bookings);
    if (!entries.length) return { max: null, min: null };

    const sorted = entries.sort((a, b) => b[1] - a[1]);

    const maxDoctor = doctors.data.find(
      (d: any) => String(d.id) === String(sorted[0][0])
    );
    const minDoctor = doctors.data.find(
      (d: any) => String(d.id) === String(sorted[sorted.length - 1][0])
    );

    return {
      max: maxDoctor ? { ...maxDoctor, count: sorted[0][1] } : null,
      min: minDoctor
        ? { ...minDoctor, count: sorted[sorted.length - 1][1] }
        : null,
    };
  }, [mergedAppointments, doctors]);

  // Service statistics
  const serviceStats = useMemo(() => {
    if (mergedAppointments.length === 0 || !services?.data?.length) return [];

    const usage: Record<string, number> = {};

    mergedAppointments.forEach((apt) => {
      if (apt?.subServiceId) {
        usage[String(apt.subServiceId)] =
          (usage[String(apt.subServiceId)] || 0) + 1;
      }
    });

    return Object.entries(usage)
      .map(([id, count]) => ({
        service: services.data.find((s: any) => String(s.id) === String(id)),
        count,
      }))
      .filter((s) => s.service)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [mergedAppointments, services]);

  return (
    <div className="space-y-6">
      {/* Appointment Detail Fetchers - fetch full details for each appointment */}
      {/* {appointmentList.map((apt: any) => (
        <AppointmentDetailFetcher
          key={String(apt.id)}
          appointmentId={String(apt.id)}
          onResolved={handleAppointmentResolved}
        />
      ))} */}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/dashboard/patientCreation">
          <StatCard
            title={t("dashboardComponentsC.admin.totalPatients")}
            value={totalPatient}
            icon={Users}
            color="bg-blue-500"
            loading={loadingPatients}
          />
        </Link>

        <Link href="/dashboard/appointmentCreation?tab=today">
          <StatCard
            title={t("dashboardComponentsC.admin.todaysAppointments")}
            // value={todayAppointments.length}
            value={todayAppointmentsCount}
            icon={Calendar}
            color="bg-green-500"
            loading={loadingAppointments}
          />
        </Link>

        <Link href="/dashboard/doctorCreation">
          <StatCard
            title={t("dashboardComponentsC.admin.activeDoctors")}
            value={doctors?.data?.filter((d: any) => d.isActive)?.length || 0}
            icon={Activity}
            color="bg-purple-500"
            loading={loadingDoctors}
          />
        </Link>
      </div>

      {/* Appointments with Filter */}
      <AppointmentsCard
        data={appointmentsResponse}
        loading={loadingAppointments}
        getPaginationProps={getPaginationProps}
      />

      {/* Quick Links */}
      <QuickLinks />

      {/* Two Column Layout - Doctor Performance & Top Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DoctorPerformance
          doctorStats={doctorStats}
          loadingDoctors={loadingDoctors}
          loadingAppointments={loadingAppointments}
        />
        <TopServices
          serviceStats={serviceStats}
          loadingServices={loadingServices}
          loadingAppointments={loadingAppointments}
        />
      </div>

      {/* Doctor Availability */}
      <DoctorAvailability
        availabilitySearch={availabilitySearch}
        setAvailabilitySearch={setAvailabilitySearch}
      />

    </div>
  );
};

export default AdminDashboard;
