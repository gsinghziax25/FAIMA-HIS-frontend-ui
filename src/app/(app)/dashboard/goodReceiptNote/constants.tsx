import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Ellipsis } from "lucide-react";
import { FiCheckCircle, FiPrinter, FiTrash2, FiXCircle } from "react-icons/fi";
import { MdRemoveRedEye } from "react-icons/md";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

export const statusStyles: Record<string, string> = {
  Pending: "border-orange-200 bg-orange-50 text-orange-500",
  "Partially Received": "border-amber-200 bg-amber-50 text-amber-600",
  Completed: "border-green-200 bg-green-50 text-green-600",
  Rejected: "border-red-200 bg-red-50 text-red-600",
  Draft: "border-gray-300 bg-gray-50 text-gray-500",
  Verified: "border-green-200 bg-green-50 text-green-600",
};

export const Badge = ({ value }: { value: string }) => {
  const t = useT("stock");
  return (
    <span
      className={`inline-flex rounded border px-2 py-1 text-xs ${
        statusStyles[value] ?? "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {t(`goodReceiptNote.status.${keySlug(value)}`, { defaultValue: value })}
    </span>
  );
};

export const getGoodReceiptTableColumns = (
  router,
  t: any,
  direction: "ltr" | "rtl" = "ltr"
) => [
  {
    header: t("goodReceiptNote.columns.grnNo"),
    accessor: "grnNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <bdi className="font-medium text-blue-700">{row.grnNumber}</bdi>
    ),
  },
  {
    header: t("goodReceiptNote.columns.poNumber"),
    accessor: "poNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.poNumber}</bdi>,
  },
  {
    header: t("goodReceiptNote.columns.vendor"),
    accessor: "vendor",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("goodReceiptNote.columns.invoiceChallan"),
    accessor: "invoiceNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.invoiceNumber}</bdi>,
  },
  {
    header: t("goodReceiptNote.columns.receivedOn"),
    accessor: "receivedOn",
    sortable: true,
    render: (row) => <bdi>{row.receivedOn}</bdi>,
  },
  { header: t("goodReceiptNote.columns.store"), accessor: "store", sortable: true },
  {
    header: t("goodReceiptNote.columns.ordered"),
    accessor: "ordered",
    sortable: true,
    render: (row) => <bdi>{row.ordered}</bdi>,
  },
  {
    header: t("goodReceiptNote.columns.received"),
    accessor: "received",
    sortable: true,
    render: (row) => <bdi>{row.received}</bdi>,
  },
  {
    header: t("goodReceiptNote.columns.accepted"),
    accessor: "accepted",
    sortable: true,
    render: (row) => <bdi className="text-green-600">{row.accepted}</bdi>,
  },
  {
    header: t("goodReceiptNote.columns.rejected"),
    accessor: "rejected",
    sortable: true,
    render: (row) => <bdi className="text-red-500">{row.rejected}</bdi>,
  },
  {
    header: t("goodReceiptNote.columns.valueSar"),
    accessor: "value",
    sortable: true,
    render: (row) => (
      <bdi className="font-semibold">{row.value.toLocaleString("en-US")}</bdi>
    ),
  },
  {
    header: t("goodReceiptNote.columns.qc"),
    accessor: "qcStatus",
    sortable: true,
    render: (row) => <Badge value={row.qcStatus} />,
  },
  {
    header: t("goodReceiptNote.columns.status"),
    accessor: "status",
    sortable: true,
    render: (row) => <Badge value={row.status} />,
  },
  {
    header: t("goodReceiptNote.columns.action"),
    accessor: "action",
    render: (row) => {
      return (
        <DropdownMenu dir={direction}>
          <DropdownMenuTrigger asChild>
            <Ellipsis className="cursor-pointer rotate-90" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/goodReceiptNote/view?id=${row.id}`)
              }
              className="cursor-pointer gap-2 text-sm"
              inset={""}
            >
              <MdRemoveRedEye className="w-4 h-4" />
              {t("goodReceiptNote.actions.viewDetails")}
            </DropdownMenuItem>

            <DropdownMenuItem
              inset={""}
              // onClick={() => openEditModal(row)}
              // onClick={() =>
              //   router.push(
              //     `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
              //   )
              // }
              className="cursor-pointer gap-2 text-sm"
            >
              <FiCheckCircle className="h-4 w-4 text-green-600" />
              {t("goodReceiptNote.actions.approve")}
            </DropdownMenuItem>
            <DropdownMenuItem
              inset={""}
              // onClick={() => openRejectModal(true)}
              // onClick={() =>
              //   router.push(
              //     `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
              //   )
              // }
              className="cursor-pointer gap-2 text-sm"
            >
              <FiXCircle className="h-4 w-4 text-red-600" />
              {t("goodReceiptNote.actions.reject")}
            </DropdownMenuItem>
            <DropdownMenuItem
              inset={""}
              // onClick={() => openEditModal(row)}
              // onClick={() =>
              //   router.push(
              //     `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
              //   )
              // }
              className="cursor-pointer gap-2 text-sm"
            >
              <FiPrinter className="h-4 w-4" />
              {t("common.print")}
            </DropdownMenuItem>
            <DropdownMenuItem
              // onClick={() => openEditModal(row)}
              // onClick={() =>
              //   router.push(
              //     `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
              //   )
              // }
              className="cursor-pointer gap-2 text-sm"
              inset={undefined}
            >
              <FiTrash2 className="h-4 w-4" />
              {t("common.delete")}
            </DropdownMenuItem>

            <DropdownMenuSeparator className={""} />
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
