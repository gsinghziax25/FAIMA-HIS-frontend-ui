import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("inventory")
export const getVendorFormCreation = (
  vendorTypeOptions,
  isEditMode,
  t,
  geography = {}
) => [
  {
    name: "vendorName",
    label: t("inventoryVendorMaster.form.vendorName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "vendorTypeId",
    label: t("inventoryVendorMaster.form.vendorTypeId"),
    type: "select",
    required: true,
    options: vendorTypeOptions,
    gridCols: 1,
  },

  {
    name: "commercialRegNo",
    label: t("inventoryVendorMaster.form.commercialRegNo"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  {
    name: "vatRegistrationNo",
    label: t("inventoryVendorMaster.form.vatRegNo"),
    type: "text",
    inputMode: "numeric",
    pattern: {
      value: /^3\d{13}3$/,
      message: t("inventoryVendorMaster.form.invalidVatRegNo"),
    },
    gridCols: 1,
  },

  {
    name: "nationalAddressId",
    label: t("inventoryVendorMaster.form.nationalAddressId"),
    required: true,
    type: "text",
    gridCols: 1,
  },

  {
    name: "contactPerson",
    label: t("inventoryVendorMaster.form.contactPerson"),
    required: true,
    type: "text",
    gridCols: 1,
  },

  {
    name: "mobileNo",
    label: t("inventoryVendorMaster.form.mobileNo"),
    required: true,
    type: "text",
    inputMode: "numeric",
    digitsOnly: true,
    minLength: 8,
    maxLength: 11,
    pattern: {
      value: /^[0-9]{8,11}$/,
      message: t("inventoryVendorMaster.form.invalidContactNumber"),
    },
    gridCols: 1,
  },

  {
    name: "phoneNo",
    label: t("inventoryVendorMaster.form.phoneNo"),
    type: "text",
    inputMode: "numeric",
    digitsOnly: true,
    minLength: 8,
    maxLength: 11,
    pattern: {
      value: /^[0-9]{8,11}$/,
      message: t("inventoryVendorMaster.form.invalidContactNumber"),
    },
    gridCols: 1,
    required: false,
  },

  {
    name: "email",
    label: t("inventoryVendorMaster.form.email"),
    type: "text",
    gridCols: 1,
    required: true,
  },

  {
    name: "country",
    label: t("inventoryVendorMaster.form.country"),
    type: "select",
    options: geography.countryOptions || [],
    onChange: geography.onCountryChange,
    gridCols: 1,
    required: true,
  },
  {
    name: "stateProvince",
    label: t("inventoryVendorMaster.form.stateProvince"),
    type: "select",
    options: geography.stateOptions || [],
    onChange: geography.onStateChange,
    disabled: !geography.countryId,
    gridCols: 1,
    required: true,
  },
  {
    name: "city",
    label: t("inventoryVendorMaster.form.city"),
    type: "select",
    options: geography.cityOptions || [],
    onChange: geography.onCityChange,
    disabled: !geography.stateId,
    gridCols: 1,
    required: true,
  },

  // {
  //   name: "area",
  //   label: t("inventoryVendorMaster.form.area"),
  //   type: "text",
  //   gridCols: 1,
  // },

  {
    name: "addressLine1",
    label: t("inventoryVendorMaster.form.addressLine1"),
    type: "text",
    gridCols: 2,
    required: true,
  },

  {
    name: "addressLine2",
    label: t("inventoryVendorMaster.form.addressLine2"),
    type: "text",
    gridCols: 2,
  },

  {
    name: "postalCode",
    label: t("inventoryVendorMaster.form.postalCode"),
    type: "text",
    gridCols: 1,
  },

  {
    name: "creditLimit",
    label: t("inventoryVendorMaster.form.creditLimit"),
    type: "number",
    gridCols: 1,
  },

  {
    name: "creditDays",
    label: t("inventoryVendorMaster.form.creditDays"),
    type: "number",
    gridCols: 1,
  },

  {
    name: "currencyCode",
    label: t("inventoryVendorMaster.form.currencyCode"),
    type: "text",
    gridCols: 1,
    required: true,
  },

  {
    name: "paymentTerms",
    label: t("inventoryVendorMaster.form.paymentTerms"),
    type: "select",
    gridCols: 1,
    required: true,
    options: [
      {
        label: "Advance Payment",
        value: "Advance Payment",
      },
      {
        label: "Immediate Payment ",
        value: "Immediate Payment",
      },
      {
        label: "Cash on Delivery(COD)",
        value: "Cash on Delivery(COD)",
      },
      {
        label: "15 days",
        value: "15 days",
      },
      {
        label: "30 days",
        value: "30 days",
      },
      {
        label: "60 days",
        value: "60 days",
      },
      {
        label: "90 days",
        value: "90 days",
      },
    ],
  },

  {
    name: "bankName",
    label: t("inventoryVendorMaster.form.bankName"),
    type: "text",
    gridCols: 1,
    required: true,
  },

  {
    name: "iban",
    label: t("inventoryVendorMaster.form.iban"),
    type: "text",
    gridCols: 1,
    required: true,
  },

  {
    name: "bankAccountNo",
    label: t("inventoryVendorMaster.form.bankAccountNo"),
    type: "text",
    gridCols: 1,
    required: true,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          type: "radio",
          options: [
            { label: t("inventoryVendorMaster.status.active"), value: "1" },
            { label: t("inventoryVendorMaster.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getVendorsTableList = (router, t) => [
  {
    header: t("inventoryVendorMaster.columns.vendorName"),
    sortable: true,
    columnSearchable: true,
    accessor: "vendorName",
    render: (row) => <p>{row.vendorName}</p>,
  },

  {
    header: t("inventoryVendorMaster.columns.city"),
    sortable: true,
    columnSearchable: true,
    accessor: "city",
  },

  {
    header: t("inventoryVendorMaster.columns.contactPerson"),
    sortable: true,
    columnSearchable: true,
    accessor: "contactPerson",
    render: (row) => <p>{row.contactPerson}</p>,
  },
  {
    header: t("inventoryVendorMaster.columns.mobile"),
    sortable: true,
    columnSearchable: true,
    accessor: "mobileNo",
    render: (row) => <bdi>{row.mobileNo}</bdi>,
  },
  {
    header: t("inventoryVendorMaster.columns.status"),
    accessor: "active",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive
          ? t("inventoryVendorMaster.status.active")
          : t("inventoryVendorMaster.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("inventoryVendorMaster.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/inventoryVendorMaster/create?inventoryVendorMasterId=${row.id}`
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
