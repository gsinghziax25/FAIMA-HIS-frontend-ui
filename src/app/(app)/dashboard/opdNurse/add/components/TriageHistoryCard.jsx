"use client";

import React from "react";
import { FaUserNurse } from "react-icons/fa6";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const TriageHistoryCard = ({ triage }) => {
  const t = useT("opd");
  const fmt = useLocaleFormat();

  const severityColors = {
    Critical: {
      bg: "bg-red-500",
      text: "text-red-600",
      border: "border-red-500",
    },
    Emergency: {
      bg: "bg-orange-500",
      text: "text-orange-600",
      border: "border-orange-500",
    },
    Urgent: {
      bg: "bg-yellow-500",
      text: "text-yellow-600",
      border: "border-yellow-500",
    },
    Normal: {
      bg: "bg-green-500",
      text: "text-green-600",
      border: "border-green-500",
    },
  };

  const color =
    severityColors[triage?.severity?.name] || severityColors.Normal;

  // API timestamps are zoneless UTC -> append "Z" so the browser converts to local time
  const triageIso = triage?.triageTime ? `${triage.triageTime}Z` : null;
  const formattedTime = triageIso
    ? `${fmt.date(triageIso)} • ${fmt.time(triageIso)}`
    : "--";

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full ${color.bg}`}
          />
          <h3 className={`font-bold text-lg ${color.text}`}>
            {triage?.severity?.name}
          </h3>
        </div>

        <p className="text-sm text-gray-500">
          <bdi>{formattedTime}</bdi>
        </p>
      </div>

      {/* Body */}
      <div className="p-5 space-y-5">
        {/* Complaints */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold">
              {t("triage.history.chiefComplaints")}
            </h4>

            <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
              {triage?.chiefComplaints?.length || 0}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {triage?.chiefComplaints?.map((complaint) => (
              <span
                key={complaint}
                className="px-3 py-1 text-xs rounded-full bg-red-50 text-red-600 border border-red-200"
              >
                {complaint}
              </span>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <h4 className="font-semibold mb-2">
            {t("triage.history.clinicalNotes")}
          </h4>

          <p className="text-sm text-gray-600 leading-6">
            {triage?.notes || t("triage.history.noNotes")}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t px-5 py-4 flex justify-end items-center">
        {/* <div className="flex items-center gap-2 text-sm text-gray-600">
          <FaUserNurse className="text-lg" />
          {triage?.nurseName || "Unknown Nurse"}
        </div> */}

        <div className="text-sm text-gray-500">
          {t("triage.history.severityLevel", { level: triage?.severity?.level ?? "" })}
        </div>
      </div>
    </div>
  );
};

export default TriageHistoryCard;