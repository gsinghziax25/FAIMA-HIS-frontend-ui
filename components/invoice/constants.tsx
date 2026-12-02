import { MdEdit, MdDelete } from "react-icons/md";

const labelOf = (t: any) => (key: string, fallback: string) =>
  t ? t(`invoiceComponentsC.columns.${key}`, { defaultValue: fallback }) : fallback;

export const getServiceColumns = (
  onEditService: (arg0: any) => void,
  onDeleteService: (arg0: any) => void,
  // Optional so existing callers keep working (English fallback) until they pass `t`.
  t?: any
) => {
  const tr = labelOf(t);
  return [
    {
      header: "#",
      accessor: "indexDisplay",
    },
    {
      header: tr("serviceName", "SERVICE NAME"),
      accessor: "serviceName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("providerName", "PROVIDER NAME"),
      accessor: "providerName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("quantity", "QUANTITY"),
      accessor: "quantity",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("rate", "RATE"),
      accessor: "rateDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("discount", "DISCOUNT"),
      accessor: "discountDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("tax", "TAX"),
      accessor: "taxDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("amount", "AMOUNT"),
      accessor: "amountDisplay",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: tr("edit", "EDIT"),
      render: (row: { id: any }) => (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onEditService(row);
          }}
          className="text-blue-600 hover:text-blue-800 cursor-pointer"
        >
          <MdEdit className="w-5 h-5" />
        </button>
      ),
    },
    {
      header: tr("delete", "DELETE"),
      render: (row: { id: any }) => {
        return (
          <button
            type="button"
            onClick={() => onDeleteService(row.id)}
            className="text-red-600 hover:text-red-800 cursor-pointer"
          >
            <MdDelete className="w-5 h-5" />
          </button>
        );
      },
    },
  ];
};
