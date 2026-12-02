import React from "react";
import { DollarSign } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

const BillingSummary = () => {
  const t: any = useT("dashboard");
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-3 mb-2">
          <DollarSign className="h-5 w-5 text-green-600" />
          <p className="text-sm text-gray-600">{t("dashboardComponentsC.billingSummary.totalBilling")}</p>
        </div>
        <p className="text-2xl font-bold text-green-600"><bdi>$45,230</bdi></p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-3 mb-2">
          <DollarSign className="h-5 w-5 text-blue-600" />
          <p className="text-sm text-gray-600">{t("dashboardComponentsC.billingSummary.totalPaid")}</p>
        </div>
        <p className="text-2xl font-bold text-blue-600"><bdi>$38,950</bdi></p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-3 mb-2">
          <DollarSign className="h-5 w-5 text-orange-600" />
          <p className="text-sm text-gray-600">{t("dashboardComponentsC.billingSummary.outstanding")}</p>
        </div>
        <p className="text-2xl font-bold text-orange-600"><bdi>$6,280</bdi></p>
      </div>
    </div>
  );
};

export default BillingSummary;