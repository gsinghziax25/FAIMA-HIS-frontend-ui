# FAIMA-HIS Frontend — Technical Documentation

> **Version:** 0.1.0 | **Framework:** Next.js 16 (App Router) | **Last Updated:** May 2026

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Folder & Project Structure](#2-folder--project-structure)
3. [Important Source Files](#3-important-source-files)
4. [Architecture & Data Flow](#4-architecture--data-flow)
5. [Important Code Snippets](#5-important-code-snippets)
6. [Best Practices & Improvements](#6-best-practices--improvements)

---

## 1. Project Overview

### Purpose

FAIMA-HIS (Hospital Information System) is a full-featured, enterprise-grade **Healthcare Information System** frontend. It manages the complete clinical and operational lifecycle of a hospital — from patient registration and appointment scheduling to OPD workflows, billing, inventory, and CRM/lead management. It supports multi-tenant, multi-entity deployments with role-based access control.

### Features

| Domain | Capabilities |
|---|---|
| **Authentication** | JWT login, token refresh, OTP/password reset, auto-logout |
| **Patient Management** | Registration, visit history, vitals, diagnosis, prescriptions |
| **Appointments** | Booking, rescheduling, cancellation, check-in, no-show, status history |
| **OPD Workflow** | Nurse station, doctor station, lab, radiology, pharmacy |
| **Billing & Invoice** | Invoice creation/view/return, tax, discounts, vouchers, financial reports |
| **Inventory** | Items, batches, vendors, purchase orders, stock, transactions |
| **Masters** | 100+ configuration masters (geo, clinic, service, diagnosis, medicine, etc.) |
| **CRM** | Leads, pipelines, deals, contacts, activities, email templates, custom fields |
| **Real-time** | SignalR push notifications for new notifications, lead assignments, reminders |
| **Voice Commands** | Browser Web Speech API for hands-free navigation |
| **Internationalization** | English/Arabic (LTR/RTL) toggle with full translations |
| **Super Admin** | Tenant, entity, user, role, and menu management |
| **Reporting** | Financial and operational report generation |

### Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **UI Library** | React 19 |
| **Styling** | Tailwind CSS v4 |
| **Component Library** | shadcn/ui (Radix UI primitives) |
| **State Management** | Redux Toolkit (RTK) + RTK Query |
| **Server Cache** | TanStack React Query v5 |
| **Real-time** | Microsoft SignalR (`@microsoft/signalr`) |
| **Forms** | React Hook Form + Yup validation |
| **Rich Text** | Tiptap editor |
| **Date Handling** | date-fns, dayjs, moment |
| **Charts** | Recharts |
| **Drag & Drop** | @hello-pangea/dnd |
| **PDF / QR** | jsPDF, html2canvas, react-qr-code |
| **Alerts** | SweetAlert2 |
| **Calendar** | react-big-calendar |
| **Language** | JavaScript (JSX) + TypeScript (context) |

### Architecture Summary

The application follows a **feature-sliced, API-first** architecture:

- **Next.js App Router** handles routing and layouts.
- **RTK Query** is the single source of truth for all server state (49+ API slices).
- **Redux slices** manage client-only state (auth, master data, user list, geo).
- **SignalR** provides a real-time push channel for CRM notifications.
- **Role-based routing** (`ProtectedRoute`) redirects users to their designated dashboard (`/dashboard`, `/superAdmin`, `/crm/dashboard`) based on the JWT claims.

---

## 2. Folder & Project Structure

```
FAIMA-HIS-frontend/
├── src/
│   └── app/                        # Next.js App Router root
│       ├── layout.js               # Root layout — fonts, providers, GlobalWrapper
│       ├── globals.css             # Global CSS variables & base styles
│       ├── page.jsx                # Landing/home page
│       ├── login/                  # Login, OTP, password reset pages
│       ├── (app)/
│       │   └── dashboard/          # 113 sub-routes (one per HIS module)
│       ├── crm/                    # CRM dashboard & sub-pages
│       └── superAdmin/             # Super-admin pages
│
├── components/
│   ├── auth/                       # Auth infrastructure components
│   │   ├── providers.js            # Redux + React Query providers wrapper
│   │   ├── GlobalWrapper.js        # Navbar, TokenRefresh, DirectionProvider
│   │   ├── AuthInitializer.js      # Rehydrates auth state from localStorage
│   │   ├── ProtectedRoute.jsx      # Role-based route guard
│   │   ├── PublicRoute.jsx         # Redirects logged-in users away from login
│   │   └── TokenRefresh.js        # Silent token refresh every 5 minutes
│   ├── reuseableComponents/        # Shared UI components
│   │   ├── DataTable.jsx           # Feature-rich table (sort, filter, search)
│   │   ├── Navbar.jsx              # Top navbar with voice commands, language
│   │   ├── calander.jsx            # Appointment calendar widget
│   │   ├── Modal.jsx               # Generic modal wrapper
│   │   ├── Loader.jsx              # Full-screen loading spinner
│   │   ├── Pagination.jsx          # Pagination control
│   │   ├── TableSkeleton.jsx       # Skeleton loading for tables
│   │   └── Editor.jsx              # Tiptap rich-text editor wrapper
│   ├── dashboardComponents/        # Role-specific dashboard views (20 files)
│   │   ├── AdminDashboard.tsx      # Super-admin summary dashboard
│   │   ├── DoctorComponent.jsx     # Doctor workstation dashboard
│   │   ├── NurseComponent.jsx      # Nurse station dashboard
│   │   ├── ReceptionistComponent.jsx
│   │   └── ...                     # (one per role)
│   ├── patient/                    # Patient-related page components
│   ├── invoice/                    # Invoice creation & management components
│   ├── masters/                    # Master data CRUD components
│   ├── formbuilder/                # Custom form control components
│   ├── sidebars/                   # Sidebar navigation components
│   ├── ui/                         # shadcn/ui primitives (button, dialog, etc.)
│   └── VoiceCommandButton*.jsx     # Voice command UI components
│
├── features/
│   ├── api/                        # 49 RTK Query API slices
│   │   ├── baseApi.js              # Shared baseQueryWithReauth (token refresh)
│   │   ├── baseApi2-8.js           # Copies of baseApi for isolated reducerPaths
│   │   ├── authApi.js              # Auth, users, roles, menus, entities, tenants
│   │   ├── appointmentApi.js       # Full appointment lifecycle
│   │   ├── invoiceApi.js           # Invoice CRUD & financial ops
│   │   ├── inventoryApi.js         # Inventory management
│   │   ├── leadApi.js              # CRM leads & lead workflows
│   │   ├── opdMasterApi.js         # OPD master data
│   │   └── ...                     # (one per domain)
│   └── slices/
│       ├── authSlice.js            # Auth state (user, tokens, isLoggedIn)
│       ├── userSlice.js            # In-memory user list CRUD
│       ├── masterSlice.js          # Shared master data (clinicTypes, locations…)
│       └── geoLocationSlice.js     # Geographic data state
│
├── store/
│   └── index.js                    # Redux store — configureStore with all APIs
│
├── hooks/
│   ├── useAuth.js                  # Auth selector + logout helper
│   ├── useAutoLogout.js            # Inactivity timer → countdown → auto logout
│   ├── useSignalRConnection.js     # SignalR hub lifecycle management
│   ├── useCrmRealtime.js           # CRM push event subscription + toast queue
│   ├── useVoiceCommand.js          # Web Speech API wrapper
│   ├── useVoiceCommands.js         # Command map dispatcher
│   └── use-mobile.js              # Responsive breakpoint detector
│
├── context/
│   └── DirectionContext.tsx        # LTR/RTL context + localStorage persistence
│
├── lib/
│   └── signalR/
│       └── crmHub.js               # Singleton SignalR HubConnection factory
│
├── utils/
│   ├── jwt.js                      # getStoredUser, saveUser, isTokenExpired
│   ├── buildPayloadMeta.js         # buildCreatePayload / buildUpdatePayload
│   ├── apiErrorHandler.js          # Centralized RTK Query error handler
│   ├── sweetalert.js               # SweetAlert2 wrappers (EN/AR)
│   ├── alertServices.js            # Higher-level alert service functions
│   └── env.ts                      # Typed env variable accessors
│
├── public/                         # Static assets (images, icons)
├── .env                            # Environment variables
├── next.config.mjs                 # Next.js config
├── tailwind.config.js              # Tailwind config
└── package.json                    # Dependencies
```

---

## 3. Important Source Files

### 3.1 Auth Infrastructure

| File | Responsibility |
|---|---|
| `components/auth/providers.js` | Wraps the entire app in `<Provider>` (Redux) and `<QueryClientProvider>` (React Query). Handles hydration guard via `mounted` state. |
| `components/auth/GlobalWrapper.js` | Conditionally renders `<Navbar>`, mounts `<TokenRefresh>`, `<AuthInitializer>`, and wraps children in `<DirectionProvider>`. Hides navbar on `/crm/dashboard`. |
| `components/auth/AuthInitializer.js` | Reads `hisuser` from localStorage on mount and rehydrates the Redux auth slice. |
| `components/auth/TokenRefresh.js` | Background component — polls every 5 minutes; silently refreshes the access token using the refresh token if expired. |
| `components/auth/ProtectedRoute.jsx` | Reads role from Redux auth state and redirects to `/login`, `/superAdmin`, or `/crm/dashboard` as appropriate. |

### 3.2 State Management

| File | Responsibility |
|---|---|
| `store/index.js` | Central Redux store — registers all 45+ API reducers and their middleware. Calls `setupListeners` to enable `refetchOnFocus` and `refetchOnReconnect`. |
| `features/slices/authSlice.js` | Manages `user`, `access`, `refresh`, `isLoggedIn`, `loading`. Syncs with localStorage via `saveUser` / `clearUser`. Responds to `authApi` matchers. |
| `features/slices/masterSlice.js` | Generic key-value master data store supporting `setMasterData`, `addMasterItem`, `updateMasterItem`, `deleteMasterItem`. |
| `features/slices/userSlice.js` | In-memory user list with nanoid-generated IDs for local CRUD before API persistence. |

### 3.3 API Layer

| File | Responsibility |
|---|---|
| `features/api/baseApi.js` | Core `fetchBaseQuery` wrapper — injects Bearer token, handles 401 → silent token refresh → retry, and calls `handleApiError` on all failures. |
| `features/api/authApi.js` | 40+ endpoints: login (Basic Auth), OTP flows, password reset, entity/tenant CRUD, menu management, role mapping, user management. |
| `features/api/appointmentApi.js` | Full appointment lifecycle: book, reschedule, cancel, confirm, check-in, no-show, bulk cancel, notes, resource mapping, status history. |
| `features/api/invoiceApi.js` | Invoice CRUD, line items, tax mapping, returns, formats, sequences. |
| `features/api/inventoryApi.js` | Inventory items, batches, vendors, purchase orders, stock, HSN codes. |
| `features/api/leadApi.js` | CRM leads, lead status workflows, lead assignment, conversion to patient. |
| `features/api/opdMasterApi.js` | OPD master data — visit types, triage, assessments, complaints. |

### 3.4 Custom Hooks

| Hook | Responsibility |
|---|---|
| `useAuth` | Exposes Redux auth state (`user`, `isLoggedIn`, `loading`) + `logout()` dispatcher. |
| `useAutoLogout` | Listens to mouse/keyboard/touch events; after 3 min inactivity starts a 2-min countdown, then calls `logout()`. |
| `useSignalRConnection` | Manages SignalR hub lifecycle — starts connection, joins user group, handles reconnect, tears down on unmount. |
| `useCrmRealtime` | Composes `useSignalRConnection` + registers handlers for `NewNotification`, `LeadAssigned`, `ActivityReminder`, `WorkflowExecuted`. Maintains a toast queue with 5s auto-expiry. |
| `useVoiceCommand` | Low-level Web Speech API wrapper — `startListening`, `stopListening`, `transcript`, `isListening`. |
| `useVoiceCommands` | High-level dispatcher — maps voice transcript to a command map and executes the matching callback. |

### 3.5 Reusable Components

| Component | Responsibility |
|---|---|
| `DataTable.jsx` | Enterprise data table with client-side global search, per-column filters, multi-column sort, RTL support, pagination callback, and action dropdowns. |
| `Navbar.jsx` | Sticky top bar — user profile, entity/tenant info, last login time, language toggle (EN/AR), voice command button, auto-logout countdown. |
| `calander.jsx` | Appointment calendar with provider availability highlighting and slot selection. |
| `Editor.jsx` | Tiptap rich text editor with image, link, underline, placeholder extensions. |
| `Modal.jsx` | Radix UI Dialog-based modal with configurable title and content. |

### 3.6 Utilities

| Utility | Responsibility |
|---|---|
| `utils/jwt.js` | `getStoredUser` (safe localStorage read), `saveUser`, `clearUser`, `isTokenExpired` (jwt-decode + expiry check). |
| `utils/buildPayloadMeta.js` | `buildCreatePayload(extra)` and `buildUpdatePayload(extra)` — auto-injects `tenantId`, `entityId`, `createdBy`, `createdOn`, `isActive`, `isDelete`. |
| `utils/apiErrorHandler.js` | `handleApiError` — normalizes multiple backend error shapes and fires a SweetAlert2 toast in the correct language. |
| `utils/sweetalert.js` | Typed SweetAlert2 wrappers: `showAlert`, `showConfirmDelete`, `showConfirmInactive`, `showConfirmActivate`. Full EN/AR translation. |
| `context/DirectionContext.tsx` | React context for LTR/RTL direction, persisted to `localStorage`. Exposes `direction`, `setDirection`, `toggleDirection`. |
| `lib/signalR/crmHub.js` | Singleton `HubConnection` factory — created once, reused across all subscribers, with automatic exponential reconnect `[0, 2s, 5s, 10s, 30s]`. |

---

## 4. Architecture & Data Flow

### 4.1 Application Bootstrap Flow

```
Browser Load
    └── RootLayout (layout.js)
            └── <AppProvider>
                    ├── <Provider store={store}>        ← Redux
                    ├── <QueryClientProvider>           ← React Query
                    └── <AuthInitializer />             ← Rehydrates auth from localStorage
                            └── <GlobalWrapper>
                                    ├── <DirectionProvider>   ← RTL/LTR
                                    ├── <Navbar />            ← if isLoggedIn && !crm route
                                    ├── <TokenRefresh />       ← silent refresh every 5 min
                                    └── <main>{children}</main>
```

### 4.2 Authentication Flow

```
User submits login form
    └── useLoginMutation (authApi)
            └── POST /api/Login  (Basic Auth header)
                    ├── onQueryStarted → dispatch getLoginTime → POST /api/User/Update-LastLogin
                    └── authSlice.extraReducers.getPageData.matchFulfilled
                            ├── Sets user, access, refresh in Redux
                            ├── saveUser() → localStorage "hisuser"
                            └── ProtectedRoute reads role → redirects to correct dashboard
```

### 4.3 API Request Flow (RTK Query)

```
Component calls useXyzQuery / useXyzMutation
    └── RTK Query dispatches to reducer
            └── baseQueryWithReauth (baseApi.js)
                    ├── prepareHeaders → reads "hisuser" from localStorage → injects Bearer token
                    ├── Execute HTTP request
                    ├── 401 response?
                    │       ├── POST /api/auth/token/refresh/
                    │       ├── Success → dispatch setUser(newToken) → retry original request
                    │       └── Failure → dispatch logout()
                    └── Any error → handleApiError() → SweetAlert2 toast
```

### 4.4 Real-time (SignalR) Flow

```
CRM page mounts
    └── useCrmRealtime({ userId, tenantId })
            └── useSignalRConnection({ userId })
                    └── getCrmHubConnection() [singleton]
                            └── HubConnectionBuilder
                                    .withUrl(HUB_URL, { accessTokenFactory })
                                    .withAutomaticReconnect([0,2s,5s,10s,30s])
                                    .build()
                            ├── connection.start()
                            └── connection.invoke("JoinUserGroup", userId)

SignalR server pushes event
    └── connection.on("NewNotification" | "LeadAssigned" | "ActivityReminder" | "WorkflowExecuted")
            ├── injectNotification() → prepends to realtimeItems[]
            └── pushToast() → appends to toasts[] (auto-dismiss after 5s)
```

### 4.5 State Management Strategy

| State Type | Tool | Scope |
|---|---|---|
| Server data (API responses) | RTK Query cache | Normalized per tag, shared across components |
| Auth / session | Redux `authSlice` | Global, persisted to localStorage |
| Master data | Redux `masterSlice` | Global, keyed by entity type |
| UI direction (LTR/RTL) | React Context | Global, persisted to localStorage |
| Real-time notifications | Local `useState` in `useCrmRealtime` | Component-scoped, ephemeral |
| Form state | React Hook Form | Local to form component |

### 4.6 Role-Based Routing

```
ProtectedRoute reads user.userData.UserType / user.userData.user.role
    ├── "Admin"  → /superAdmin
    ├── "CRM"    → /crm/dashboard
    └── others   → /dashboard/*
```

---

## 5. Important Code Snippets

### 5.1 Token Refresh with Retry (`baseApi.js`)

```js
// On 401, try silent refresh before giving up
if (result?.error?.status === 401) {
  const stored = getStoredUser();
  if (stored?.refresh && !isTokenExpired(stored.refresh)) {
    const refreshResult = await rawBaseQuery(
      { url: '/api/auth/token/refresh/', method: 'POST', body: { refresh: stored.refresh } },
      api, extraOptions
    );
    if (refreshResult?.data?.access) {
      api.dispatch(setUser({ ...stored, access: refreshResult.data.access }));
      result = await rawBaseQuery(args, api, extraOptions); // ← retry original
    } else {
      api.dispatch(logout());
    }
  }
}
```
> **Pattern:** All 8 `baseApiN.js` files share this identical reauth logic. This is a known duplication issue (see §6).

### 5.2 Generic Payload Builder (`buildPayloadMeta.js`)

```js
export const buildCreatePayload = (extra = {}) => {
  const user = getCurrentUser();
  return {
    tenantId:  user?.tenantId || null,
    entityId:  user?.selectedEntityId || null,
    createdBy: user?.id || null,
    createdOn: new Date().toISOString(),
    isActive:  true,
    isDelete:  false,
    ...extra,          // ← caller's specific fields override defaults
  };
};
```
> **Usage:** All create mutations call `buildCreatePayload({ ...formData })` — guarantees audit metadata is never omitted.

### 5.3 SignalR Singleton Hub (`crmHub.js`)

```js
let _connection = null;

export function getCrmHubConnection() {
  if (_connection) return _connection;  // ← returns existing socket
  _connection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, { accessTokenFactory: getAccessToken })
    .withAutomaticReconnect([0, 2_000, 5_000, 10_000, 30_000])
    .build();
  return _connection;
}
```
> **Pattern:** Singleton prevents duplicate WebSocket connections when multiple components use `useCrmRealtime`.

### 5.4 Auto-Logout (`useAutoLogout.js`)

```js
// After 3 min inactivity → start 2 min countdown → logout
const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];

inactiveTimer.current = setTimeout(() => startCountdown(), inactiveDelay);

events.forEach(e => window.addEventListener(e, resetTimer));
```
> **Security Pattern:** Event listeners reset the idle timer on any user interaction, protecting unattended sessions.

### 5.5 DataTable — Filtered Data Propagation

```js
// Full data always flows in; paginatedData (sliced) renders in rows
const rowsToRender = paginatedData ?? sortedData;

// Fires callback to parent when filter/sort changes — parent updates pagination
useEffect(() => {
  onFilteredDataChange?.(sortedData);
}, [sortedData.length, globalSearch, columnFilters, sortConfig, ...]);
```
> **Performance:** `sortedData` is wrapped in `useMemo` — only recomputes when `data`, `globalSearch`, `sortConfig`, or `columnFilters` change.

### 5.6 Voice Command Dispatcher (`useVoiceCommands.js`)

```js
// When transcript changes, find the first matching command key
useEffect(() => {
  const match = Object.keys(commands).find(key =>
    transcript.toLowerCase().includes(key)
  );
  if (match) commands[match]();
}, [transcript]);
```
> **Pattern:** Commands are plain key→callback maps, making it trivial to extend with new navigation targets.

### 5.7 RTK Query Tag Invalidation Pattern

```js
// appointmentApi.js
createAppointment: builder.mutation({
  query: (data) => ({ url: '/api/Appointment', method: 'POST', body: data }),
  invalidatesTags: ['Appointment'],  // ← auto-refetches all Appointment queries
}),
appointments: builder.query({
  query: () => '/api/Appointment',
  providesTags: ['Appointment'],
}),
```
> All 49 API slices follow this pattern — mutations invalidate tags, queries provide them.

---

## 6. Best Practices & Improvements

### 6.1 Scalability

| Issue | Recommendation |
|---|---|
| **113 dashboard routes** are flat siblings | Group related routes into nested layouts (e.g., `/dashboard/masters/`, `/dashboard/billing/`) to share layout components and reduce bundle size. |
| **49 separate RTK Query API slices** | Consider consolidating domain-adjacent slices (e.g., merge `clinicTypeApi`, `locationApi`, `geoApi`) to reduce store size and middleware chain length. |
| **Voice command map** is defined inline in `Navbar.jsx` (350+ lines) | Extract to a dedicated `voiceCommandsConfig.js` file; import into Navbar. |

### 6.2 Maintainability

| Issue | Recommendation |
|---|---|
| **`baseApi.js` duplicated 8 times** (`baseApi2.js` … `baseApi8.js`) | All are identical. Consolidate into a single `baseApi.js` export. Multiple reducerPaths are unnecessary — one `createApi` per domain is sufficient. |
| **`useAuth.js` key mismatch** | `getAuthContext()` reads `"hiuser"` (missing `s`) but all other utilities use `"hisuser"`. Fix the key to avoid silent auth failures. |
| **TypeScript is opt-in** (`ignoreBuildErrors: true` in `next.config.mjs`) | Gradually migrate `.jsx` files to `.tsx`; remove `ignoreBuildErrors` after migration. |
| **No ESLint rules enforced** (`eslint.ignoreDuringBuilds: true`) | Enable ESLint in CI/CD pipeline and fix existing violations progressively. |
| **Hardcoded hub URL** in `crmHub.js` | Move `HUB_URL` to `process.env.NEXT_PUBLIC_SIGNALR_URL`. |

### 6.3 Performance

| Issue | Recommendation |
|---|---|
| **`Navbar.jsx` is 793 lines** | Split into sub-components: `UserMenu`, `LanguageToggle`, `VoiceCommandButton`, `AutoLogoutBadge`. |
| **`authApi.js` is 819 lines** with 40+ endpoints | Split into `userApi.js`, `rolesApi.js` (already exists), `menuApi.js`, `entityApi.js` for better tree-shaking. |
| **No `React.memo`** on heavy list components | Memoize `DataTable` row renderers and role-specific dashboard sub-cards. |
| **`keepUnusedDataFor`** not configured globally | Set a global default (e.g., 60s) in `configureStore`; override per-query where needed. |
| **Multiple `date` libraries** (moment, dayjs, date-fns) | Standardize on **date-fns** (already imported most widely); remove moment and dayjs to reduce bundle ~60 KB. |

### 6.4 Security

| Issue | Recommendation |
|---|---|
| **JWT stored in localStorage** | Consider `httpOnly` cookie storage for the refresh token to prevent XSS theft. |
| **`tokenRefresh` polling interval** is 5 min | Add jitter to avoid thundering-herd if many tabs are open simultaneously. |
| **No CSRF protection** on mutations | Implement CSRF tokens on state-changing API calls, especially for financial operations. |

### 6.5 Refactoring Opportunities

```
Priority 1 — Critical
  ├── Merge baseApi2-8.js → single baseApi.js
  └── Fix "hiuser" key bug in useAuth.getAuthContext()

Priority 2 — High Value
  ├── Enable TypeScript strict mode progressively
  ├── Split Navbar.jsx into sub-components
  ├── Move HUB_URL to environment variable
  └── Consolidate date libraries to date-fns only

Priority 3 — Long-term
  ├── Add unit tests for utils (jwt, buildPayloadMeta, apiErrorHandler)
  ├── Add integration tests for auth flow and appointment booking
  ├── Group dashboard routes into nested layout segments
  └── Implement React Error Boundaries around major feature sections
```

---

*Documentation generated from codebase analysis — FAIMA-HIS-frontend, May 2026.*
