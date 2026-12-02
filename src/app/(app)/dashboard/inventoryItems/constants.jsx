import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/billing/currency";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory") — passed in by the caller as the LAST argument of every factory.
// Falls back to returning the key so a caller that forgot to pass it never crashes.
const fallbackT = (key) => key;

// Stored values stay "1"/"0"; only the displayed label is translated.
const yesNoOptions = (t) => [
  { label: t("common.yes"), value: "1" },
  { label: t("common.no"), value: "0" },
];

export const getBasisInfoTabForm = (
  isEditMode,
  categoryOptions,
  typeListOptions,
  unitOptions,
  sectionOptions,
  scheduledOptions,
  groupOptions,
  countryOptions,
  t = fallbackT
) => [
  {
    name: "itemCode",
    label: t("inventoryItemsA.form.itemCode"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "itemName",
    label: t("inventoryItemsA.form.itemName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "categoryId",
    label: t("inventoryItemsA.form.category"),
    type: "select",
    required: true,
    gridCols: 1,
    options: categoryOptions,
  },

  {
    name: "typeId",
    label: t("inventoryItemsA.form.typeId"),
    type: "select",
    required: true,
    gridCols: 1,
    options: typeListOptions,
  },
  {
    name: "groupId",
    label: t("inventoryItemsA.form.group"),
    type: "select",
    required: true,
    gridCols: 1,
    options: groupOptions,
    disabled: true,
  },

  {
    name: "unitId",
    label: t("inventoryItemsA.form.unit"),
    type: "select",
    required: true,
    gridCols: 1,
    options: unitOptions,
  },
  {
    name: "sectionId",
    label: t("inventoryItemsA.form.section"),
    type: "select",
    required: true,
    gridCols: 1,
    options: sectionOptions,
  },
  {
    name: "scheduleId",
    label: t("inventoryItemsA.form.schedule"),
    type: "select",
    required: true,
    gridCols: 1,
    options: scheduledOptions,
  },

  {
    name: "countryOfOrigin",
    label: t("inventoryItemsA.form.country"),
    type: "select",
    options: countryOptions || [],
    gridCols: 1,
    required: true,
  },

  {
    name: "description",
    label: t("inventoryItemsA.form.description"),
    type: "textarea",
    gridCols: 2,
    minLength: 0,
    maxLength: 0,
    validationMessage: t("inventoryItemsA.form.descriptionLength"),
  },
];

export const getInventoryRulesTabForm = (
  isEditMode,
  returnTypeOptions,
  stockTypeOptions,
  t = fallbackT
) => [
  {
    name: "returnTypeId",
    label: t("inventoryItemsA.form.returnType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: returnTypeOptions,
  },
  {
    name: "stockTypeId",
    label: t("inventoryItemsA.form.stockType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: stockTypeOptions,
  },

  {
    name: "minStockLevel",
    label: t("inventoryItemsA.form.minStock"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "maxStockLevel",
    label: t("inventoryItemsA.form.maxStock"),
    type: "number",
    gridCols: 1,
    required: true,
  },

  {
    name: "reorderLevel",
    label: t("inventoryItemsA.form.reorderLevel"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "reorderQuantity",
    label: t("inventoryItemsA.form.reorderQuantity"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "isBatchApplicable",
    type: "radio",
    gridCols: 1,
    label: t("inventoryItemsA.form.batchApplicable"),
    options: yesNoOptions(t),
  },

  {
    name: "isExpiryApplicable",
    type: "radio",
    gridCols: 1,
    label: t("inventoryItemsA.form.expiryApplicable"),
    options: yesNoOptions(t),
  },
  {
    name: "isStockItem",
    type: "radio",
    label: t("inventoryItemsA.form.stockItem"),
    gridCols: 1,
    options: yesNoOptions(t),
  },
];

export const getMedicalInformationTabForm = (isEditMode, t = fallbackT) => [
  {
    name: "strength",
    label: t("inventoryItemsA.form.strength"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "strengthUnit",
    label: t("inventoryItemsA.form.strengthUnit"),
    type: "text",
    gridCols: 1,
    required: true,
  },
  {
    name: "dosageForm",
    label: t("inventoryItemsA.form.dosageForm"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "isPrescriptionRequired",
    type: "radio",
    gridCols: 1,
    label: t("inventoryItemsA.form.isPrescription"),
    options: yesNoOptions(t),
  },
];

export const getPricingTaxTabForm = (
  isEditMode,
  categoryOptions,
  hSNCodeOptions,
  typeListOptions,
  returnTypeOptions,
  storageConditionOptions,
  unitOptions,
  sectionOptions,
  scheduledOptions,
  groupOptions,
  stockTypeOptions,
  t = fallbackT
) => [
  {
    name: "purchasePrice",
    label: t("inventoryItemsA.form.purchasePrice"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "salePrice",
    label: t("inventoryItemsA.form.salePrice"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "mrp",
    label: t("inventoryItemsA.form.mrp"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "gstPercentage",
    label: t("inventoryItemsA.form.vat"),
    type: "number",
    gridCols: 1,
    required: true,
  },
  {
    name: "hsnCodeId",
    label: t("inventoryItemsA.form.hsnCode"),
    type: "select",
    required: false,
    gridCols: 1,
    options: hSNCodeOptions,
  },
  // Clinical charge capture: what kind of supply this is and whether using it in a
  // procedure/case is charged to the patient (non-billable = absorbed by the facility).
  {
    name: "itemKind",
    label: t("inventoryItemsA.form.itemKind"),
    type: "select",
    required: false,
    gridCols: 1,
    options: ["Drug", "Consumable", "Implant"].map((kind) => ({
      label: t(`inventoryItemsA.form.itemKindOptions.${kind}`),
      value: kind,
    })),
  },
  {
    name: "isBillable",
    type: "radio",
    gridCols: 1,
    label: t("inventoryItemsA.form.isBillable"),
    options: yesNoOptions(t),
  },
];

export const getStorageConditionsTabForm = (
  isEditMode,
  categoryOptions,
  hSNCodeOptions,
  typeListOptions,
  returnTypeOptions,
  storageConditionOptions,
  unitOptions,
  sectionOptions,
  scheduledOptions,
  groupOptions,
  stockTypeOptions,
  t = fallbackT
) => [
  {
    name: "storageCondtionId",
    label: t("inventoryItemsA.form.storageCondition"),
    type: "select",
    required: true,
    gridCols: 1,
    options: storageConditionOptions,
  },
  {
    name: "minTemperature",
    label: t("inventoryItemsA.form.minTemperature"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "maxTemperature",
    label: t("inventoryItemsA.form.maxTemperature"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "isTemperatureSensitive",
    type: "radio",
    gridCols: 1,
    label: t("inventoryItemsA.form.temperatureSensitive"),
    options: yesNoOptions(t),
  },
];

export const getBarCodeTabForm = (
  isEditMode,
  categoryOptions,
  hSNCodeOptions,
  typeListOptions,
  returnTypeOptions,
  storageConditionOptions,
  unitOptions,
  sectionOptions,
  scheduledOptions,
  groupOptions,
  stockTypeOptions,
  t = fallbackT
) => [
  {
    name: "barcode",
    label: t("inventoryItemsA.form.barcode"),
    type: "text",
    gridCols: 1,
    required: true,
  },
  {
    name: "internalReferenceCode",
    label: t("inventoryItemsA.form.referenceCode"),
    type: "text",
    gridCols: 1,
    required: true,
  },
];

// export const getInventoryItemTableColumns = (router) => [
//   {
//     header: "Item Name",
//     accessor: "itemName",
//     render: (row) => (
//       <div className="max-w-[350px] text-sm leading-5 truncate py-1.5">
//         {row.itemName || "-"}
//       </div>
//     ),
//   },

//   {
//     header: "MRP",
//     accessor: "mrp",
//     sortable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.mrp}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Item Code",
//     accessor: "itemCode",
//     sortable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.itemCode}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Maximum Stock Level",
//     accessor: "maxStockLevel",
//     sortable: true,
//     render: (row) => (
//       <div className="max-w-[350px] text-sm leading-5 truncate">
//         {row.maxStockLevel || "-"}
//       </div>
//     ),
//   },

//   {
//     header: "Minimum Stock Level",
//     accessor: "minStockLevel",
//     sortable: true,
//     render: (row) => (
//       <div className="max-w-[350px] text-sm leading-5 truncate">
//         {row.minStockLevel || "-"}
//       </div>
//     ),
//   },

//   {
//     header: "Action",
//     accessor: "action",
//     render: (row) => (
//       <div className="flex gap-2">
//         <button
//           onClick={() =>
//             router.push(
//               `/dashboard/inventoryItems/create?inventoryItemsId=${row.id}`
//             )
//           }
//           className="cursor-pointer transition hover:scale-110"
//         >
//           <FiEdit className="w-5 h-5" />
//         </button>
//       </div>
//     ),
//   },
// ];

export const getInventoryItemTableColumns = (router, t = fallbackT) => [
  {
    header: t("inventoryItemsA.columns.item"),
    accessor: "itemName",
    render: (row) => (
      <div className="py-1.5 max-w-[280px]">
        <p className="text-sm font-medium text-gray-900 truncate">
          {row.itemName || "-"}
        </p>
        <p className="text-xs text-gray-500 truncate">
          <bdi>{row.itemCode}</bdi> {row.brandName ? `• ${row.brandName}` : ""}
        </p>
        {row.isPrescriptionRequired && (
          <span className="inline-block mt-1 text-[10px] font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
            {t("inventoryItemsA.columns.rxRequired")}
          </span>
        )}
      </div>
    ),
  },
  {
    header: t("inventoryItemsA.columns.composition"),
    accessor: "strength",
    render: (row) => (
      <div className="text-sm">
        <p className="text-gray-900">
          <bdi>
            {row.strength} {row.strengthUnit}
          </bdi>
        </p>
        <p className="text-xs text-gray-500">{row.dosageForm}</p>
      </div>
    ),
  },
  {
    header: t("inventoryItemsA.columns.manufacturer"),
    accessor: "manufacturerName",
    render: (row) => (
      <div className="text-sm max-w-[200px]">
        <p className="text-gray-900 truncate">{row.manufacturerName || "-"}</p>
        <p className="text-xs text-gray-500 truncate">{row.countryOfOrigin}</p>
      </div>
    ),
  },
  {
    header: t("inventoryItemsA.columns.pricing"),
    accessor: "mrp",
    sortable: true,
    render: (row) => (
      <div className="text-sm">
        <p className="text-gray-900 font-medium">
          {t("inventoryItemsA.columns.mrp")} <bdi>{formatMoney(row.mrp)}</bdi>
        </p>
        <p className="text-xs text-gray-500">
          {t("inventoryItemsA.columns.purchaseShort")}:{" "}
          <bdi>{formatMoney(row.purchasePrice)}</bdi> •{" "}
          {t("inventoryItemsA.columns.saleShort")}:{" "}
          <bdi>{formatMoney(row.salePrice)}</bdi> •{" "}
          {t("inventoryItemsA.columns.gst")} <bdi>{row.gstPercentage}%</bdi>
        </p>
      </div>
    ),
  },
  {
    header: t("inventoryItemsA.columns.stockLevels"),
    accessor: "minStockLevel",
    sortable: true,
    render: (row) => (
      <div className="text-sm">
        <p className="text-gray-900">
          <bdi>
            {row.minStockLevel} - {row.maxStockLevel}
          </bdi>
        </p>
        <p className="text-xs text-gray-500">
          {t("inventoryItemsA.columns.reorder")}: <bdi>{row.reorderLevel}</bdi>{" "}
          {t("inventoryItemsA.columns.qty")} <bdi>{row.reorderQuantity}</bdi>
        </p>
      </div>
    ),
  },
  {
    header: t("inventoryItemsA.columns.attributes"),
    accessor: "flags",
    render: (row) => (
      <div className="flex flex-wrap gap-1 max-w-[220px]">
        {row.isBatchApplicable && (
          <span className="text-[10px] font-medium text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
            {t("inventoryItemsA.columns.batch")}
          </span>
        )}
        {row.isExpiryApplicable && (
          <span className="text-[10px] font-medium text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded">
            {t("inventoryItemsA.columns.expiry")}
          </span>
        )}
        {row.isReturnable && (
          <span className="text-[10px] font-medium text-green-700 bg-green-50 px-1.5 py-0.5 rounded">
            {t("inventoryItemsA.columns.returnable")}
          </span>
        )}
        {row.isTemperatureSensitive && (
          <span className="text-[10px] font-medium text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
            <bdi>
              {row.minTemperature}-{row.maxTemperature}°C
            </bdi>
          </span>
        )}
      </div>
    ),
  },
  {
    header: t("inventoryItemsA.columns.status"),
    accessor: "isActive",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "active" : "inActive"}
        // onClick={() => toggleActive(row.id)}
      >
        ●{" "}
        {row.isActive
          ? t("inventoryItemsA.status.active")
          : t("inventoryItemsA.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("inventoryItemsA.columns.action"),
    accessor: "action",
    render: (row) => (
      <button
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() =>
          router.push(
            `/dashboard/inventoryItems/create?inventoryItemsId=${row.id}`
          )
        }
        className="cursor-pointer transition hover:scale-110"
      >
        <FiEdit className="w-5 h-5" />
      </button>
    ),
  },
];
