import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// Values are sent to the API / compared in code and stay English; only the displayed label is translated.
export const SOURCE_MODULE_OPTIONS = [
  { label: "Invoice", value: "Invoice" },
  { label: "Invoice Return", value: "InvoiceReturn" },
  { label: "Purchase Order", value: "PurchaseOrder" },
  { label: "Purchase Return", value: "PurchaseReturn" },
];

export const IS_DEFAULT_FALLBACK_OPTIONS = [
  { label: "Specific Category", value: "0" },
  { label: "Default Fallback (used when a category has no mapping yet)", value: "1" },
];

// Which source modules have a real master HIS exposes today, and therefore get a live
// search-as-you-type picker instead of a hand-typed GUID. Invoice/InvoiceReturn categories are
// HIS's SubServiceMaster (see loadServiceOptions in create/page.jsx). PurchaseOrder/PurchaseReturn
// have no equivalent yet — there is no Purchase module project in this codebase at all (task #88
// is exactly "wire it up"), so a "live" picker for it would just be a second hardcoded guess wearing
// a dropdown. Manual entry stays honest about that until the module exists.
export const MODULES_WITH_LIVE_CATEGORY_SOURCE = ["Invoice", "InvoiceReturn"];

// `t` = useT("finance")
export const getCategoryAccountMappingForm = (
  isEditMode,
  t,
  { accountOptions = [], costCentreOptions = [], analysisCodeOptions = [], sourceModule, loadServiceOptions } = {}
) => {
  const hasLiveSource = MODULES_WITH_LIVE_CATEGORY_SOURCE.includes(sourceModule);

  return [
  {
    name: "sourceModule",
    label: t("financeCategoryAccountMappings.form.sourceModule"),
    type: "select",
    required: true,
    gridCols: 1,
    disabled: isEditMode,
    options: SOURCE_MODULE_OPTIONS.map((o) => ({
      ...o,
      label: t(`financeCategoryAccountMappings.sourceModule.${keySlug(o.value)}`, { defaultValue: o.label }),
    })),
  },
  {
    name: "isDefaultFallback",
    label: t("financeCategoryAccountMappings.form.mappingType"),
    type: "radio",
    required: true,
    gridCols: 2,
    disabled: isEditMode,
    options: [
      { label: t("financeCategoryAccountMappings.mappingType.specific"), value: "0" },
      { label: t("financeCategoryAccountMappings.mappingType.fallback"), value: "1" },
    ],
  },
  hasLiveSource
    ? {
        name: "categoryId",
        label: t("financeCategoryAccountMappings.form.service"),
        type: "asyncSelect",
        gridCols: 1,
        disabled: isEditMode,
        placeholder: t("financeCategoryAccountMappings.form.servicePlaceholder"),
        loadOptions: loadServiceOptions,
      }
    : {
        name: "categoryId",
        label: t("financeCategoryAccountMappings.form.categoryId"),
        type: "text",
        gridCols: 1,
        disabled: isEditMode,
        placeholder:
          sourceModule === "PurchaseOrder" || sourceModule === "PurchaseReturn"
            ? t("financeCategoryAccountMappings.form.categoryIdPlaceholderPurchase")
            : t("financeCategoryAccountMappings.form.categoryIdPlaceholder"),
      },
  { name: "categoryName", label: t("financeCategoryAccountMappings.form.categoryName"), type: "text", required: true, gridCols: 1 },
  { name: "accountId", label: t("financeCategoryAccountMappings.form.glAccount"), type: "select", required: true, gridCols: 1, options: accountOptions },
  {
    name: "costCentreId",
    label: t("financeCategoryAccountMappings.form.costCentre"),
    type: "select",
    gridCols: 1,
    options: costCentreOptions,
    placeholder: t("financeCategoryAccountMappings.form.none"),
  },
  {
    name: "analysisCodeId",
    label: t("financeCategoryAccountMappings.form.analysisCode"),
    type: "select",
    gridCols: 1,
    options: analysisCodeOptions,
    placeholder: t("financeCategoryAccountMappings.form.none"),
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("financeCategoryAccountMappings.form.active"),
          type: "radio",
          options: [
            { label: t("financeCategoryAccountMappings.status.active"), value: "1" },
            { label: t("financeCategoryAccountMappings.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
  ];
};

export const getCategoryAccountMappingsTable = (router, t) => [
  {
    header: t("financeCategoryAccountMappings.columns.sourceModule"),
    accessor: "sourceModule",
    sortable: true,
    columnSearchable: true,
    render: (row) =>
      row.sourceModule
        ? t(`financeCategoryAccountMappings.sourceModule.${keySlug(row.sourceModule)}`, { defaultValue: row.sourceModule })
        : "—",
  },
  { header: t("financeCategoryAccountMappings.columns.category"), accessor: "categoryName", sortable: true, columnSearchable: true },
  {
    header: t("financeCategoryAccountMappings.columns.glAccount"),
    accessor: "accountCode",
    render: (row) => `${row.accountCode} - ${row.accountName}`,
  },
  {
    header: t("financeCategoryAccountMappings.columns.costCentre"),
    accessor: "costCentreName",
    render: (row) => row.costCentreName || "—",
  },
  {
    header: t("financeCategoryAccountMappings.columns.analysisCode"),
    accessor: "analysisCodeName",
    render: (row) => row.analysisCodeName || "—",
  },
  {
    header: t("financeCategoryAccountMappings.columns.fallback"),
    accessor: "isDefaultFallback",
    render: (row) =>
      row.isDefaultFallback ? (
        <span className="text-amber-600 font-medium">{t("financeCategoryAccountMappings.columns.fallbackDefault")}</span>
      ) : (
        "—"
      ),
  },
  {
    header: t("financeCategoryAccountMappings.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("financeCategoryAccountMappings.status.active") : t("financeCategoryAccountMappings.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("financeCategoryAccountMappings.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/financeCategoryAccountMappings/create?id=${row.id}`)}
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
