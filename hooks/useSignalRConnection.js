"use client"

/**
 * useSignalRConnection.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages the full lifecycle of the CRM SignalR hub connection.
 *
 * Returns:
 *   connection  – the raw HubConnection (for registering .on() handlers)
 *   status      – "connected" | "reconnecting" | "disconnected"
 *
 * Usage:
 *   const { connection, status } = useSignalRConnection({ userId })
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useRef } from "react"
import { getCrmHubConnection, resetCrmHubConnection } from "@/lib/signalR/crmHub"

/**
 * @param {object} params
 * @param {string | undefined} params.userId   - User ID to join personal group
 * @param {boolean}            [params.enabled] - Pass false to skip connecting
 */
export function useSignalRConnection({ userId, enabled = true }) {
    const [status, setStatus] = useState("disconnected")
    const startedRef = useRef(false)

    useEffect(() => {
        if (!enabled || !userId) return

        const connection = getCrmHubConnection()

        // ── Lifecycle callbacks ──────────────────────────────────────────────
        const onReconnecting = () => setStatus("reconnecting")

        const onReconnected = () => {
            setStatus("connected")
            // Re-join user group after reconnect
            connection.invoke("JoinUserGroup", userId).catch((err) =>
                console.warn("[SignalR] JoinUserGroup failed after reconnect:", err?.message)
            )
        }

        const onClose = () => setStatus("disconnected")

        connection.onreconnecting(onReconnecting)
        connection.onreconnected(onReconnected)
        connection.onclose(onClose)

        // ── Start only once per mount ────────────────────────────────────────
        if (!startedRef.current) {
            startedRef.current = true

            connection
                .start()
                .then(() => {
                    setStatus("connected")
                    return connection.invoke("JoinUserGroup", userId)
                })
                .catch((err) => {
                    console.warn("[SignalR] Connection failed:", err?.message)
                    setStatus("disconnected")
                })
        }

        // ── Cleanup ──────────────────────────────────────────────────────────
        return () => {
            connection.off("reconnecting", onReconnecting)
            connection.off("reconnected", onReconnected)
            connection.off("close", onClose)

            connection.stop().catch(() => { })
            resetCrmHubConnection()
            startedRef.current = false
        }
    }, [userId, enabled])

    return {
        connection: getCrmHubConnection(),
        status,
    }
}
