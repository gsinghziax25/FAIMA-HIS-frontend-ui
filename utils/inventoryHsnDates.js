// Effective dates are calendar dates, not UTC instants. Keep API date portions intact.
export const hsnDate = (value) => {
  const date = typeof value === "string" ? value.split("T")[0] : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
    ? date : "";
};

export const hsnToday = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

export const shiftHsnDate = (value, days) => {
  const date = hsnDate(value);
  if (!date) return undefined;
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return parsed.toISOString().slice(0, 10);
};

export const isHsnEffective = (record, today = hsnToday()) => {
  const from = hsnDate(record?.effectiveFrom);
  const to = hsnDate(record?.effectiveTo);
  return record?.isActive === true && !record.isDelete && !!from && !!to &&
    from < to && from <= today && today <= to;
};

export const isHsnSelectionValid = (id, records, today = hsnToday()) =>
  !id || (Array.isArray(records) && records.some(
    (record) => String(record.id) === String(id) && isHsnEffective(record, today)
  ));
