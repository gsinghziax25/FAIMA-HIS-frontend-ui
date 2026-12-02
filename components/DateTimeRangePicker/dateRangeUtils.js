import {
  startOfToday,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
} from "date-fns";

export const formatDisplayRange = (from, to) => {
  if (!from && !to) return "";

  if (from && !to) {
    return format(from, "dd MMM yyyy");
  }

  return `${format(from, "dd MMM yyyy")} → ${format(
    to,
    "dd MMM yyyy"
  )}`;
};

export const buildApiPayload = ({
  from,
  to,
  fromTime,
  toTime,
  showTime,
}) => {
  if (!from || !to) return null;

  const fromDate = format(from, "yyyy-MM-dd");
  const toDate = format(to, "yyyy-MM-dd");

  if (!showTime) {
    return {
      fromDate,
      toDate,
    };
  }

  return {
    fromDateTime: `${fromDate}T${fromTime}:00`,
    toDateTime: `${toDate}T${toTime}:00`,
  };
};

export const getPresetRange = (preset) => {
  const today = startOfToday();

  switch (preset) {
    case "today":
      return {
        from: today,
        to: today,
      };

    case "yesterday":
      const yesterday = subDays(today, 1);

      return {
        from: yesterday,
        to: yesterday,
      };

    case "last7":
      return {
        from: subDays(today, 6),
        to: today,
      };

    case "last30":
      return {
        from: subDays(today, 29),
        to: today,
      };

    case "thisMonth":
      return {
        from: startOfMonth(today),
        to: endOfMonth(today),
      };

    case "previousMonth":
      const prevMonth = subMonths(today, 1);

      return {
        from: startOfMonth(prevMonth),
        to: endOfMonth(prevMonth),
      };

    default:
      return null;
  }
};

export const isSameDayTimeInvalid = (
  fromDate,
  toDate,
  fromTime,
  toTime
) => {
  if (!fromDate || !toDate) return false;

  const sameDay =
    format(fromDate, "yyyy-MM-dd") ===
    format(toDate, "yyyy-MM-dd");

  if (!sameDay) return false;

  return toTime < fromTime;
};