"use client";

import {
  useActivityByIdQuery,
  useCompleteActivityMutation,
} from "@/features/api/activityApi";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import React, { use, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  FiPhone,
  FiMail,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiUser,
  FiTag,
  FiAlignLeft,
  FiLink,
  FiBell,
  FiActivity,
} from "react-icons/fi";
import { MdOutlinePendingActions } from "react-icons/md";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
} from "@/components/ui/Dialog";
import { useGetUserByIdQuery } from "@/features/api/authApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";

const formatDate = (date, lang) => {
  if (!date) return "—";
  return new Date(date).toLocaleString(timeLocale(lang), {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateOnly = (date, lang) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(dateLocale(lang), {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getActivityIconBig = (type) => {
  switch (type) {
    case "Call":
      return <FiPhone className="text-gray-600 text-xl" />;
    case "Email":
      return <FiMail className="text-gray-600 text-xl" />;
    default:
      return <FiCalendar className="text-gray-600 text-xl" />;
  }
};

const getActivityIconColor = (type) => {
  switch (type) {
    case "Call":
      return "bg-white";
    case "Email":
      return "bg-white";
    default:
      return "bg-white";
  }
};

const getPriorityConfig = (priority) => {
  const map = {
    High: {
      bg: "bg-red-50",
      text: "text-red-600",
      border: "border-red-200",
      dot: "bg-red-500",
    },
    Medium: {
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "border-amber-200",
      dot: "bg-amber-500",
    },
    Low: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-200",
      dot: "bg-emerald-500",
    },
  };
  return (
    map[priority] || {
      bg: "bg-gray-50",
      text: "text-gray-600",
      border: "border-gray-200",
      dot: "bg-gray-400",
    }
  );
};

const getStatusConfig = (status) => {
  if (status === "Completed")
    return {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-200",
      icon: <FiCheckCircle className="text-emerald-500" />,
    };
  if (status === "In Progress")
    return {
      bg: "bg-blue-50",
      text: "text-blue-700",
      border: "border-blue-200",
      icon: <FiActivity className="text-blue-500" />,
    };
  if (status === "Cancelled")
    return {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-200",
      icon: <FiClock className="text-rose-500" />,
    };
  return {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    icon: <MdOutlinePendingActions className="text-amber-500" />,
  };
};

// ─── Reusable sub-components ──

const InfoCard = ({
  title,
  icon: Icon,
  iconColor = "text-gray-400",
  children,
}) => (
  <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
    <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-gray-100 bg-gray-50/60">
      <Icon className={`text-base ${iconColor}`} />
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {title}
      </p>
    </div>
    <div className="px-5 py-4">{children}</div>
  </div>
);

const DataField = ({ label, children, highlight = false }) => (
  <div
    className={`py-2.5 ${highlight ? "bg-blue-50/40 -mx-5 px-5 rounded" : ""}`}
  >
    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-0.5">
      {label}
    </p>
    <div className="text-sm font-medium text-gray-800">{children}</div>
  </div>
);

const Divider = () => <div className="border-t border-gray-100 my-1" />;

const ActivityDetailPage = ({ params }) => {
  const { id } = use(params);
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  // Enum values stay English (API); only the displayed label is translated.
  const enumLabel = (group, v) =>
    v ? t(`activities.${group}.${keySlug(v)}`, { defaultValue: v }) : v;
  const { user } = useAuth();
  const userId = user?.userData?.user?.id;

  const { data, isLoading, isError } = useActivityByIdQuery({ id });
  const activity = data?.data;

  const assignTOId = activity?.assignedToId || null;

  const { data: userData } = useGetUserByIdQuery(assignTOId, {
    skip: !assignTOId,
  });
  const assingedUserName = `${
    userData?.data?.firstname || t("activities.detail.unassigned")
  } ${userData?.data?.lastname || ""}`;

  const [completeActivity, { isLoading: isCompleting }] =
    useCompleteActivityMutation();
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [outcome, setOutcome] = useState("");

  const handleCompleteSubmit = async () => {
    if (!activity) return;
    await completeActivity({ id: activity.id, outcome, modifiedBy: userId });
    setCompleteDialogOpen(false);
    setOutcome("");
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="h-6 w-32 bg-gray-200 rounded" />
        <div className="h-36 bg-gray-100 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !activity) {
    return (
      <div className="p-6 flex items-center justify-center min-h-60">
        <div className="text-center space-y-2">
          <FiActivity className="text-4xl text-gray-300 mx-auto" />
          <p className="text-gray-500 font-medium">
            {t("activities.detail.loadFailed")}
          </p>
          <button
            onClick={() => router.back()}
            className="text-sm text-blue-500 hover:underline"
          >
            {t("activities.detail.goBack")}
          </button>
        </div>
      </div>
    );
  }

  const isCompleted = activity.status === "Completed";
  const statusCfg = getStatusConfig(activity.status);
  const priorityCfg = getPriorityConfig(activity.priority);
  const iconColorCls = getActivityIconColor(activity.activityType);

  return (
    <div className="p-2">
      {/* ── Back navigation ── */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => router.back()}
          className="text-md text-gray-600 cursor-pointer flex items-center gap-1"
        >
          <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />{" "}
          {t("common.back")}
        </button>
      </div>

      {/* ── Hero Header Card ── */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden mb-6">
        <div className="bg-[#152B40] px-6 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            {/* Left: icon + title */}
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl ${iconColorCls} flex items-center justify-center shadow-md shrink-0`}
              >
                {getActivityIconBig(activity.activityType)}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-0.5">
                  {t("activities.detail.typeActivity", {
                    type: enumLabel("type", activity.activityType),
                  })}
                </p>
                <h1 className="text-xl font-semibold text-white leading-tight">
                  {activity.subject || t("activities.detail.untitled")}
                </h1>
                {activity.relatedToName && (
                  <p className="text-sm text-gray-400 mt-0.5 flex items-center gap-1">
                    <FiLink className="text-xs" />
                    {enumLabel("relatedType", activity.relatedToType)} —{" "}
                    {activity.relatedToName}
                  </p>
                )}
              </div>
            </div>

            {/* Right: badges + action */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Priority badge */}
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${priorityCfg.bg} ${priorityCfg.text} ${priorityCfg.border}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${priorityCfg.dot}`}
                />
                {enumLabel("priority", activity.priority) || "—"}
              </span>

              {/* Status badge */}
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
              >
                {statusCfg.icon}
                {enumLabel("status", activity.status) || "—"}
              </span>

              {/* Complete button */}
              {!isCompleted && (
                <Button
                  variant="danger"
                  onClick={() => {
                    setOutcome(activity.outcome || "");
                    setCompleteDialogOpen(true);
                  }}
                >
                  <FiCheckCircle className="me-1" />
                  {t("activities.detail.completeActivity")}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Meta footer strip */}
        <div className="bg-gray-50 border-t border-gray-100 px-6 py-2.5 flex flex-wrap gap-6 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <FiCalendar className="text-gray-400" />
            <span className="font-medium text-gray-600">
              {t("activities.detail.created")}
            </span>
            {formatDateOnly(activity.createdOn, lang)}
          </span>
          {activity.modifyOn && (
            <span className="flex items-center gap-1.5">
              <FiClock className="text-gray-400" />
              <span className="font-medium text-gray-600">
                {t("activities.detail.lastModified")}
              </span>
              {formatDateOnly(activity.modifyOn, lang)}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <FiBell className="text-gray-400" />
            <span className="font-medium text-gray-600">
              {t("activities.detail.reminder")}
            </span>
            {activity.isReminderSet
              ? t("activities.detail.reminderActive")
              : t("activities.detail.reminderNotSet")}
          </span>
        </div>
      </div>

      {/* ── Content Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* ── Column 1: Activity Info ── */}
        <InfoCard
          title={t("activities.detail.cards.info")}
          icon={FiTag}
          iconColor="text-violet-400"
        >
          <div className="space-y-0.5">
            <DataField label={t("activities.detail.fields.type")}>
              <span className="flex items-center gap-1.5">
                {enumLabel("type", activity.activityType) || "—"}
              </span>
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.priority")}>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityCfg.bg} ${priorityCfg.text} ${priorityCfg.border}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${priorityCfg.dot}`}
                />
                {enumLabel("priority", activity.priority) || "—"}
              </span>
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.status")}>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
              >
                {statusCfg.icon}
                {enumLabel("status", activity.status) || "—"}
              </span>
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.duration")}>
              {activity.durationMinutes ? (
                <span className="flex items-center gap-1.5">
                  <FiClock className="text-gray-400 text-sm" />
                  {t("activities.detail.minutes", {
                    count: Number(activity.durationMinutes),
                  })}
                </span>
              ) : (
                "—"
              )}
            </DataField>
          </div>
        </InfoCard>

        {/* ── Column 2: People & Relations ── */}
        <InfoCard
          title={t("activities.detail.cards.people")}
          icon={FiUser}
          iconColor="text-blue-400"
        >
          <div className="space-y-0.5">
            <DataField label={t("activities.detail.fields.assignedTo")}>
              {activity.assignedToName || activity.assignedToId ? (
                <span className="flex items-center gap-2 capitalize">
                  <span className="w-7 h-7 rounded-full bg-[#152B40] text-white text-xs font-bold flex items-center justify-center">
                    {(assingedUserName || "?")[0].toUpperCase()}
                  </span>
                  {assingedUserName}
                </span>
              ) : (
                "—"
              )}
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.relatedTo")}>
              {activity.relatedToType ? (
                <div>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-medium">
                    {enumLabel("relatedType", activity.relatedToType)}
                  </span>
                  {activity.relatedToName && (
                    <p className="mt-1 text-sm text-gray-800">
                      {activity.relatedToName}
                    </p>
                  )}
                </div>
              ) : (
                "—"
              )}
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.reminder")}>
              {activity.isReminderSet ? (
                <span className="flex items-center gap-1.5 text-amber-600">
                  <FiBell className="text-sm" />
                  {formatDate(activity.reminderDateTime, lang)}
                </span>
              ) : (
                <span className="text-gray-400 text-sm">
                  {t("activities.detail.noReminder")}
                </span>
              )}
            </DataField>
          </div>
        </InfoCard>

        {/* ── Column 3: Dates ── */}
        <InfoCard
          title={t("activities.detail.cards.timeline")}
          icon={FiCalendar}
          iconColor="text-emerald-400"
        >
          <div className="space-y-0.5">
            <DataField label={t("activities.detail.fields.startDate")}>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                {formatDate(activity.startDate, lang)}
              </span>
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.dueDate")}>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                {formatDate(activity.dueDate, lang)}
              </span>
            </DataField>
            <Divider />
            <DataField label={t("activities.detail.fields.completedOn")}>
              {activity.completedOn ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  {formatDate(activity.completedOn, lang)}
                </span>
              ) : (
                <span className="text-gray-400 text-sm">
                  {t("activities.detail.notCompleted")}
                </span>
              )}
            </DataField>
          </div>
        </InfoCard>
      </div>

      {/* ── Bottom row: Description + Outcome ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Description */}
        <InfoCard
          title={t("activities.detail.cards.description")}
          icon={FiAlignLeft}
          iconColor="text-gray-400"
        >
          {activity.description ? (
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {activity.description}
            </p>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <FiAlignLeft className="text-3xl text-gray-200 mb-2" />
              <p className="text-sm text-gray-400 italic">
                {t("activities.detail.noDescription")}
              </p>
            </div>
          )}
        </InfoCard>

        {/* Outcome */}
        <InfoCard
          title={t("activities.detail.cards.outcome")}
          icon={FiCheckCircle}
          iconColor="text-emerald-400"
        >
          {activity.outcome ? (
            <div>
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border mb-3 ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
              >
                {statusCfg.icon}
                {t("activities.detail.activityStatus", {
                  status: enumLabel("status", activity.status),
                })}
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {activity.outcome}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <MdOutlinePendingActions className="text-3xl text-gray-200 mb-2" />
              <p className="text-sm text-gray-400 italic">
                {t("activities.detail.noOutcome")}
              </p>
              {!isCompleted && (
                <button
                  onClick={() => {
                    setOutcome("");
                    setCompleteDialogOpen(true);
                  }}
                  className="mt-3 text-xs font-medium text-blue-500 hover:underline"
                >
                  {t("activities.detail.markCompleteLink")}
                </button>
              )}
            </div>
          )}
        </InfoCard>
      </div>

      {/* ── Complete Activity Dialog ── */}
      <Dialog open={completeDialogOpen} onOpenChange={setCompleteDialogOpen}>
        <DialogContent className="max-w-lg p-0 overflow-hidden rounded-2xl shadow-2xl">
          <DialogHeader>
            <div className="bg-[#152B40] text-white px-6 py-5">
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {t("activities.detail.dialog.title")}
                  </h2>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-5">
            {/* Activity summary card */}
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <div
                className={`w-9 h-9 rounded-lg ${iconColorCls} flex items-center justify-center shrink-0`}
              >
                {getActivityIconBig(activity.activityType)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-800 text-sm truncate">
                  {activity.subject}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {enumLabel("type", activity.activityType)} ·{" "}
                  {activity.assignedToName || t("activities.detail.unassigned")}
                </p>
              </div>
              <span
                className={`ms-auto shrink-0 text-xs px-2.5 py-1 rounded-full font-semibold border ${priorityCfg.bg} ${priorityCfg.text} ${priorityCfg.border}`}
              >
                {enumLabel("priority", activity.priority)}
              </span>
            </div>

            {/* Outcome textarea */}
            <div>
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5 mb-2">
                {t("activities.detail.dialog.outcomeLabel")}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder={t("activities.detail.dialog.outcomePlaceholder")}
                rows={4}
                className="w-full border border-gray-200 rounded-xl p-3.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#446986]/40 focus:border-[#446986] resize-none transition-all"
              />
              <p className="text-xs text-gray-400 mt-1">
                {t("activities.detail.characters", { count: outcome.length })}
              </p>
            </div>

            {/* Footer actions */}
            <div className="flex justify-end gap-3 pt-1">
              <DialogClose asChild>
                <Button variant="outline" type="button" className="rounded-lg">
                  {t("common.cancel")}
                </Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={handleCompleteSubmit}
                disabled={isCompleting || !outcome.trim()}
                className="rounded-lg"
              >
                <FiCheckCircle className="me-1.5" />
                {isCompleting
                  ? t("activities.detail.dialog.completing")
                  : t("activities.detail.dialog.markComplete")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ActivityDetailPage;
