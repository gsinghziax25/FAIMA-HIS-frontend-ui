import TimeConvert from "./TimeConverter";
import { timeLocale } from "@/lib/i18n/format";

export const formatAppointmentDateTime = (date, time, lang) => {
  if (!date || !time) {
    return { date: TimeConvert({ utcDateTime: date }), time: "-" };
  }

  // The API sends the UTC calendar date and clock time in separate fields.
  const utcDateTime = new Date(`${date.slice(0, 10)}T${time.replace(/Z$/i, "")}Z`);
  if (Number.isNaN(utcDateTime.getTime())) {
    return { date: TimeConvert({ utcDateTime: date }), time: "-" };
  }

  return {
    date: TimeConvert({ utcDateTime }),
    time: new Intl.DateTimeFormat(timeLocale(lang), {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(utcDateTime),
  };
};
