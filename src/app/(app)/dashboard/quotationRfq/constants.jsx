import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FiEdit } from "react-icons/fi";
import { MdRemoveRedEye } from "react-icons/md";
import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("stock")
export const getQuotationRfqTableColumns = (router, t) => [
  {
    header: t("quotationRfq.columns.qtnNo"),
    accessor: "indentName",
    sortable: true,
    render: (row) => (
      <span>
        <bdi>{row.indentName}</bdi>
      </span>
    ),
  },
  {
    header: t("quotationRfq.columns.vendor"),
    accessor: "itemName",
    render: (row) => <span>{row.itemName}</span>,
  },
  {
    header: t("quotationRfq.columns.indent"),
    accessor: "quantity",
    render: (row) => (
      <Link
        href="/dashboard/quotationRfq/generatepo&Negotiate"
        className="text-blue-600 hover:text-blue-800 hover:underline"
      >
        <bdi>IND-26-42</bdi>
      </Link>
    ),
  },
  {
    header: t("quotationRfq.columns.items"),
    accessor: "remarks",
    render: (row) => <span>Paracetamol</span>,
  },
  {
    header: t("quotationRfq.columns.quoted"),
    accessor: "isShow",
    render: (row) => (
      <>
        <bdi>4/2</bdi>
      </>
    ),
  },
  {
    header: t("quotationRfq.columns.totalAmount"),
    accessor: "isShow",
    render: (row) => (
      <>
        <bdi>71000</bdi>
      </>
    ),
  },
  {
    header: t("quotationRfq.columns.submitted"),
    accessor: "isShow",
    render: (row) => (
      <>
        <bdi>2026-7-12</bdi>
      </>
    ),
  },
  {
    header: t("quotationRfq.columns.until"),
    accessor: "isShow",
    render: (row) => (
      <>
        <bdi>2026-7-12</bdi>
      </>
    ),
  },
  {
    header: t("quotationRfq.columns.status"),
    accessor: "isShow",
    render: (row) => (
      <Button size="sm" variant={row.isShow ? "primary" : "dangerOutline"}>
        {t(`quotationRfq.status.${keySlug("Received")}`, {
          defaultValue: "Received",
        })}
      </Button>
      //   <Button size="sm" variant={row.isShow ? "primary" : "dangerOutline"}>
      //   Negosiating
      // </Button>
      //   <Button size="sm" variant={row.isShow ? "primary" : "dangerOutline"}>
      //   Pending
      // </Button>
    ),
  },

  // {
  //   header: "Attachment",
  //   accessor: "action",
  //   render: (row) => (
  //     <>
  //       <div className="flex items-center gap-2">
  //         <button
  //           title="View Patient"
  //           className="font-semibold"
  //           onClick={() =>
  //             router.push(`/dashboard/indents/view?indentItemId=${row.id}`)
  //           }
  //         >
  //           <MdRemoveRedEye className="w-5 h-5 cursor-pointer text-primary hover:scale-110 transition-all duration-300" />
  //         </button>

  //         <span>|</span>
  //         <button
  //           className="cursor-pointer transition hover:scale-110"
  //           onClick={() =>
  //             router.push(`/dashboard/indents/create?indentItemId=${row.id}`)
  //           }
  //         >
  //           <FiEdit className="w-5 h-5" />
  //         </button>
  //       </div>
  //     </>
  //   ),
  // },
];

// `t` = useT("stock")
export const getQuotationRfqCreationForm = ({
  t,
  indentOptions = [],
  vendorOptions = [],
  manufacturerOptions = [],
  paymentTermOptions = [],
} = {}) => [
  {
    name: "quotationNo",
    label: t("quotationRfq.form.quotationNo.label"),
    type: "text",
    required: true,
    gridCols: 1,
    placeholder: t("quotationRfq.form.quotationNo.placeholder"),
  },
  {
    name: "quotationDate",
    label: t("quotationRfq.form.quotationDate.label"),
    type: "date",
    gridCols: 1,
    required: true,
  },
  {
    name: "indentId",
    label: t("quotationRfq.form.indentId.label"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("quotationRfq.form.indentId.placeholder"),
    options: indentOptions,
  },
  {
    name: "vendorId",
    label: t("quotationRfq.form.vendorId.label"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("quotationRfq.form.vendorId.placeholder"),
    options: vendorOptions,
  },
  {
    name: "validUntil",
    label: t("quotationRfq.form.validUntil.label"),
    type: "date",
    required: true,
    gridCols: 1,
  },
  {
    name: "paymentTerms",
    label: t("quotationRfq.form.paymentTerms.label"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("quotationRfq.form.paymentTerms.placeholder"),
    options: paymentTermOptions,
  },
  {
    name: "manufacturer",
    label: t("quotationRfq.form.manufacturer.label"),
    type: "select",
    required: true,
    gridCols: 1,
    placeholder: t("quotationRfq.form.manufacturer.placeholder"),
    options: manufacturerOptions,
  },
  {
    name: "dispatchDate",
    label: t("quotationRfq.form.dispatchDate.label"),
    type: "date",
    required: true,
    gridCols: 1,
  },
];
