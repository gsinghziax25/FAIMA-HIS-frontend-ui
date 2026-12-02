import React from "react";
import { useT } from "@/lib/i18n/useT";

const DoctorPerformance = ({ doctorStats, loadingDoctors, loadingAppointments }) => {
  const t: any = useT("dashboard");
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">{t("dashboardComponentsC.doctorPerformance.title")}</h2>
      {loadingDoctors || loadingAppointments ? (
        <p className="text-gray-500">{t("common.loading")}</p>
      ) : (
        <div className="space-y-4">
          {doctorStats.max && (
            <div className="p-4 bg-green-50 rounded">
              <p className="text-sm text-gray-600">{t("dashboardComponentsC.doctorPerformance.mostBookings")}</p>
              <p className="font-semibold">{doctorStats.max.providerName || t("dashboardComponentsC.doctorPerformance.unknown")}</p>
              <p className="text-2xl font-bold text-green-600">{t("dashboardComponentsC.doctorPerformance.bookings", { count: doctorStats.max.count })}</p>
            </div>
          )}
          {doctorStats.min && (
            <div className="p-4 bg-blue-50 rounded">
              <p className="text-sm text-gray-600">{t("dashboardComponentsC.doctorPerformance.leastBookings")}</p>
              <p className="font-semibold">{doctorStats.min.providerName || t("dashboardComponentsC.doctorPerformance.unknown")}</p>
              <p className="text-2xl font-bold text-blue-600">{t("dashboardComponentsC.doctorPerformance.bookings", { count: doctorStats.min.count })}</p>
            </div>
          )}
          {!doctorStats.max && !doctorStats.min && (
            <p className="text-gray-500">{t("dashboardComponentsC.doctorPerformance.noData")}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorPerformance;