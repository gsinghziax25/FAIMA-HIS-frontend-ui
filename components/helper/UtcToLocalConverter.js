import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

const monthMap = {
  Sep: "Sept",
};

export const UtcToLocal = (
  utcDate,
  {
    convertToLocal = true,
    showDate = true,
    showTime = true,
    dateFormat = "DD-MM-YYYY",
    timeFormat = "hh:mm A",
    useSept = false,
  } = {}
) => {
  if (!utcDate) return "";

  const date = convertToLocal ? dayjs.utc(utcDate).local() : dayjs(utcDate);

  if (showDate && showTime) {
    let formatted = date.format(`${dateFormat} ${timeFormat}`);

    if (useSept) {
      Object.entries(monthMap).forEach(([key, value]) => {
        formatted = formatted.replace(key, value);
      });
    }

    return formatted;
  }

  if (showDate) {
    let formatted = date.format(dateFormat);

    if (useSept) {
      Object.entries(monthMap).forEach(([key, value]) => {
        formatted = formatted.replace(key, value);
      });
    }

    return formatted;
  }

  if (showTime) {
    return date.format(timeFormat);
  }

  return date.toString();
};
