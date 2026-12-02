"use client"

import React from "react"
import { useContactsByAccountQuery } from "@/features/api/contactApi"
import { FiUser, FiMail, FiPhone } from "react-icons/fi"
import { useT } from "@/lib/i18n/useT"
import { keySlug } from "@/lib/i18n/slug"


// lifecycle color
const getStageColor = (stage) => {
  switch (stage) {
    case "Customer":
      return "bg-green-100 text-green-600"
    case "Lead":
      return "bg-blue-100 text-blue-600"
    case "Opportunity":
      return "bg-purple-100 text-purple-600"
    default:
      return "bg-gray-100 text-gray-600"
  }
}

const AccountContact = ({ accountId }) => {

  const t = useT("crm")

  const { data, isLoading, error } = useContactsByAccountQuery({ accountId })

  const contactData = data?.data || []

  if (isLoading) {
    return (
      <div className="text-sm text-gray-500 py-6">
        {t("accounts.contacts.loading")}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-sm text-red-500 py-6">
        {t("accounts.contacts.failed")}
      </div>
    )
  }

  return (
    <div>

      {/* Header */}
      <div className="flex justify-between mb-4">

        <h2 className="text-xl md:text-2xl font-semibold">
          {t("accounts.contacts.title")}
        </h2>

        <span className="text-xs bg-gray-100 px-3 py-1 rounded-full">
          {t("accounts.contacts.count", { count: contactData.length })}
        </span>

      </div>

      {/* Empty */}
      {contactData.length === 0 && (

        <div className="flex flex-col items-center justify-center py-10 text-center text-gray-500 border border-dashed rounded-lg">
          <FiUser className="w-10 h-10 mb-3 text-gray-300" />

          <p className="text-sm font-medium">
            {t("accounts.contacts.emptyTitle")}
          </p>

          <p className="text-xs text-gray-400 mt-1">
            {t("accounts.contacts.emptyDesc")}
          </p>
        </div>

      )}

      {/* List */}
      <div className="space-y-3">
        {contactData.map(contact => (

          <div
            key={contact.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between bg-gray-100 rounded-lg p-4 gap-3"
          >

            {/* LEFT */}
            <div className="flex items-center gap-3 flex-wrap text-gray-700">

              {/* Name */}
              <span className="font-medium">
                {contact.fullName || "-"}
              </span>

              <span className="hidden sm:inline text-gray-400">•</span>

              {/* job */}
              <span className="text-gray-500">
                {contact.jobTitle || "-"}
              </span>

              {/* stage */}
              {contact.lifecycleStage && (
                <span className={`px-2 py-1 rounded-md text-xs font-medium ${getStageColor(contact.lifecycleStage)}`}>
                  {t(`accounts.stage.${keySlug(contact.lifecycleStage)}`, { defaultValue: contact.lifecycleStage })}
                </span>
              )}

              {/* primary badge */}
              {contact.isPrimaryContact && (
                <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-md font-medium">
                  {t("accounts.contacts.primary")}
                </span>
              )}
            </div>


            {/* RIGHT */}
            <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">

              {/* email */}
              {contact.email && (
                <span className="flex items-center gap-1">
                  <FiMail className="text-gray-400" />
                  <bdi>{contact.email}</bdi>
                </span>
              )}

              {/* phone */}
              {(contact.phone || contact.mobile) && (
                <span className="flex items-center gap-1">
                  <FiPhone className="text-gray-400" />
                  <bdi>{contact.phone || contact.mobile}</bdi>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AccountContact