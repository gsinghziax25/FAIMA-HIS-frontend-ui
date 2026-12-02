export const buildAvailableDates = (availability: any[]): string[] => {
  const dates = new Set<string>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  (availability || []).forEach((entry) => {
    const days: number[] = entry?.availableDays || [];
    if (!days.length) return;
    const start = new Date(entry.startDate);
    const end = new Date(entry.endDate);
    if (isNaN(+start) || isNaN(+end)) return;

    const cursor = new Date(Math.max(start.getTime(), today.getTime()));
    cursor.setHours(0, 0, 0, 0);
    while (cursor <= end) {
      if (days.includes(cursor.getDay())) {
        const y = cursor.getFullYear();
        const m = String(cursor.getMonth() + 1).padStart(2, "0");
        const d = String(cursor.getDate()).padStart(2, "0");
        dates.add(`${y}-${m}-${d}`);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  });
  return Array.from(dates);
};

// Must match the label format AppointmentCalendar renders
export const slotLabel = (date: string, slotTime: string) =>
  new Date(`${date}T${slotTime}`).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

// "2026-10-12" + "15:30:00" (local) -> "2026-10-12T10:00:00.000Z"
export const toUtcIso = (date: string, slotTime: string) =>
  new Date(`${date}T${slotTime}`).toISOString();