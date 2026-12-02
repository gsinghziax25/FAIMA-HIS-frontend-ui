"use client";

import { FiPlusCircle } from "react-icons/fi";
import { GoArrowRight } from "react-icons/go";
import { LuSearchX } from "react-icons/lu";
import { useT } from "@/lib/i18n/useT";

/**
 * SubServiceCard
 * Matches the reference UI: icon + title/code on top, description below,
 * and a footer strip with price / duration + a red "Next" pill button.
 */
export function SubServiceCard({ subService, onClick }) {
  const t = useT("appointment");
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick?.();
      }}
      className="bg-white rounded-2xl border border-gray-200 group hover:shadow-lg hover:-translate-y-0.5 cursor-pointer duration-300 transition-all overflow-hidden"
    >
      {/* Top section */}
      <div className="flex items-start gap-3 p-5 pb-4">
        {/* Icon */}
        <div className="bg-(--primary-red)/10 p-3 rounded-full shrink-0">
          <FiPlusCircle className="w-6 h-6 text-(--primary-red)" />
        </div>

        {/* Content */}
        <div className="min-w-0">
          <h1 className="text-base font-bold text-gray-900 leading-5 line-clamp-2 max-h-10">
            {subService.subServiceName}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            <bdi>{subService.subServiceCode}</bdi>
          </p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-500 px-5 pb-5 line-clamp-2 leading-5 h-10 overflow-hidden">
        {subService.description || t("booking.subService.defaultDescription")}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 px-5 mt-2 py-4 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-[11px] text-gray-400 mb-0.5">{t("booking.subService.price")}</p>
            <p className="text-sm font-bold text-(--primary-red)">
              <bdi>
                {t("booking.subService.priceValue", {
                  value: subService.price || 0,
                })}
              </bdi>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-gray-400 mb-0.5">{t("booking.subService.duration")}</p>
            <p className="text-sm font-bold text-(--primary-red)">
              {t("booking.subService.minutes", {
                value: subService.estimatedDurationMin || 0,
              })}
            </p>
          </div>
        </div>

        <div>
          <div className="bg-gray-300 rounded-full p-2 transition-all duration-300 ease-out group-hover:bg-(--primary-red)">
            <GoArrowRight className="w-5 h-5 -rotate-45 rtl:rotate-45 rtl:-scale-x-100 transition-all duration-300 ease-out group-hover:rotate-0 rtl:group-hover:rotate-0 group-hover:text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * SubServiceEmptyState
 * Shown when a search/filter returns no results.
 */
export function SubServiceEmptyState({ query }) {
  const t = useT("appointment");
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4">
      <div className="bg-(--primary-red)/10 p-5 rounded-full mb-5">
        <LuSearchX className="w-9 h-9 text-(--primary-red)" />
      </div>
      <h2 className="text-lg font-bold text-gray-900">{t("booking.subService.emptyTitle")}</h2>
      <p className="text-sm text-gray-500 mt-1.5 max-w-sm">
        {query
          ? t("booking.subService.emptyNoMatch", { query })
          : t("booking.subService.emptyNone")}
      </p>
    </div>
  );
}
