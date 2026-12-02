type InventoryValues = Record<string, unknown>;

const REQUIRED_FIELDS_BY_TAB = [
  {
    tab: "Basic Information",
    fields: [
      ["itemCode", "Item Code"],
      ["itemName", "Item Name"],
      ["categoryId", "Category"],
      ["typeId", "Type"],
      ["groupId", "Group"],
      ["unitId", "Unit"],
      ["sectionId", "Section"],
      ["scheduleId", "Schedule"],
      ["countryOfOrigin", "Country"],
    ],
  },
  {
    tab: "Inventory Rules",
    fields: [
      ["returnTypeId", "Return Type"],
      ["stockTypeId", "Stock Type"],
      ["minStockLevel", "Min Stock"],
      ["maxStockLevel", "Max Stock"],
      ["reorderLevel", "Reorder Level"],
      ["reorderQuantity", "Reorder Quantity"],
    ],
  },
  {
    tab: "Medical Information",
    fields: [
      ["strength", "Strength"],
      ["strengthUnit", "Strength Unit"],
    ],
  },
  {
    tab: "Pricing & Tax",
    fields: [
      ["purchasePrice", "Purchase Price"],
      ["salePrice", "Sale Price"],
      ["mrp", "MRP"],
      ["gstPercentage", "GST %"],
    ],
  },
  {
    tab: "Storage Conditions",
    fields: [["storageCondtionId", "Storage Condition"]],
  },
  {
    tab: "Barcode & Tracking",
    fields: [
      ["barcode", "Barcode"],
      ["internalReferenceCode", "Reference Code"],
    ],
  },
] as const;

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "") ||
  (typeof value === "number" && Number.isNaN(value));

// `t` (optional) = useT("inventory"); without it the English labels above are used.
// Tab and field display names are looked up by their English label so the stored
// constants stay unchanged.
const labelKey = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

export const getMissingRequiredFieldsByTab = (
  values: InventoryValues,
  t?: any
) =>
  REQUIRED_FIELDS_BY_TAB.map(({ tab, fields }) => ({
    tab: t
      ? t(`inventoryItemsB.validation.tabs.${labelKey(tab)}`, {
          defaultValue: tab,
        })
      : tab,
    fields: fields
      .filter(([name]) => isEmpty(values[name]))
      .map(([name, label]) =>
        t
          ? t(`inventoryItemsB.validation.fields.${name}`, {
              defaultValue: label,
            })
          : label
      ),
  })).filter(({ fields }) => fields.length > 0);

export const getInventoryTabsValidationMessage = (
  values: InventoryValues,
  t?: any
) => {
  const missing = getMissingRequiredFieldsByTab(values, t);

  if (missing.length === 0) return null;

  return [
    t
      ? t("inventoryItemsB.validation.intro")
      : "Please fill all required fields:",
    ...missing.map(
      ({ tab, fields }) => `<b>${tab}</b>: ${fields.join(t ? t("inventoryItemsB.validation.separator") : ", ")}`
    ),
  ].join("<br/>");
};
