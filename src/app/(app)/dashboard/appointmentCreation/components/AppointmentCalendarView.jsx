"use client";

import { useMemo } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import { enUS } from "date-fns/locale/en-US";
import { arSA } from "date-fns/locale/ar-SA";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

// Month / weekday names and the week start come from the date-fns locale. Arabic uses
// Gregorian month names and Western digits (date-fns' ar-SA locale).
const locales = {
  "en-US": enUS,
  "ar-SA": arSA,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const extractWallClockTime = (isoString) => {
  if (!isoString) return "";
  const match = isoString?.match(/T?(\d{2}):(\d{2})/);
  if (!match) return "";
  return `${match[1]}:${match[2]}`;
};

const STATUS_COLORS = {
  Scheduled: "#5b8bd6",
  Confirmed: "#3f78c9",
  "Checked In": "#d69e2e",
  "In Progress": "#dd6b20",
  Completed: "#2f855a",
  Cancelled: "#a0aec0",
  Rescheduled: "#805ad5",
  "No Show": "#c53030",
};

// Event label: the time is LTR-only text, so isolate it inside Arabic sentences.
const EventContent = ({ event }) => (
  <span>
    <bdi>{event.startLabel}</bdi>
    {" · "}
    {event.patientName} — {event.doctor}
  </span>
);

const CALENDAR_COMPONENTS = {
  event: EventContent,
  agenda: { event: EventContent },
};

// Renders OPD appointments (already-fetched rows from the parent page) as a
// month/week/day calendar. Takes the same enriched rows the list view uses —
// no separate data fetch — so it can never drift from what the list shows.
export default function AppointmentCalendarView({
  appointments,
  date,
  onDateChange,
  view,
  onViewChange,
  onSelectAppointment,
}) {
  const t = useT("appointment");
  const { lang } = useLocaleFormat();
  const isRtl = lang === "ar";

  // react-big-calendar toolbar / agenda strings
  const messages = useMemo(
    () => ({
      today: t("calendar.today"),
      previous: t("calendar.previous"),
      next: t("calendar.next"),
      month: t("calendar.month"),
      week: t("calendar.week"),
      work_week: t("calendar.workWeek"),
      day: t("calendar.day"),
      agenda: t("calendar.agenda"),
      date: t("calendar.date"),
      time: t("calendar.time"),
      event: t("calendar.event"),
      allDay: t("calendar.allDay"),
      noEventsInRange: t("calendar.noEventsInRange"),
      yesterday: t("calendar.yesterday"),
      tomorrow: t("calendar.tomorrow"),
      showMore: (total) => t("calendar.showMore", { total }),
    }),
    [t]
  );

  const events = useMemo(() => {
    return (appointments || [])
      .map((row) => {
        const day = row.__appointmentDay;
        if (!day) return null;

        const startClock = extractWallClockTime(row.__raw?.startTime);
        const endClock = extractWallClockTime(row.__raw?.endTime);

        const start = new Date(day);
        const end = new Date(day);
        if (startClock) {
          const [h, m] = startClock.split(":").map(Number);
          start.setHours(h, m, 0, 0);
        }
        if (endClock) {
          const [h, m] = endClock.split(":").map(Number);
          end.setHours(h, m, 0, 0);
        } else {
          end.setHours(start.getHours() + 1, start.getMinutes(), 0, 0);
        }

        return {
          id: row.id,
          title: `${row.startTime || ""} · ${row.name || t("calendar.patientFallback")} — ${row.doctor || ""}`.trim(),
          startLabel: row.startTime || "",
          patientName: row.name || t("calendar.patientFallback"),
          doctor: row.doctor || "",
          start,
          end,
          status: row.status,
          raw: row,
        };
      })
      .filter(Boolean);
  }, [appointments, t]);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <Calendar
        localizer={localizer}
        culture={isRtl ? "ar-SA" : "en-US"}
        rtl={isRtl}
        messages={messages}
        components={CALENDAR_COMPONENTS}
        events={events}
        startAccessor="start"
        endAccessor="end"
        date={date}
        view={view}
        onNavigate={onDateChange}
        onView={onViewChange}
        onSelectEvent={(event) => onSelectAppointment?.(event.raw)}
        style={{ height: "70vh", width: "100%" }}
        views={["month", "week", "day", "agenda"]}
        popup
        eventPropGetter={(event) => ({
          style: {
            backgroundColor: STATUS_COLORS[event.status] || "#446986",
            borderRadius: "6px",
            border: "none",
            color: "white",
            fontSize: "12px",
          },
        })}
      />
    </div>
  );
}
