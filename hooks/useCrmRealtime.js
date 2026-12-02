"use client"

/**
 * useCrmRealtime.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Subscribes to all CRM SignalR push events and exposes:
 *   - realtimeItems  : notification objects injected before the next REST poll
 *   - toasts         : active toast messages (auto-expire after 5 s)
 *   - connStatus     : "connected" | "reconnecting" | "disconnected"
 *   - dismissToast   : remove a toast by id
 *   - clearRealtime  : flush the in-memory realtime list (call after REST refetch)
 *
 * Events handled:
 *   NewNotification  – any notification created for the user
 *   LeadAssigned     – a lead was assigned to the current user
 *   ActivityReminder – an activity reminder is due
 *   WorkflowExecuted – a workflow action was executed on a lead
 *
 * Usage:
 *   const { realtimeItems, toasts, connStatus, dismissToast } =
 *       useCrmRealtime({ userId, tenantId, onLeadAssigned })
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useRef, useCallback } from "react"
import { useSignalRConnection } from "./useSignalRConnection"

let _toastIdCounter = 0

/**
 * @param {object}   params
 * @param {string}   params.userId            - Current user id
 * @param {string}   params.tenantId          - Current tenant id
 * @param {Function} [params.onLeadAssigned]  - Extra callback fired on LeadAssigned
 *                                              (e.g. `refetch` the lead list)
 */
export function useCrmRealtime({ userId, tenantId, onLeadAssigned }) {
    const enabled = Boolean(userId && tenantId)

    // ── SignalR connection ───────────────────────────────────────────────────
    const { connection, status: connStatus } = useSignalRConnection({
        userId,
        enabled,
    })

    // ── Local state ─────────────────────────────────────────────────────────
    const [realtimeItems, setRealtimeItems] = useState([])
    const [toasts, setToasts] = useState([])
    const registeredRef = useRef(false)

    // ── Helpers ─────────────────────────────────────────────────────────────

    const pushToast = useCallback((title, message, type) => {
        const id = ++_toastIdCounter
        setToasts((prev) => [...prev, { id, title, message, type }])
    }, [])

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
    }, [])

    const injectNotification = useCallback((notification) => {
        setRealtimeItems((prev) => {
            if (prev.some((n) => n.id === notification.id)) return prev
            return [{ ...notification, isRead: false }, ...prev]
        })
    }, [])

    const clearRealtime = useCallback(() => {
        setRealtimeItems([])
    }, [])

    // ── Register SignalR event handlers ─────────────────────────────────────
    useEffect(() => {
        if (!enabled || !connection || registeredRef.current) return
        registeredRef.current = true

        // ── NewNotification ──────────────────────────────────────────────
        connection.on("NewNotification", (notification) => {
            injectNotification({
                ...notification,
                notificationType: notification.notificationType ?? "NewNotification",
            })
            pushToast(
                notification.title ?? "New Notification",
                notification.message ?? "",
                notification.notificationType ?? "NewNotification"
            )
        })

        // ── LeadAssigned ─────────────────────────────────────────────────
        connection.on("LeadAssigned", (data) => {
            const item = {
                id: `rt-la-${Date.now()}`,
                title: "Lead Assigned",
                message: data.leadName
                    ? `${data.leadName} has been assigned to you`
                    : "A lead has been assigned to you",
                notificationType: "LeadAssigned",
                createdAt: new Date().toISOString(),
                isRead: false,
                ...data,
            }
            injectNotification(item)
            pushToast(item.title, item.message, "LeadAssigned")
            onLeadAssigned?.()
        })

        // ── ActivityReminder ─────────────────────────────────────────────
        connection.on("ActivityReminder", (data) => {
            const item = {
                id: `rt-ar-${Date.now()}`,
                title: data.title ?? "Activity Reminder",
                message: data.message ?? "You have an upcoming activity",
                notificationType: "ActivityReminder",
                createdAt: new Date().toISOString(),
                isRead: false,
                ...data,
            }
            injectNotification(item)
            pushToast(item.title, item.message, "ActivityReminder")
        })

        // ── WorkflowExecuted ─────────────────────────────────────────────
        connection.on("WorkflowExecuted", (data) => {
            const item = {
                id: `rt-we-${Date.now()}`,
                title: data.title ?? "Workflow Executed",
                message: data.message ?? "A workflow action was executed on a lead",
                notificationType: "WorkflowExecuted",
                createdAt: new Date().toISOString(),
                isRead: false,
                ...data,
            }
            injectNotification(item)
            pushToast(item.title, item.message, "WorkflowExecuted")
        })

        // ── Cleanup: deregister all handlers ─────────────────────────────
        return () => {
            connection.off("NewNotification")
            connection.off("LeadAssigned")
            connection.off("ActivityReminder")
            connection.off("WorkflowExecuted")
            registeredRef.current = false
        }
    }, [enabled, connection, injectNotification, pushToast, onLeadAssigned])

    return {
        /** Notifications received in real-time (before next REST poll) */
        realtimeItems,
        /** Active toast queue */
        toasts,
        /** "connected" | "reconnecting" | "disconnected" */
        connStatus,
        /** Remove a toast by id */
        dismissToast,
        /** Flush realtimeItems once REST data has been refreshed */
        clearRealtime,
    }
}
