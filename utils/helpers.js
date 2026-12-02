const parseDate = (v) => {
  const d = new Date(v);
  return !v || isNaN(d) ? null : d;
};

export const formatDateForDisplay = (v) =>
  parseDate(v)?.toLocaleDateString() ?? "";

export const formatDateForSearch = (v) => {
  const d = parseDate(v);
  if (!d) return "";
  const [day, month, year] = [
    d.getDate(),
    d.getMonth() + 1,
    d.getFullYear(),
  ].map(String);
  const [pd, pm] = [day.padStart(2, "0"), month.padStart(2, "0")];
  return [
    v,
    d.toLocaleDateString(),
    `${month}/${day}/${year}`,
    `${pm}/${pd}/${year}`,
    `${day}/${month}/${year}`,
    `${pd}/${pm}/${year}`,
    `${year}-${pm}-${pd}`,
  ].join(" ");
};

export const getGenderText = (gender) => {
  if (gender === 0 || gender === "male") return "Male";
  if (gender === 1 || gender === "female") return "Female";
  return "Other";
};

export const getMaritalStatusText = (maritalStatus) => {
  if (maritalStatus === 0 || maritalStatus === "single") return "Single";
  if (maritalStatus === 1 || maritalStatus === "married") return "Married";
  if (maritalStatus === 2 || maritalStatus === "divorced") return "Divorced";
  return "Widowed";
};

export const toActiveString = (v) => (v === true ? "1" : "0");
export const toActiveBoolean = (v) => v === "1";

export const toBooleanSearch = (value) =>
  value ? "yes true 1 active emergency" : "no false 0 inactive not emergency";

// export const formatDate = (date) =>
//   new Date(date).toLocaleString("en-GB", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "numeric",
//     minute: "2-digit",
//     hour12: true,
//   });

export const formatDate = (date) => {
  if (!date) return "-";

  const normalizedDate = date.endsWith("Z") ? date : `${date}Z`;

  return new Date(normalizedDate).toLocaleString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};


export const GENDER_OPTIONS = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
  { label: "Prefer Not to Say", value: "na" },
];

export const BLOOD_GROUP_OPTIONS = [
  { label: "A+", value: "A+" },
  { label: "A-", value: "A-" },
  { label: "B+", value: "B+" },
  { label: "B-", value: "B-" },
  { label: "AB+", value: "AB+" },
  { label: "AB-", value: "AB-" },
  { label: "O+", value: "O+" },
  { label: "O-", value: "O-" },
];

export const RELIGION_OPTIONS = [
  { label: "Islam", value: "islam" },
  { label: "Christianity", value: "christianity" },
  { label: "Hinduism", value: "hinduism" },
  { label: "Sikhism", value: "sikhism" },
  { label: "Buddhism", value: "buddhism" },
  { label: "Jainism", value: "jainism" },
  { label: "Judaism", value: "judaism" },
  { label: "Other", value: "other" },
];

export const MARITAL_STATUS_OPTIONS = [
  { label: "Married", value: "married" },
  { label: "Unmarried", value: "unmarried" },
  { label: "Divorced", value: "divorced" },
  { label: "Widowed", value: "widowed" },
];

export const toActiveSearch = (value) =>
  [true, "true", 1, "1"].includes(value) ? "Active" : "Inactive";

export const toBool = (val) =>
  val === true || val === "true" || val === 1 || val === "1";


export const formatAppointmentDate = (date, lang = "en") => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "-";

  const locale = lang === "ar" ? "ar-SA" : "en-GB";

  const formattedDate = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: true,
  })
    .format(parsedDate)
    .replace(" AM", "AM")
    .replace(" PM", "PM");

  return `${formattedDate}, ${formattedTime}`;
};