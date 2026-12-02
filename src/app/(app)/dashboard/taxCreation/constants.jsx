import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("invoicing")

export const getTaxForm = (isEditMode, loadCountryOptions, taxByIdData, t) => [
  {
    name: "taxName",
    label: t("taxCreation.form.taxName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "taxDisplayName",
    label: t("taxCreation.form.taxDisplayName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "taxRate",
    label: t("taxCreation.form.taxRate"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "countryId",
    label: t("taxCreation.form.country"),
    type: "asyncSelect",
    loadOptions: loadCountryOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.countryName || "-",
    defaultOptions: isEditMode && taxByIdData ? [{ id: taxByIdData.countryId, countryName: taxByIdData.countryName }] : [],
    required: true,
    gridCols: 1,
    // options: countryOptions,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("taxCreation.form.active"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
        {
          name: "isDeleted",
          label: t("taxCreation.form.delete"),
          type: "radio",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getTaxTable = (router, t) => [
  {
    header: t("taxCreation.columns.taxName"),
    accessor: "taxName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.taxName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("taxCreation.columns.taxDisplayName"),
    accessor: "taxDisplayName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.taxDisplayName}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("taxCreation.columns.taxRate"),
    accessor: "taxRate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>
            <bdi>{row.taxRate} %</bdi>
          </p>
        </div>
      </div>
    ),
  },
  {
    header: t("taxCreation.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        // onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive
          ? t("taxCreation.status.active")
          : t("taxCreation.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("taxCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/taxCreation/create?taxId=${row.id}`)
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
