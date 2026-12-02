"use client"

import React from "react"
import { useDealsByAccountQuery } from "@/features/api/dealApi"
import { MdOutlineLocalOffer } from "react-icons/md"
import { useT } from "@/lib/i18n/useT"
import { keySlug } from "@/lib/i18n/slug"
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format"

// source list
const dealSourceOptions = [
  { label: "Patient", value: "Patient" },
  { label: "Website", value: "Website" },
  { label: "Referral", value: "Referral" },
  { label: "Advertisement", value: "Advertisement" },
  { label: "Walk-In", value: "Walk-In" },
  { label: "Social Media", value: "Social Media" },
]

// helper date format
const formatDate = (date, lang) => {
  if (!date) return "-"
  return new Date(date).toLocaleDateString(dateLocale(lang), {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

// badge color
const getSourceColor = (source) => {
  switch (source) {
    case "Website":
      return "bg-blue-100 text-blue-600"
    case "Referral":
      return "bg-purple-100 text-purple-600"
    case "Patient":
      return "bg-green-100 text-green-600"
    case "Walk-In":
      return "bg-amber-100 text-amber-600"
    case "Advertisement":
      return "bg-pink-100 text-pink-600"
    case "Social Media":
      return "bg-cyan-100 text-cyan-600"
    default:
      return "bg-gray-100 text-gray-600"
  }
}

const AccountDeal = ({ accountId }) => {

  const t = useT("crm")
  const { lang } = useLocaleFormat()

  const { data, isLoading, error } = useDealsByAccountQuery({ accountId })

  const dealData = data?.data || []

  if (isLoading) {
    return (
      <div className="text-sm text-gray-500 py-6">
        {t("accounts.deals.loading")}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-sm text-red-500 py-6">
        {t("accounts.deals.failed")}
      </div>
    )
  }

  return (
    <div>

      {/* Header */}
      <div className="flex justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-semibold">
          {t("accounts.deals.title")}
        </h2>

        <span className="text-xs bg-gray-100 px-3 py-1 rounded-full">
          {t("accounts.deals.count", { count: dealData.length })}
        </span>
      </div>

      {/* Empty */}
      {dealData.length === 0 && (
        <div className="flex flex-col items-center justify-center py-10 text-center text-gray-500 border border-dashed rounded-lg">

          <MdOutlineLocalOffer className="w-10 h-10 mb-3 text-gray-300" />

          <p className="text-sm font-medium">
            {t("accounts.deals.emptyTitle")}
          </p>

          <p className="text-xs text-gray-400 mt-1">
            {t("accounts.deals.emptyDesc")}
          </p>

        </div>
      )}

      {/* List */}
      <div className="space-y-3">

        {dealData.map((deal) => {

          const source =
            dealSourceOptions.find(s => s.value === deal.dealSource)?.label
            || "Other"

          return (

            <div
              key={deal.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between bg-gray-100 rounded-lg p-4 gap-3"
            >

              {/* LEFT */}
              <div className="flex items-center gap-3 flex-wrap text-gray-700">

                <MdOutlineLocalOffer className="text-xl text-gray-400" />

                {/* Deal name */}
                <span className="font-medium">
                  {deal.dealName || "-"}
                </span>

                <span className="hidden sm:inline text-gray-400">•</span>

                {/* Amount */}
                <span>
                  <bdi>{deal.amount} {deal.currency}</bdi>
                </span>

                <span className="hidden sm:inline text-gray-400">•</span>

                {/* Expected date */}
                <span className="text-gray-500">
                  {formatDate(deal.expectedCloseDate, lang)}
                </span>

                {/* Source badge */}
                <span
                  className={`px-2 py-1 rounded-md text-xs font-medium ${getSourceColor(source)}`}
                >
                  {t(`accounts.source.${keySlug(source)}`, { defaultValue: source })}
                </span>

              </div>

              {/* RIGHT */}
              <div className="text-sm text-gray-500">

                {deal.serviceType && (
                  <span>
                    {deal.serviceType}
                  </span>
                )}

              </div>

            </div>

          )

        })}

      </div>

    </div>
  )
}

export default AccountDeal