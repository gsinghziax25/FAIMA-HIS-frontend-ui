import React from "react";
import { useT } from "@/lib/i18n/useT";

const TopServices = ({ serviceStats, loadingServices, loadingAppointments }) => {
  const t: any = useT("dashboard");
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">{t("dashboardComponentsC.topServices.title")}</h2>
      {loadingServices || loadingAppointments ? (
        <p className="text-gray-500">{t("common.loading")}</p>
      ) : serviceStats.length === 0 ? (
        <p className="text-gray-500">{t("dashboardComponentsC.topServices.noData")}</p>
      ) : (
        <div className="space-y-3">
          {serviceStats.map((stat, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">{idx + 1}</span>
                </div>
                <p className="font-medium">{stat.service.subServiceName}</p>
              </div>
              <p className="text-lg font-bold text-blue-600">{stat.count}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopServices;