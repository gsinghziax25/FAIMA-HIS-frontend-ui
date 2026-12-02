import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

export const LocalToUtc = (
  localDate,
  {
    showDate = true,
    showTime = true,
    dateFormat = "YYYY-MM-DD",
    timeFormat = "HH:mm:ss",
  } = {}
) => {
  if (!localDate) return "";

  const date = dayjs(localDate).utc();

  if (showDate && showTime) {
    return date.format(`${dateFormat} ${timeFormat}`);
  }

  if (showDate) {
    return date.format(dateFormat);
  }

  if (showTime) {
    return date.format(timeFormat);
  }

  return date.toISOString();
};

// How to use//
// LocalToUtc(data.createdOn);                                                                   for date and time

// LocalToUtc(data.createdOn, {                                                                    for date
//   showTime: false,
// });

// LocalToUtc(data.createdOn, {                                                                     //for time
//   showDate: false,
// });
