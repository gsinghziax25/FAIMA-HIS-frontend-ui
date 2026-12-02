// "Checked In" -> "checked_in". Turns an English enum/status string coming from the API
// into a stable dictionary key, e.g. t(`status.${keySlug(row.status)}`, { defaultValue: row.status }).
export const keySlug = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
