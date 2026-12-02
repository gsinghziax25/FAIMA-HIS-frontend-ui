import { BsPlusSquare } from "react-icons/bs";
import { MdRemoveRedEye } from "react-icons/md";
import { dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

// `t` is the "opd" module translator (see useT("opd")). Without it the English label is
// returned, so callers that have not been converted yet keep working.
export const getGenderLabel = (gender, t) => {
  if (gender === 0) return t ? t("triage.gender.male") : "Male";
  if (gender === 1) return t ? t("triage.gender.female") : "Female";
  if (gender === 2) return t ? t("triage.gender.other") : "Others";
  return "-";
};

// `lang` is the UI language ("en" | "ar"); omitted -> English (existing callers).
export const formatDob = (date, lang = "en") => {
  if (!date) return "--";

  return new Date(date).toLocaleDateString(dateLocale(lang), {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Option values are what the API stores — only the displayed labels are translated.
const socialOpt = (t, field, value) => ({
  label: t(`triage.social.options.${field}.${keySlug(value)}`),
  value,
});

export const getSocialHistoryForm = (t, { alcohol, onAlcoholChange } = {}) =>
  [
    {
      name: "smoking",
      label: t("triage.social.fields.smoking.label"),
      type: "select",
      gridCols: 1,
      placeholder: t("triage.social.fields.smoking.placeholder"),
      required: true,
      options: [
        { label: t("common.yes"), value: "yes" },
        { label: t("common.no"), value: "no" },
      ],
    },

    {
      name: "smokingStatus",
      label: t("triage.social.fields.smokingStatus.label"),
      type: "select",
      placeholder: t("triage.social.fields.smokingStatus.placeholder"),
      required: true,
      gridCols: 1,
      options: ["never", "current", "former"].map((v) =>
        socialOpt(t, "smokingStatus", v)
      ),
    },
    {
      name: "alcohol",
      label: t("triage.social.fields.alcohol.label"),
      type: "select",
      required: true,
      placeholder: t("triage.social.fields.alcohol.placeholder"),
      gridCols: 1,
      options: [
        { label: t("common.yes"), value: "yes" },
        { label: t("common.no"), value: "no" },
      ],
      onChange: (val) => onAlcoholChange?.(val),
    },
    {
      name: "alcoholFrequency",
      label: t("triage.social.fields.alcoholFrequency.label"),
      placeholder: t("triage.social.fields.alcoholFrequency.placeholder"),
      type: "select",
      required: alcohol === "yes",
      gridCols: 1,
      options: ["none", "daily", "weekly", "monthly"].map((v) =>
        socialOpt(t, "alcoholFrequency", v)
      ),
    },
    {
      name: "exercise",
      label: t("triage.social.fields.exercise.label"),
      type: "select",
      required: true,
      placeholder: t("triage.social.fields.exercise.placeholder"),
      gridCols: 1,
      options: ["none", "occasional", "daily", "regular"].map((v) =>
        socialOpt(t, "exercise", v)
      ),
    },
    {
      name: "diet",
      label: t("triage.social.fields.diet.label"),
      type: "select",
      required: true,
      placeholder: t("triage.social.fields.diet.placeholder"),
      gridCols: 1,
      options: ["vegetarian", "non-vegetarian"].map((v) =>
        socialOpt(t, "diet", v)
      ),
    },
    {
      name: "occupation",
      label: t("triage.social.fields.occupation.label"),
      type: "select",
      required: true,
      placeholder: t("triage.social.fields.occupation.placeholder"),
      gridCols: 1,
      options: ["business", "labour", "farmer"].map((v) =>
        socialOpt(t, "occupation", v)
      ),
    },
    {
      name: "maritalStatus",
      label: t("triage.social.fields.maritalStatus.label"),
      placeholder: t("triage.social.fields.maritalStatus.placeholder"),
      type: "select",
      required: false,
      gridCols: 1,
      options: ["single", "married", "widowed"].map((v) =>
        socialOpt(t, "maritalStatus", v)
      ),
    },
    {
      name: "livingSituation",
      label: t("triage.social.fields.livingSituation.label"),
      placeholder: t("triage.social.fields.livingSituation.placeholder"),
      type: "select",
      required: false,
      gridCols: 1,
      options: ["with-family", "alone", "hostel"].map((v) =>
        socialOpt(t, "livingSituation", v)
      ),
    },
    // {
    //   name: "packYears",
    //   label: t("triage.social.fields.packYears.label"),
    //   type: "select",
    //   placeholder: t("triage.social.fields.packYears.placeholder"),
    //   required: true,
    //   gridCols: 1,
    //   options: [
    //     { label: "5", value: "5" },
    //     { label: "10", value: "10" },
    //     { label: "20", value: "20" },
    //   ],
    // },
    alcohol !== "no" && {
      name: "packYears",
      label: t("triage.social.fields.packYears.label"),
      type: "select",
      placeholder: t("triage.social.fields.packYears.placeholder"),
      required: true,
      gridCols: 1,
      options: [
        { label: "5", value: "5" },
        { label: "10", value: "10" },
        { label: "20", value: "20" },
      ],
    },
  ].filter(Boolean);

export const initialPhysicalValues = {
  assessmentType: "",
  findings: "",
  abnormalFindings: "",
  isNormal: "",
  examinedBy: "",
  examinationTime: "",
};

export const getPatientColumns = (
  selectedPatients,
  currentData,
  setSelectedPatients,
  router,
  t
) => [
  {
    header: (
      <input
        type="checkbox"
        className="cursor-pointer w-4 h-4 accent-(--primary-red)"
        checked={
          selectedPatients.length === currentData.length &&
          currentData.length > 0
        }
        onChange={(e) => {
          if (e.target.checked) {
            setSelectedPatients(currentData.map((p) => p.id));
          } else {
            setSelectedPatients([]);
          }
        }}
      />
    ),
    accessor: "select",
    render: (row) => (
      <input
        type="checkbox"
        className="cursor-pointer  w-4 h-4 accent-(--primary-red)"
        checked={selectedPatients.includes(row.id)}
        onChange={(e) => {
          if (e.target.checked) {
            setSelectedPatients((prev) => [...prev, row.id]);
          } else {
            setSelectedPatients((prev) => prev.filter((id) => id !== row.id));
          }
        }}
      />
    ),
  },
  {
    header: t("triage.constants.patientColumns.patientName"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("triage.constants.patientColumns.providerName"),
    accessor: "providerName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("triage.constants.patientColumns.gender"),
    accessor: "gender",
    sortable: true,
    columnSearchable: true,
    render: (row) => getGenderLabel(row.gender, t),
  },
  {
    header: t("triage.constants.patientColumns.dateTime"),
    accessor: "date",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("triage.constants.patientColumns.reasonForVisit"),
    accessor: "reasonForVisit",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("triage.constants.patientColumns.status"),
    accessor: "status",
    render: (row) => (
      <div
        className={`font-medium py-2 ${
          row.status === "complete" ? "text-green-600" : "text-yellow-500"
        }`}
      >
        {row.status}
      </div>
    ),
  },
  {
    header: t("triage.constants.patientColumns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex items-center gap-2">
        <button
          title={t("triage.constants.patientColumns.viewPatient")}
          className="font-semibold"
          onClick={() => router.push(`/dashboard/opdNurse/${row.id}`)}
        >
          <MdRemoveRedEye className="w-5 h-5 cursor-pointer text-primary hover:scale-110 transition-all duration-300" />
        </button>

        <span>|</span>
        <BsPlusSquare
          title={t("triage.constants.patientColumns.addVitals")}
          onClick={() =>
            router.push(`/dashboard/opdNurse/add?patientId=${row.patientId}`)
          }
          className="w-5 h-5 cursor-pointer text-(--primary-red) hover:scale-110 transition-all duration-300"
        />
      </div>
    ),
  },
];
export const getVitalColumns = (t) => [
  {
    header: t("triage.constants.vitalColumns.serialNo"),
    accessor: "serialNo",
  },
  {
    header: t("triage.constants.vitalColumns.vitalType"),
    accessor: "vitaltype",
  },
  {
    header: t("triage.constants.vitalColumns.vitalValue"),
    accessor: "vitalValue",
  },
];
export const VITAL_OPTIONS = [
  { label: "Blood Pressure", value: 10 },
  { label: "Body Temperature", value: 20 },
  { label: "Pulse Rate", value: 50 },
  { label: "Respiratory Rate", value: 100 },
  { label: "Oxygen Saturation", value: 101 },
  { label: "Weight", value: 72 },
  { label: "Height", value: 57 },
  { label: "Body Mass Index", value: 76 },
];

// Standard nursing-assessment onset descriptors (ED triage convention).
export const ONSET_TYPES = ["Sudden", "Gradual", "Chronic"];

export const TRIAGE_COLORS = {
  Critical: { bg: "bg-red-600", text: "text-white", border: "border-red-600" },
  High: {
    bg: "bg-orange-500",
    text: "text-white",
    border: "border-orange-500",
  },
  Moderate: {
    bg: "bg-yellow-400",
    text: "text-gray-900",
    border: "border-yellow-400",
  },
  Low: { bg: "bg-green-600", text: "text-white", border: "border-green-600" },
  Normal: { bg: "bg-blue-600", text: "text-white", border: "border-blue-600" },
};
