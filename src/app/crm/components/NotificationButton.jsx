"use client"

import { useState, useCallback } from "react"
import { IoNotificationsOutline } from "react-icons/io5"
import { AlertTriangle, Clock, UserPlus, CheckCircle2, Zap, Bell } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
} from "@/components/ui/dropdown-menu"
import { useNotificationsQuery, useMarkNotificationsReadMutation } from "@/features/api/crmApi"
import { useCrmRealtime } from "@/hooks/useCrmRealtime"
import dayjs from "dayjs"
import { useEffect } from "react"
import { useT } from "@/lib/i18n/useT"
import { keySlug } from "@/lib/i18n/slug"
import { useDirection } from "@/context/DirectionContext"

// ─────────────────────────────────────────────────────────────────────────────
// Type Registry
// Add new notification types here; unknown types get an auto-generated config.
// ─────────────────────────────────────────────────────────────────────────────

const TYPE_REGISTRY = {
    LeadAssigned: {
        label: "Lead assigned",
        icon: UserPlus,
        iconBg: "bg-green-50",
        iconColor: "text-green-700",
        tagBg: "bg-green-50",
        tagColor: "text-green-800",
    },
    ActivityDue: {
        label: "Reminder",
        icon: Clock,
        iconBg: "bg-blue-50",
        iconColor: "text-blue-700",
        tagBg: "bg-blue-50",
        tagColor: "text-blue-800",
    },
    ActivityReminder: {
        label: "Reminder",
        icon: Clock,
        iconBg: "bg-blue-50",
        iconColor: "text-blue-700",
        tagBg: "bg-blue-50",
        tagColor: "text-blue-800",
    },
    ActivityOverdue: {
        label: "Overdue",
        icon: AlertTriangle,
        iconBg: "bg-red-50",
        iconColor: "text-red-700",
        tagBg: "bg-red-50",
        tagColor: "text-red-800",
    },
    LeadConverted: {
        label: "Lead converted",
        icon: CheckCircle2,
        iconBg: "bg-teal-50",
        iconColor: "text-teal-700",
        tagBg: "bg-teal-50",
        tagColor: "text-teal-800",
    },
    WorkflowTriggered: {
        label: "Workflow",
        icon: Zap,
        iconBg: "bg-purple-50",
        iconColor: "text-purple-700",
        tagBg: "bg-purple-50",
        tagColor: "text-purple-800",
    },
    WorkflowExecuted: {
        label: "Workflow",
        icon: Zap,
        iconBg: "bg-purple-50",
        iconColor: "text-purple-700",
        tagBg: "bg-purple-50",
        tagColor: "text-purple-800",
    },
}

const FALLBACK_PALETTE = [
    { iconBg: "bg-amber-50", iconColor: "text-amber-700", tagBg: "bg-amber-50", tagColor: "text-amber-800" },
    { iconBg: "bg-pink-50", iconColor: "text-pink-700", tagBg: "bg-pink-50", tagColor: "text-pink-800" },
    { iconBg: "bg-orange-50", iconColor: "text-orange-700", tagBg: "bg-orange-50", tagColor: "text-orange-800" },
    { iconBg: "bg-slate-50", iconColor: "text-slate-600", tagBg: "bg-slate-50", tagColor: "text-slate-700" },
]

const runtimeConfigCache = {}
let fallbackCursor = 0

function getTypeConfig(type) {
    if (TYPE_REGISTRY[type]) return TYPE_REGISTRY[type]
    if (runtimeConfigCache[type]) return runtimeConfigCache[type]

    const label = type
        .replace(/([A-Z])/g, " $1")
        .trim()
        .replace(/^\w/, (c) => c.toUpperCase())

    const palette = FALLBACK_PALETTE[fallbackCursor % FALLBACK_PALETTE.length]
    fallbackCursor++

    runtimeConfigCache[type] = { label, icon: Bell, ...palette }
    return runtimeConfigCache[type]
}

// Display label for a notification type (the type key itself is kept as-is for filtering).
function typeLabel(t, type) {
    return t(`crmComponents.notifications.types.${keySlug(type)}`, {
        defaultValue: getTypeConfig(type).label,
    })
}

// "5 minutes ago" style text, translated with plural keys (Western digits in both languages).
function relativeTimeText(t, iso) {
    const secs = Math.max(0, dayjs().diff(dayjs(iso), "second"))
    if (!Number.isFinite(secs)) return ""
    if (secs < 45) return t("crmComponents.notifications.time.fewSeconds")
    const days = secs / 86400
    if (secs < 2700) return t("crmComponents.notifications.time.minute", { count: Math.max(1, Math.round(secs / 60)) })
    if (secs < 79200) return t("crmComponents.notifications.time.hour", { count: Math.max(1, Math.round(secs / 3600)) })
    if (days < 26) return t("crmComponents.notifications.time.day", { count: Math.max(1, Math.round(days)) })
    if (days < 320) return t("crmComponents.notifications.time.month", { count: Math.max(1, Math.round(days / 30.4)) })
    return t("crmComponents.notifications.time.year", { count: Math.max(1, Math.round(days / 365)) })
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab builder
// ─────────────────────────────────────────────────────────────────────────────

function buildTabs(notifications, unreadCount, t) {
    const seen = new Set()
    const orderedTypes = []
    for (const n of notifications) {
        if (!seen.has(n.notificationType)) {
            seen.add(n.notificationType)
            orderedTypes.push(n.notificationType)
        }
    }
    return [
        { key: "all", label: t("crmComponents.notifications.tabs.all"), count: notifications.length },
        { key: "unread", label: t("crmComponents.notifications.tabs.unread"), count: unreadCount },
        ...orderedTypes.map((type) => ({
            key: type,
            label: typeLabel(t, type),
            count: notifications.filter((n) => n.notificationType === type).length,
        })),
    ]
}

// ─────────────────────────────────────────────────────────────────────────────
// Toast item
// ─────────────────────────────────────────────────────────────────────────────

const ToastItem = ({ toast, onDismiss }) => {
    const t = useT("crm")
    const cfg = getTypeConfig(toast.type ?? "NewNotification")
    const Icon = cfg.icon

    useEffect(() => {
        const timer = setTimeout(() => onDismiss(toast.id), 5000)
        return () => clearTimeout(timer)
    }, [toast.id, onDismiss])

    return (
        <div className="crm-toast-item flex items-start gap-3 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 w-80"
            style={{ animation: "slideInRight 0.3s ease-out" }}
        >
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${cfg.iconBg}`}>
                <Icon className={`w-3.5 h-3.5 ${cfg.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-gray-800 truncate">{toast.title}</p>
                <p className="text-[12px] text-gray-500 mt-0.5 line-clamp-2">{toast.message}</p>
            </div>
            <button
                onClick={() => onDismiss(toast.id)}
                aria-label={t("common.close")}
                className="text-gray-400 hover:text-gray-600 text-xs mt-0.5 shrink-0"
            >
                ✕
            </button>
        </div>
    )
}

const ToastContainer = ({ toasts, onDismiss }) => {
    if (!toasts.length) return null
    return (
        <div className="fixed bottom-5 end-5 z-9999 flex flex-col gap-2" style={{ pointerEvents: "all" }}>
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
            ))}
        </div>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// Notification item row
// ─────────────────────────────────────────────────────────────────────────────

const NotificationItem = ({ item, onMarkRead }) => {
    const t = useT("crm")
    const cfg = getTypeConfig(item.notificationType)
    const Icon = cfg.icon

    return (
        <button
            onClick={() => !item.isRead && onMarkRead(item.id)}
            className={`w-full flex gap-3 p-3 text-start border-b border-gray-100 last:border-none transition-colors hover:bg-gray-50 ${!item.isRead ? "bg-blue-50/60 hover:bg-blue-50" : ""}`}
        >
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${cfg.iconBg}`}>
                <Icon className={`w-3.5 h-3.5 ${cfg.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
                <span className={`inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded mb-1 ${cfg.tagBg} ${cfg.tagColor}`}>
                    {typeLabel(t, item.notificationType)}
                </span>
                <p className="text-[13px] font-medium text-gray-800 truncate leading-snug">{item.title}</p>
                <p className="text-[12px] text-gray-500 mt-0.5 line-clamp-2 leading-snug">{item.message}</p>
                <p className="text-[11px] text-gray-400 mt-1">{relativeTimeText(t, item.createdAt)}</p>
            </div>
            {!item.isRead
                ? <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                : <span className="w-2 shrink-0" />
            }
        </button>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// Connection status dot (on the bell icon)
// ─────────────────────────────────────────────────────────────────────────────

const ConnectionDot = ({ status }) => {
    const t = useT("crm")
    if (status === "connected") return (
        <span title={t("crmComponents.notifications.realtimeConnected")}
            className="absolute -bottom-0.5 -end-0.5 w-2.5 h-2.5 bg-green-400 border-2 border-white rounded-full" />
    )
    if (status === "reconnecting") return (
        <span title={t("crmComponents.notifications.reconnecting")}
            className="absolute -bottom-0.5 -end-0.5 w-2.5 h-2.5 bg-yellow-400 border-2 border-white rounded-full animate-pulse" />
    )
    return null
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

const NotificationButton = ({ tenantId, userId, enabled = true }) => {
    const t = useT("crm")
    const { direction } = useDirection()
    const [activeTab, setActiveTab] = useState("all")
    const effectiveTenantId = enabled ? tenantId : null
    const effectiveUserId = enabled ? userId : null

    // ── REST: initial load + 60s fallback polling ──────────────────────────
    const { data, isLoading, refetch } = useNotificationsQuery(
        { tenantId: effectiveTenantId, userId: effectiveUserId },
        { skip: !effectiveTenantId || !effectiveUserId, pollingInterval: 60_000 }
    )
    const [markRead] = useMarkNotificationsReadMutation()

    // ── SignalR real-time events via custom hook ───────────────────────────
    const { realtimeItems, toasts, connStatus, dismissToast, clearRealtime } = useCrmRealtime({
        userId: effectiveUserId,
        tenantId: effectiveTenantId,
        onLeadAssigned: refetch,   // refresh REST list whenever a lead is assigned
    })

    // Merge: prepend any realtime items not yet in the server list
    const serverNotifications = data?.data ?? []
    const notifications = (() => {
        if (!realtimeItems.length) return serverNotifications
        const serverIds = new Set(serverNotifications.map((n) => n.id))
        const fresh = realtimeItems.filter((n) => !serverIds.has(n.id))
        return [...fresh, ...serverNotifications]
    })()

    // Clear stale realtime items once the REST response has caught up
    useEffect(() => {
        if (serverNotifications.length && realtimeItems.length) {
            const serverIds = new Set(serverNotifications.map((n) => n.id))
            const allAbsorbed = realtimeItems.every((n) => serverIds.has(n.id))
            if (allAbsorbed) clearRealtime()
        }
    }, [serverNotifications, realtimeItems, clearRealtime])

    const unreadCount = notifications.filter((n) => !n.isRead).length
    const tabs = buildTabs(notifications, unreadCount, t)

    const filtered =
        activeTab === "all" ? notifications :
            activeTab === "unread" ? notifications.filter((n) => !n.isRead) :
                notifications.filter((n) => n.notificationType === activeTab)

    // ── Mark read ──────────────────────────────────────────────────────────
    const handleMarkRead = useCallback((id) => {
        markRead({ tenantId, userId, notificationIds: [id] })
    }, [markRead, tenantId, userId])

    const handleMarkAllRead = useCallback(() => {
        markRead({ tenantId, userId, notificationIds: null })
    }, [markRead, tenantId, userId])

    return (
        <>
            {/* Global toast layer */}
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />

            <DropdownMenu dir={direction}>
                <DropdownMenuTrigger asChild>
                    <button className="relative w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 group hover:bg-red-100 transition-colors cursor-pointer ms-2">
                        <IoNotificationsOutline className="w-6 h-6 text-gray-600 group-hover:text-red-600" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-0.5 -end-0.5 min-w-4.25 h-4.25 px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-medium rounded-full border-2 border-white">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                        <ConnectionDot status={connStatus} />
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-90 p-0 shadow-lg" align="end">

                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <span className="text-[16px] font-medium text-gray-900">{t("crmComponents.notifications.title")}</span>
                            {unreadCount > 0 && (
                                <span className="text-[11px] font-medium bg-blue-50 text-blue-800 px-2 py-0.5 rounded-full">
                                    {t("crmComponents.notifications.unreadCount", { n: unreadCount })}
                                </span>
                            )}
                            {connStatus === "connected" && (
                                <span className="flex items-center gap-1 text-[10px] text-green-600 font-medium">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                                    {t("crmComponents.notifications.live")}
                                </span>
                            )}
                            {connStatus === "reconnecting" && (
                                <span className="text-[10px] text-yellow-600 font-medium">{t("crmComponents.notifications.reconnecting")}</span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="text-[12px] text-gray-500 hover:text-gray-800 hover:underline"
                            >
                                {t("crmComponents.notifications.markAllRead")}
                            </button>
                        )}
                    </div>

                    {/* Dynamic tabs */}
                    <div className="flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-gray-100 px-4">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`shrink-0 flex items-center gap-1 text-[12px] py-2 me-4 border-b-2 transition-colors whitespace-nowrap
                                    ${activeTab === tab.key
                                        ? "border-gray-900 text-gray-900 font-medium"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                {tab.label}
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full
                                    ${activeTab === tab.key
                                        ? "bg-blue-50 text-blue-800"
                                        : "bg-gray-100 text-gray-500"
                                    }`}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Notification list */}
                    <div className="max-h-100 overflow-y-auto">
                        {isLoading && (
                            <p className="p-4 text-[13px] text-gray-400 text-center">{t("common.loading")}</p>
                        )}
                        {!isLoading && !filtered.length && (
                            <p className="p-8 text-[13px] text-gray-400 text-center">{t("crmComponents.notifications.empty")}</p>
                        )}
                        {filtered.map((item) => (
                            <NotificationItem key={item.id} item={item} onMarkRead={handleMarkRead} />
                        ))}
                    </div>

                </DropdownMenuContent>
            </DropdownMenu>

            {/* Slide-in animation for toasts */}
            <style>{`
                .crm-toast-item { --crm-toast-from: 60px; }
                [dir="rtl"] .crm-toast-item { --crm-toast-from: -60px; }
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(var(--crm-toast-from, 60px)); }
                    to   { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </>
    )
}

export default NotificationButton
