import i18n from "i18next";
import { Button } from "@/components/ui/button";
import { MdRemoveRedEye } from "react-icons/md";

// Callers should pass the `stock` translator from useT("stock"); the global fixed-t is only a
// fallback for callers that haven't been updated to pass it yet.
const resolveT = (t) => t || i18n.getFixedT(i18n.language, "stock");

export const getIndentTableColumns = (router, t) => [
  {
    header: t("indentsB.list.columns.indentDate"),
    accessor: "indentDate",
    sortable: true,
    render: (row) => (
      <span>
        <bdi>{row.indentDate}</bdi>
      </span>
    ),
  },

  {
    header: t("indentsB.list.columns.indentNo"),
    accessor: "indentName",
    sortable: true,
    render: (row) => (
      <span>
        <bdi>{row.indentName}</bdi>
      </span>
    ),
  },

  // {
  //   header: "Show",
  //   accessor: "isShow",
  //   render: (row) => (
  //     <Button size="sm" variant={row.isShow ? "primary" : "dangerOutline"}>
  //       {row.isShow ? "Yes" : "No"}
  //     </Button>
  //   ),
  // },
  {
    header: t("indentsB.list.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("indentsB.state.active") : t("indentsB.state.inactive")}
      </Button>
    ),
  },
  {
    header: t("indentsB.list.columns.action"),
    accessor: "action",
    render: (row) => (
      <>
        <div className="flex items-center gap-2">
          <button
            title={t("indentsB.list.viewIndent")}
            className="font-semibold"
            onClick={() => {
              const indentNumber = row.indentNumber || row.indentName;

              if (indentNumber && indentNumber !== "-") {
                router.push(
                  `/dashboard/indents/view?indentNumber=${encodeURIComponent(
                    indentNumber
                  )}`
                );
              }
            }}
          >
            <MdRemoveRedEye className="w-5 h-5 cursor-pointer text-primary hover:scale-110 transition-all duration-300" />
          </button>

          {/* <span>|</span> */}
          {/* <button
            className="cursor-pointer transition hover:scale-110"
            onClick={() =>
              router.push(`/dashboard/indents/create?indentItemId=${row.id}`)
            }
          >
            <FiEdit className="w-5 h-5" />
          </button> */}
        </div>
      </>
    ),
  },
];

export const getIndentsFormFields = (
  isEditMode,
  indentMasterOptions,
  itemOptions,
  tFn
) => {
  const t = resolveT(tFn);
  return [
  // {
  //   name: "indentDate",
  //   label: "Indent Date",
  //   type: "date",
  //   required: true,
  //   gridCols: 1,
  // },
  // {
  //   name: "indentNumber",
  //   label: "Indent No",
  //   type: "select",
  //   options: indentMasterOptions,
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "itemId",
    label: t("indentsB.form.itemList"),
    type: "select",
    isMulti: true,
    options: itemOptions,
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("indentsB.state.active"),
          type: "radio",
          options: [
            { label: t("indentsB.state.active"), value: "1" },
            { label: t("indentsB.state.inactive"), value: "2" },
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
  ];
};

export const getVendorModalColumns = (
  selectedVendors,
  vendors,
  setSelectedVendors,
  handleVendorSelect,
  tFn
) => {
  const t = resolveT(tFn);
  const mappedVendors = vendors.filter((vendor) => vendor.isVendorMapped);

  return [
    {
      header: (
        <input
          type="checkbox"
          checked={
            selectedVendors.length === mappedVendors.length &&
            mappedVendors.length > 0
          }
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedVendors(mappedVendors.map((v) => v.id));
            } else {
              setSelectedVendors([]);
            }
          }}
        />
      ),
      accessor: "select",
      isCheckbox: true,
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedVendors.includes(row.id)}
          onChange={() => handleVendorSelect(row.id)}
          disabled={!row.isVendorMapped}
        />
      ),
    },
    {
      header: t("indentsB.vendorModal.columns.selectedItems"),
      accessor: "matchedItems",
      render: (row) => (
        <div className="space-y-1">
          {row.matchedItems?.map((item) => (
            <div key={item.id}>{item.itemName || "-"}</div>
          ))}
        </div>
      ),
    },
    {
      header: t("indentsB.vendorModal.columns.quantity"),
      accessor: "itemQuantity",
      render: (row) => (
        <div className="space-y-1">
          {row.matchedItems?.map((item) => (
            <div key={item.id}>
              <bdi>{item.quantity || "-"}</bdi>
            </div>
          ))}
        </div>
      ),
    },
    // {
    //   header: "Is Show",
    //   accessor: "itemIsShow",
    //   render: (row) => (
    //     <div className="space-y-1">
    //       {row.matchedItems?.map((item) => (
    //         <div key={item.id}>{item.isShow ? "Yes" : "No"}</div>
    //       ))}
    //     </div>
    //   ),
    // },
    // {
    //   header: "Remarks",
    //   accessor: "itemRemarks",
    //   render: (row) => (
    //     <div className="space-y-1">
    //       {row.matchedItems?.map((item) => (
    //         <div key={item.id}>{item.remarks || "-"}</div>
    //       ))}
    //     </div>
    //   ),
    // },

    {
      header: t("indentsB.vendorModal.columns.vendorType"),
      accessor: "vendorTypeName",
    },
    {
      header: t("indentsB.vendorModal.columns.vendorName"),
      accessor: "vendorName",
    },
    {
      header: t("indentsB.vendorModal.columns.email"),
      accessor: "email",
    },
    {
      header: t("indentsB.vendorModal.columns.contactPerson"),
      accessor: "contactPerson",
    },
    {
      header: t("indentsB.vendorModal.columns.mobile"),
      accessor: "mobileNo",
    },

    {
      header: t("indentsB.vendorModal.columns.commercialRegNo"),
      accessor: "commercialRegNo",
    },
  ];
};
