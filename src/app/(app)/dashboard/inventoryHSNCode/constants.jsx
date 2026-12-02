import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { hsnDate, shiftHsnDate } from "@/utils/inventoryHsnDates";

const effectiveDateField = (name, t) => {
  const isFrom = name === "effectiveFrom";
  const other = isFrom ? "effectiveTo" : "effectiveFrom";
  const label = t(`inventoryHSNCode.form.${name}`);
  const rangeMessage = t("inventoryHSNCode.validation.dateRange", {
    defaultValue: "Effective To must be later than Effective From.",
  });
  return {
    name, type: "custom", gridCols: 1,
    rules: {
      required: t("inventoryHSNCode.validation.dateRequired", {
        label, defaultValue: "{{label}} is required.",
      }),
      validate: (value, values) => {
        if (!value) return true;
        if (!hsnDate(value)) return t("inventoryHSNCode.validation.invalidDate", {
          defaultValue: "Enter a valid date.",
        });
        const otherDate = hsnDate(values[other]);
        return !otherDate || (isFrom ? value < otherDate : value > otherDate) || rangeMessage;
      },
    },
    render: ({ watch, setValue, error }) => (
      <div>
        <label className="block font-medium mb-2 md:text-sm lg:text-base">
          {label}<span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          value={watch(name) || ""}
          min={!isFrom ? shiftHsnDate(watch(other), 1) : undefined}
          max={isFrom ? shiftHsnDate(watch(other), -1) : undefined}
          onChange={(event) => {
            setValue(name, event.target.value);
            setValue(other, watch(other) || "");
          }}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1"
        />
        {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
      </div>
    ),
  };
};

// `t` = useT("inventory")
export const getHsnCodeForm = (isEditMode, t) => [
  {
    name: "inventoryHSNCodeName",
    label: t("inventoryHSNCode.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "inventoryHSNCodeCode",
    label: t("inventoryHSNCode.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  effectiveDateField("effectiveFrom", t),
  effectiveDateField("effectiveTo", t),

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryHSNCode.status.active"), value: "1" },
            { label: t("inventoryHSNCode.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "isDelete",
        //   label: "Delete",
        //   type: "radio",
        //   options: [
        //     { label: "Yes", value: "1" },
        //     { label: "No", value: "2" },
        //   ],
        //   gridCols: 1,
        // },
      ]
    : []),

  {
    name: "description",
    label: t("inventoryHSNCode.form.description"),
    type: "textarea",
    required: false,
    gridCols: 4,
    minLength: 0,
    maxLength: 0,
    validationMessage: t("inventoryHSNCode.form.descriptionValidation"),
  },
];

export const getHsnCodeTable = (router, dispatch, toggleUserStatus, t) => [
  {
    header: t("inventoryHSNCode.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.code}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryHSNCode.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("inventoryHSNCode.columns.description"),
    accessor: "description",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5 truncate">
        {row.description || "-"}
      </div>
    ),
  },
  {
    header: t("inventoryHSNCode.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive
          ? t("inventoryHSNCode.status.active")
          : t("inventoryHSNCode.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryHSNCode.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryHSNCode/create?inventoryHSNCodeId=${row.id}`
            )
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
