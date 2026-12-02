"use client";

import { useT } from "@/lib/i18n/useT";
import { CircleCheck, Clock, PhoneCall, UserCheck } from "lucide-react";



export default function SummaryCard({ todayCount=0, openDeals=0 }) {
  const t = useT("crm");

  const items = [
    {
      label: t("components.summaryCard.openDeals"),
      value: openDeals,
      icon: PhoneCall,
    },
    {
      label: t("components.summaryCard.consulted"),
      value: 0,
      icon: UserCheck,
    },
    {
      label: t("components.summaryCard.converted"),
      value: 0,
      icon: CircleCheck,
    },
    {
      label: t("components.summaryCard.activitiesToday"),
      value: todayCount,
      icon: Clock,
    },
  ];

  return (
    <div className="w-full min-w-0 bg-white rounded-xl border border-gray-100 shadow-sm">
      <h3 className="text-lg font-semibold border-b px-5 py-4 text-gray-700 mb-2">
        {t("components.summaryCard.title")}
      </h3>

      <div className="space-y-3 px-4 pb-5">
        {items.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-full bg-red-100 text-red-500">
                  <Icon size={18} />
                </div>

                <span className="text-sm">
                  {item.label}
                </span>
              </div>

              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}