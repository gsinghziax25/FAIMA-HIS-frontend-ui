// import i18n from "@/lib/i18n/config";
// import { dateLocale } from "@/lib/i18n/format";

// // English keeps the browser default (as before); Arabic uses Gregorian + Western digits.
// const uiLocale = () => (i18n.language === "ar" ? dateLocale("ar") : undefined);

// const TimeConvert = ({ utcDateTime, showTime = false, options = {} } = {}) => {
//   if (!utcDateTime) return "-";

//   let date;

//   try {
//     if (utcDateTime instanceof Date) {
//       date = utcDateTime;
//     } else if (typeof utcDateTime === "string") {
//       let normalized = utcDateTime.trim();

//       if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(normalized)) {
//         normalized = normalized.replace(" ", "T") + "Z";
//       } else if (normalized.includes(" ")) {
//         normalized = normalized.replace(" ", "T");
//       }

//       date = new Date(normalized);
//     }

//     if (!date || isNaN(date.getTime())) {
//       return "-";
//     }
//   } catch {
//     return "-";
//   }

//   return showTime
//     ? date.toLocaleString(uiLocale(), {
//         year: "numeric",
//         month: "short",
//         day: "2-digit",
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//         hour12: true,
//         ...options,
//       })
//     : date.toLocaleDateString(uiLocale(), {
//         year: "numeric",
//         month: "short",
//         day: "2-digit",
//         ...options,
//       });
// };

// export default TimeConvert;



import i18n from "@/lib/i18n/config";
import { dateLocale } from "@/lib/i18n/format";

const uiLocale = () => (i18n.language === "ar" ? dateLocale("ar") : undefined);

const TimeConvert = ({ utcDateTime, showTime = false, options = {} } = {}) => {
  if (!utcDateTime) return "-";

  let date;

  try {
    if (utcDateTime instanceof Date) {
      date = utcDateTime;
    } else if (typeof utcDateTime === "string") {
      let normalized = utcDateTime.trim();

      if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(normalized)) {
        normalized = normalized.replace(" ", "T");
      } else if (normalized.includes(" ")) {
        normalized = normalized.replace(" ", "T");
      }

      // Append Z when timezone information is missing.
      const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(normalized);

      if (!hasTimezone) {
        normalized += "Z";
      }

      date = new Date(normalized);
    }

    if (!date || isNaN(date.getTime())) {
      return "-";
    }
  } catch {
    return "-";
  }

  return showTime
    ? date.toLocaleString(uiLocale(), {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
        ...options,
      })
    : date.toLocaleDateString(uiLocale(), {
        year: "numeric",
        month: "short",
        day: "2-digit",
        ...options,
      });
};

export default TimeConvert;

