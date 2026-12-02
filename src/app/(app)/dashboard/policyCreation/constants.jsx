import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("invoicing")

export const getPolicyForm = (isEditMode, form3Ref, policyByIdData, t) => [
  {
    name: "policyName",
    label: t("policyCreation.form.policyName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  // {
  //   name: "policyCode",
  //   label: "Policy Code",
  //   type: "text",
  //   required: false,
  //   gridCols: 1,
  // },
  {
    name: "effectiveFrom",
    label: t("policyCreation.form.effectiveFrom"),
    type: "date",
    required: true,
    gridCols: 1,
    max: () => form3Ref.current?.getValues?.()?.effectiveTo || undefined,
  },
  {
    name: "effectiveTo",
    label: t("policyCreation.form.effectiveTo"),
    type: "date",
    required: true,
    gridCols: 1,
    min: () => form3Ref.current?.getValues()?.effectiveFrom || undefined,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("policyCreation.form.active"),
          type: "radio",
          defaultValue: isEditMode
            ? policyByIdData?.isActive
              ? "1"
              : "0"
            : "1",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isDelete",
          label: t("policyCreation.form.delete"),
          type: "radio",
          defaultValue: isEditMode
            ? policyByIdData?.isDelete
              ? "1"
              : "0"
            : "0",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
  {
    name: "description",
    label: t("policyCreation.form.description"),
    type: "textarea",
    required: true,
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("policyCreation.form.descriptionValidation"),
  },
];

export const formatDateForInput = (dateStr) => {
  if (!dateStr) return "";
  return dateStr.split("T")[0]; // "2025-04-01"
};

export const getPolicyColumns = (router, t) => [
  {
    header: t("policyCreation.columns.policyCode"),
    accessor: "policyCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.policyCode}</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("policyCreation.columns.policyName"),
    accessor: "policyName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.policyName}</p>
        </div>
      </div>
    ),
  },

  {
    header: t("policyCreation.columns.description"),
    accessor: "description",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.description}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("policyCreation.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("policyCreation.status.active")
          : t("policyCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("policyCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/policyCreation/create?policyId=${row.id}`)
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
