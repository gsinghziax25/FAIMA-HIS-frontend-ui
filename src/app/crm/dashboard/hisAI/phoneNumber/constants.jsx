import { Trash2 } from "lucide-react";

// `t` is the "crm" dictionary translator; it is optional so callers that have not been
// updated yet keep rendering the English labels.
const tr = (t, key, fallback, options) =>
  t ? t(`hisAIC.phoneNumber.${key}`, options) : fallback;

export const getPhoneNumbersTable = (handleDelete, t) => [
  {
    header: tr(t, "columns.country", "Country"),
    accessor: "country",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: tr(t, "columns.phoneNumber", "Phone Number"),
    accessor: "number",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi className="font-medium tabular-nums text-gray-700">{row.number}</bdi>,
  },

  {
    header: tr(t, "columns.type", "Type"),
    accessor: "type",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <span className="inline-flex rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium capitalize text-gray-600">
        {row.type || "—"}
      </span>
    ),
  },
  {
    header: tr(t, "columns.actions", "Actions"),
    accessor: "actions",
    sortable: false,
    columnSearchable: false,
    render: (row) => (
      <button
        type="button"
        className="flex items-center justify-center p-2 text-red-600 hover:text-red-700 transition-colors rounded hover:bg-red-50"
        onClick={() => handleDelete(row)}
        title={tr(t, "delete", "Delete")}
        aria-label={`${tr(t, "delete", "Delete")} ${row.number}`}
      >
        <Trash2 className="h-5 w-5" />
      </button>
    ),
  },
];

export const getPhoneNumberList = (selectedPhoneNumber, onSelect, t) => [
  {
    header: tr(t, "columns.select", "Select"),
    accessor: "phoneNumber",
    sortable: false,
    columnSearchable: false,
    render: (row) => (
      <input
        type="radio"
        name="selectedPhoneNumber"
        value={row.phoneNumber}
        checked={selectedPhoneNumber === row.phoneNumber}
        onChange={() => onSelect(row)}
        aria-label={tr(t, "selectNumber", `Select ${row.phoneNumber}`, {
          number: row.phoneNumber,
        })}
        className="h-4 w-4 cursor-pointer accent-red-500"
      />
    ),
  },
  {
    header: tr(t, "columns.phoneNumber", "Phone Number"),
    accessor: "phoneNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p><bdi>{row.phoneNumber || "-"}</bdi></p>,
  },

  {
    header: tr(t, "columns.type", "Type"),
    accessor: "type",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p className="capitalize">{row.type || "-"}</p>,
  },
  {
    header: tr(t, "columns.price", "Price"),
    accessor: "price",
    sortable: true,
    render: (row) => (
      <p><bdi>{typeof row.price === "number" ? `$${row.price.toFixed(2)}` : "-"}</bdi></p>
    ),
  },
];
