import { Button } from "@/components/ui/button";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { dateLocale } from "@/lib/i18n/format";
import { FiEdit } from "react-icons/fi";

// `t` = useT("opd"); `lang` = current UI language ("en" | "ar").
// Same output shape as the former utils/helpers formatDate (zone-less timestamps are UTC,
// shown in Asia/Kolkata), but month names / am-pm follow the UI language.
const formatCreatedOn = (date, lang) => {
  if (!date) return "-";
  const normalizedDate = date.endsWith("Z") ? date : `${date}Z`;
  const parsed = new Date(normalizedDate);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString(dateLocale(lang), {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

export const getReferralTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("referralType.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("referralType.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("referralType.form.active"),
          type: "radio",
          defaultValue: "1",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),

  // {
  //   name: "isDeleted",
  //   label: "Delete",
  //   type: "radio",
  //   defaultValue: "0",
  //   options: [
  //     { label: "Yes", value: "1" },
  //     { label: "No", value: "0" },
  //   ],
  //   gridCols: 1,
  // },
];

export const getReferralTypeTablecolumns = (dispatch, router, t, lang = "en") => [
  {
    header: t("referralType.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.code}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("referralType.columns.name"),
    accessor: "name",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("referralType.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive ? t("referralType.status.active") : t("referralType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("referralType.columns.createdOn"),
    accessor: "createdAt",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5">
        {formatCreatedOn(row.createdAt, lang)}
      </div>
    ),
  },

  {
    header: t("referralType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        {/* <button
                        onClick={() => router.push(`/dashboard/users?id=${row.id}`)}
                        className="text-primary cursor-pointer transition hover:scale-110"
                    >
                        <MdRemoveRedEye className="w-5 h-5" />
                    </button> | */}

        <button
          onClick={() =>
            router.push(
              `/dashboard/referralType/create?referralTypeId=${row.id}`
            )
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
        {/* |

                    <button
                        onClick={() => {
                            confirmDelete(() => {
                                dispatch(deleteUser(row.id));
                            });
                        }}
                        className="cursor-pointer text-red-600 transition hover:scale-110"
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
      </div>
    ),
  },
];
