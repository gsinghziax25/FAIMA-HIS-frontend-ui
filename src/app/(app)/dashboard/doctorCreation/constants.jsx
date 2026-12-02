import { Button } from "@/components/ui/button";
import Image from "next/image";
import { FiEdit } from "react-icons/fi";

// `t` = useT("provider")
export const getProviderCreationTable = (router, t) => [
  {
    header: t("doctorCreation.columns.doctorName"),
    accessor: "providerName",
    sortable: true,
    columnSearchable: false,
    render: (row) => (
      <div className="flex items-center gap-3">
        {/* Provider Profile Image */}
        <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 bg-gray-100">
          <Image
            src={row?.profileImageUrl || "/images/default-thumbnail.png"}
            alt={row?.providerName || "Provider"}
            fill
            className="object-cover"
            sizes="48px"
            unoptimized
          />
        </div>

        {/* Provider Details */}
        <div className="flex flex-col min-w-0">
          <p className="text-sm font-medium text-primary capitalize">
            {row?.providerName || "-"}
          </p>

          <span className="text-xs text-gray-500">
            {row?.providerCode || "-"}
          </span>
        </div>
      </div>
    ),
  },
  {
    header: t("doctorCreation.columns.specialization"),
    accessor: "specialization",
    sortable: true,
    columnSearchable: false,
  },

  {
    header: t("doctorCreation.columns.email"),
    accessor: "email",
    sortable: true,
    columnSearchable: false,
    render: (row) => <bdi>{row.email}</bdi>,
  },
  {
    header: t("doctorCreation.columns.contact"),
    accessor: "contactNumber",
    sortable: true,
    columnSearchable: false,
    render: (row) => <bdi>{row.contactNumber}</bdi>,
  },

  {
    header: t("doctorCreation.columns.qualification"),
    accessor: "qualification",
    sortable: true,
    render: (row) => <div className="max-w-40">{row.qualification}</div>,
  },
  {
    header: t("doctorCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("doctorCreation.status.active")
          : t("doctorCreation.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("doctorCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/doctorCreation/create?providerId=${row.id}`)
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];

const EXPERIENCE_RANGES = [
  [0, 5],
  [6, 10],
  [11, 15],
  [16, 20],
  [21, 25],
  [26, 30],
  [31, 35],
  [36, 40],
  [41, 45],
  [46, 50],
];

const LANGUAGES = ["English", "Hindi", "Arabic", "Urdu", "Punjabi"];

export const doctorCreationForm = (
  doctorTypeOptions,
  specialityOptions,
  isEditMode,
  t
) => [
  {
    name: "doctorName",
    label: t("doctorCreation.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "doctor_type",
    label: t("doctorCreation.form.type"),
    required: true,
    type: "select",
    gridCols: 1,
    options: doctorTypeOptions,
  },

  // {
  //   name: "code",
  //   label: "Code",
  //   type: "text",
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "qualification",
    label: t("doctorCreation.form.qualification"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "designation",
    label: t("doctorCreation.form.designation"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "experienceYears",
    label: t("doctorCreation.form.experienceYears"),
    type: "select",
    required: true,
    gridCols: 1,
    options: [
      ...EXPERIENCE_RANGES.map(([from, to]) => ({
        label: t("doctorCreation.form.experienceRange", { from, to }),
        value: to,
      })),
      {
        label: t("doctorCreation.form.experienceOver", { years: 50 }),
        value: 51,
      },
    ],
  },
  {
    name: "specialization",
    label: t("doctorCreation.form.specialization"),
    type: "select",
    required: true,
    gridCols: 1,
    options: specialityOptions,
  },
  {
    name: "registrationNumber",
    label: t("doctorCreation.form.registrationNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "contactNumber",
    label: t("doctorCreation.form.contactNumber"),
    type: "number",
    required: true,
    gridCols: 1,
    maxLength: 10,
  },
  {
    name: "email",
    label: t("doctorCreation.form.email"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "address",
    label: t("doctorCreation.form.address"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "dateOfBirth",
    label: t("doctorCreation.form.dateOfBirth"),
    required: true,
    type: "date",
    gridCols: 1,
    max: new Date(new Date().setFullYear(new Date().getFullYear() - 18))
      .toISOString()
      .split("T")[0],
  },
  {
    name: "gender",
    label: t("doctorCreation.form.gender"),
    type: "select",
    required: true,
    gridCols: 1,
    options: [
      { label: t("doctorCreation.form.genderMale"), value: "male" },
      { label: t("doctorCreation.form.genderFemale"), value: "female" },
    ],
  },
  {
    name: "profileImageUrl",
    label: t("doctorCreation.form.profileImageUrl"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "languagesSpoken",
    label: t("doctorCreation.form.languagesSpoken"),
    type: "select",
    gridCols: 1,
    isMulti: true,
    // Stored values stay English; only the displayed label is translated.
    options: LANGUAGES.map((language) => ({
      label: t(`doctorCreation.form.languages.${language.toLowerCase()}`, {
        defaultValue: language,
      }),
      value: language,
    })),
  },
  {
    name: "awards",
    label: t("doctorCreation.form.awards"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "memberships",
    label: t("doctorCreation.form.memberships"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "educationDetails",
    label: t("doctorCreation.form.educationDetails"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "publications",
    label: t("doctorCreation.form.publications"),
    type: "text",
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("doctorCreation.form.isActive"),
          type: "radio",
          required: true,
          gridCols: 1,
          options: [
            { label: t("common.yes"), value: "yes" },
            { label: t("common.no"), value: "no" },
          ],
        },
        // {
        //   name: "isDelete",
        //   label: "Is Delete",
        //   type: "radio",
        //   required: true,
        //   gridCols: 1,
        //   options: [
        //     { label: "Yes", value: "yes" },
        //     { label: "No", value: "no" },
        //   ],
        // },
      ]
    : []),
  {
    name: "description",
    label: t("doctorCreation.form.description"),
    type: "textarea",
    required: false,
    gridCols: 2,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("doctorCreation.form.descriptionValidation"),
  },
  {
    name: "summary",
    label: t("doctorCreation.form.summary"),
    type: "textarea",
    gridCols: 2,
  },
];
export const getExperienceYearsSelectValue = (experienceYears) => {
  const years = Number(experienceYears);

  if (Number.isNaN(years)) return "";
  if (years <= 5) return 5;
  if (years <= 10) return 10;
  if (years <= 15) return 15;
  if (years <= 20) return 20;
  if (years <= 25) return 25;
  if (years <= 30) return 30;
  if (years <= 35) return 35;
  if (years <= 40) return 40;
  if (years <= 45) return 45;
  if (years <= 50) return 50;
  return 51;
};
