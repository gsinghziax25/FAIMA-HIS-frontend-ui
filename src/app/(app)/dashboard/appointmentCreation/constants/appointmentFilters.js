export const STATUS_MAP = {
  1: "Scheduled",
  2: "Confirmed",
  3: "Checked In",
  4: "In Progress",
  5: "Completed",
  6: "Cancelled",
  7: "Rescheduled",
  8: "No Show",
};

// code -> existing i18n key under "status.*" (already translated in en/ar)
const STATUS_I18N_KEY = {
  1: "scheduled",
  2: "confirmed",
  3: "checked_in",
  4: "in_progress",
  5: "completed",
  6: "cancelled",
  7: "rescheduled",
  8: "no_show",
};

export const getStatusOptions = (t) =>
  Object.keys(STATUS_MAP).map((code) => ({
    value: Number(code),
    label: t(`status.${STATUS_I18N_KEY[code]}`),
  }));

// TODO: replace with API data (useLocationsQuery / providers query)
export const DUMMY_LOCATIONS = [
  { value: "LOC-001", label: "Main Clinic" },
  { value: "LOC-002", label: "North Branch" },
  { value: "LOC-003", label: "South Branch" },
];

export const DUMMY_PROVIDERS = [
  { value: "PRV-001", label: "Dr. Ahmed Al-Qahtani" },
  { value: "PRV-002", label: "Dr. Sara Al-Otaibi" },
  { value: "PRV-003", label: "Dr. Faisal Al-Harbi" },
];

// Tabs where the user may pick a status (completed/cancelled already force one)
export const STATUS_FILTER_TABS = new Set(["all", "today", "upcoming"]);

export const EMPTY_FILTERS = { status: null, location: null, provider: null };


export const NON_SELECTABLE_STATUSES = new Set(["Cancelled", "Completed"]);
export const isSelectable = (row) => !NON_SELECTABLE_STATUSES.has(row.status);