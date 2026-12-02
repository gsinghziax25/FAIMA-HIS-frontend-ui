import * as signalR from "@microsoft/signalr"

const HUB_URL = "https://crm.faima.ai/hubs/crm-notifications"

function getAccessToken() {
    try {
        const raw = localStorage.getItem("hisuser")
        if (!raw) return null
        const parsed = JSON.parse(raw)
        return parsed?.userData?.access ?? null
    } catch {
        return null
    }
}

/**
 * Singleton connection instance.
 * Created once and reused so multiple callers share the same socket.
 * @type {signalR.HubConnection | null}
 */
let _connection = null

/**
 * Returns the singleton HubConnection, creating it on first call.
 * Call `connection.start()` / `connection.stop()` from your hook.
 */
export function getCrmHubConnection() {
    if (_connection) return _connection

    _connection = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
            accessTokenFactory: getAccessToken,
        })
        .withAutomaticReconnect([0, 2_000, 5_000, 10_000, 30_000])
        .configureLogging(signalR.LogLevel.Warning)
        .build()

    return _connection
}

export function resetCrmHubConnection() {
    _connection = null
}
