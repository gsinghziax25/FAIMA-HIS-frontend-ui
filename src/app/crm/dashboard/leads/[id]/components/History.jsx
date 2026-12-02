"use client";
import { useAuditTrailByEntityQuery } from "@/features/api/activityApi";
import { useAuth } from "@/hooks/useAuth";
import React from "react";
import { IoMdTime } from "react-icons/io";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, timeLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { useTranslation } from "react-i18next";

const formatDate = (d, lang) => {
    const date = new Date(d);
    return `${date.toLocaleDateString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
    })} ${date.toLocaleTimeString(timeLocale(lang), {
        hour: "2-digit",
        minute: "2-digit",
    })}`;
};

const formatDateShort = (d, lang) =>
    new Date(d).toLocaleDateString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

const safeParseJson = (str) => {
    if (!str) return null;
    try {
        return JSON.parse(str);
    } catch {
        return null;
    }
};

// Human-readable labels for known JSON keys (dictionary key under leadsD.history.fields)
const FIELD_KEYS = {
    IsConverted: "isConverted",
    ConvertedOn: "convertedOn",
    LifecycleStage: "lifecycleStage",
    ConvertedContactId: "contactId",
    ConvertedAccountId: "accountId",
    ConvertedPatientId: "patientId",
    Status: "status",
    AssignedTo: "assignedTo",
    Priority: "priority",
    Name: "name",
    Email: "email",
    Phone: "phone",
    Source: "source",
};

const fieldLabel = (key, t) => {
    if (FIELD_KEYS[key]) return t(`leadsD.history.fields.${FIELD_KEYS[key]}`);
    // Fallback: split camelCase  "SomeThing" → "Some Thing"
    return key.replace(/([A-Z])/g, " $1").trim();
};

// Is an ID-like field (we render these as truncated pills, not diff rows)
const isIdField = (key) =>
    key.toLowerCase().endsWith("id") && key !== "entityId";

const isDateString = (val) =>
    typeof val === "string" && /^\d{4}-\d{2}-\d{2}T/.test(val);

const formatValue = (val, t, lang) => {
    if (val === null || val === undefined || val === "") return "—";
    if (typeof val === "boolean") return val ? t("common.yes") : t("common.no");
    if (isDateString(val)) return formatDateShort(val, lang);
    return String(val);
};

// Badge colour per action type
const actionColor = (action) => {
    const map = {
        Convert: "bg-purple-100 text-purple-700",
        Update: "bg-blue-100   text-blue-700",
        Create: "bg-green-100  text-green-700",
        Delete: "bg-red-100    text-red-700",
        Assign: "bg-amber-100  text-amber-700",
        StatusChange: "bg-teal-100   text-teal-700",
    };
    return map[action] || "bg-gray-100 text-gray-600";
};

// ─── DiffRow ──────────────────────────────────────────────────────────────────

const DiffRow = ({ label, oldVal, newVal, isNewRecord }) => {
    const t = useT("crm");
    const { i18n } = useTranslation();
    const lang = i18n.language;
    const hasOld = oldVal !== null && oldVal !== undefined && oldVal !== "";

    return (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm py-1 border-b border-gray-50 last:border-0">
            <span className="text-gray-400 w-36 shrink-0 text-xs">{label}</span>

            {isNewRecord || !hasOld ? (
                // No previous value — just show the new value
                <span className="font-medium text-[#152B40]">{formatValue(newVal, t, lang)}</span>
            ) : (
                // Show diff: old ──→ new
                <span className="flex items-center gap-1.5">
                    <span className="line-through text-red-400 bg-red-50 px-1.5 py-0.5 rounded text-xs">
                        {formatValue(oldVal, t, lang)}
                    </span>
                    <span className="text-gray-300 text-xs inline-block rtl:rotate-180">→</span>
                    <span className="font-medium text-green-700 bg-green-50 px-1.5 py-0.5 rounded text-xs">
                        {formatValue(newVal, t, lang)}
                    </span>
                </span>
            )}
        </div>
    );
};

// ─── TimelineItem ─────────────────────────────────────────────────────────────

const TimelineItem = ({ item, isLast }) => {
    const t = useT("crm");
    const { i18n } = useTranslation();
    const lang = i18n.language;
    const newVals = safeParseJson(item.newValues);
    const oldVals = safeParseJson(item.oldValues);
    const hasOldData = !!oldVals;

    // Separate regular fields from ID fields
    const allKeys = newVals ? Object.keys(newVals) : [];
    const diffKeys = allKeys.filter((k) => !isIdField(k));
    const idKeys = allKeys.filter((k) => isIdField(k));

    return (
        <div className="relative flex gap-4">
            {/* Dot + spine */}
            <div className="flex flex-col items-center shrink-0">
                <div className="w-3 h-3 rounded-full bg-[#152B40] border-2 border-white shadow-sm mt-1 z-10" />
                {!isLast && <div className="w-[2px] bg-gray-200 flex-1 mt-1" />}
            </div>

            {/* Card */}
            <div className="flex-1 pb-6">
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${actionColor(item.action)}`}>
                                {item.action
                                    ? t(`leadsD.history.action.${keySlug(item.action)}`, { defaultValue: item.action })
                                    : item.action}
                            </span>
                            {item.changedByName ? (
                                <span className="text-xs text-gray-500">
                                    {t("leadsD.history.by")} <span className="font-medium text-gray-700">{item.changedByName}</span>
                                </span>
                            ) : null}
                        </div>
                        <span className="text-xs text-gray-400"><bdi>{formatDate(item.createdAt, lang)}</bdi></span>
                    </div>

                    {/* Diff rows */}
                    <div className="px-4 py-2">
                        {diffKeys.length > 0 ? (
                            diffKeys.map((key) => (
                                <DiffRow
                                    key={key}
                                    label={fieldLabel(key, t)}
                                    oldVal={hasOldData ? oldVals?.[key] : null}
                                    newVal={newVals[key]}
                                    isNewRecord={!hasOldData}
                                />
                            ))
                        ) : (
                            <p className="text-sm text-gray-400 italic py-1">{t("leadsD.history.noDetails")}</p>
                        )}
                    </div>

                    {/* ID pills — truncated, shown as metadata */}
                    {idKeys.length > 0 && (
                        <div className="px-4 pb-3 flex flex-wrap gap-1.5">
                            {idKeys.map((k) => (
                                <span
                                    key={k}
                                    title={`${fieldLabel(k, t)}: ${newVals[k]}`}
                                    className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md cursor-default"
                                >
                                    {fieldLabel(k, t)}: <bdi>{String(newVals[k]).slice(0, 8)}…</bdi>
                                </span>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

// ─── History ──────────────────────────────────────────────────────────────────

const History = ({ leadId }) => {
    const t = useT("crm");
    const { user } = useAuth();
    const tenantId = user?.userData?.user?.tenantId;

    const { data, isLoading, isError } = useAuditTrailByEntityQuery({
        entityType: "Lead",
        entityId: leadId,
        tenantId,
    });

    const historyData = data?.data || [];
    const sorted = [...historyData].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // ── Loading skeleton ──
    if (isLoading) {
        return (
            <div className="flex flex-col gap-2 pt-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                        <div className="flex flex-col items-center shrink-0">
                            <div className="w-3 h-3 rounded-full bg-gray-200 mt-1" />
                            <div className="w-[2px] bg-gray-100 flex-1 mt-1 min-h-[60px]" />
                        </div>
                        <div className="flex-1 pb-5">
                            <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // ── Error ──
    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
                <span className="text-3xl">⚠️</span>
                <p className="text-sm text-gray-400">{t("leadsD.history.loadError")}</p>
            </div>
        );
    }

    // ── Empty ──
    if (sorted.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-14 text-center border-dashed border-2 border-gray-200 rounded-lg gap-4">
                {/* Icon container */}
                <div className=" mb-2">
                    <IoMdTime className="w-12 h-12 text-gray-300" />
                </div>

                {/* Title */}
                <h3 className="text-md font-medium text-gray-500">
                    {t("leadsD.history.empty")}
                </h3>

            </div>
        );
    }

    // ── Timeline ──
    return (
        <div className="pt-2 max-h-120 overflow-y-auto">
            {sorted.map((item, i) => (
                <TimelineItem
                    key={item.id}
                    item={item}
                    isLast={i === sorted.length - 1}
                />
            ))}
        </div>
    );
};

export default History;