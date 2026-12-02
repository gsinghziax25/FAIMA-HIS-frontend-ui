import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("lab")
export const getSpecimenTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("specimenType.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("specimenType.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "collectionMethod",
    label: t("specimenType.form.collectionMethod"),
    type: "text", // ya select agar fixed options ho
    required: true,
    gridCols: 1,
  },
  {
    name: "validityHours",
    label: t("specimenType.form.validityHours"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "storageRequirements",
    label: t("specimenType.form.storageRequirements"),
    type: "textarea",
    required: true,
    gridCols: 2,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("specimenType.form.active"),
          type: "radio",
          defaultValue: "1",
          options: [
            { label: t("common.yes"), value: "1" },
            { label: t("common.no"), value: "0" },
          ],
          gridCols: 1,
        },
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
      ]
    : []),
];
export const getSpecimenTableColumns = (router, dispatch, toggleUserStatus, t) => [
  {
    header: t("specimenType.columns.code"),
    accessor: "code",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p><bdi>{row.code}</bdi></p>
        </div>
      </div>
    ),
  },
  {
    header: t("specimenType.columns.name"),
    accessor: "name",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("specimenType.columns.collectionMethod"),
    accessor: "collectionMethod",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.collectionMethod}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("specimenType.columns.validityHours"),
    accessor: "validityHours",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p><bdi>{row.validityHours}</bdi></p>
        </div>
      </div>
    ),
  },

  {
    header: t("specimenType.columns.active"),
    accessor: "active",
    render: (row) => (
      <Button
        size="sm"
        variant={row.isActive ? "primary" : "dangerOutline"}
        onClick={() => dispatch(toggleUserStatus(row.id))}
      >
        {row.isActive ? t("specimenType.status.active") : t("specimenType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("specimenType.columns.createdOn"),
    accessor: "createdAt",
    render: (row) => (
      <div className="max-w-[350px] text-sm leading-5">
        <bdi>{row.createdAt || "-"}</bdi>
      </div>
    ),
  },

  {
    header: t("specimenType.columns.action"),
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
              `/dashboard/specimenType/create?specimenTypeId=${row.id}`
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
