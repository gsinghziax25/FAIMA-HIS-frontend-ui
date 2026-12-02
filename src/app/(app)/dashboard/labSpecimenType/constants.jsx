import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("lab")
export const getLabSpecimenTypeForm = (isEditMode, t) => [
  {
    name: "code",
    label: t("labSpecimenType.form.code"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("labSpecimenType.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "collectionMethod",
    label: t("labSpecimenType.form.collectionMethod"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "containerType",
    label: t("labSpecimenType.form.containerType"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "storageRequirements",
    label: t("labSpecimenType.form.storageRequirements"),
    type: "text",
    gridCols: 1,
  },
  {
    name: "validityHours",
    label: t("labSpecimenType.form.validityHours"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "retentionDays",
    label: t("labSpecimenType.form.retentionDays"),
    type: "number",
    gridCols: 1,
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("labSpecimenType.form.active"),
          type: "radio",
          options: [
            { label: t("labSpecimenType.status.active"), value: "1" },
            { label: t("labSpecimenType.status.inactive"), value: "0" },
          ],
          gridCols: 1,
        },
      ]
    : []),
];

export const getLabSpecimenTypeTable = (router, t) => [
  {
    header: t("labSpecimenType.columns.code"),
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
    header: t("labSpecimenType.columns.name"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.name}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("labSpecimenType.columns.collectionMethod"),
    accessor: "collectionMethod",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.collectionMethod}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("labSpecimenType.columns.containerType"),
    accessor: "containerType",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.containerType}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("labSpecimenType.columns.validityHours"),
    accessor: "validityHours",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p><bdi>{row.validityHours}</bdi></p>
        </div>
      </div>
    ),
  },
  {
    header: t("labSpecimenType.columns.retentionDays"),
    accessor: "retentionDays",
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p><bdi>{row.retentionDays}</bdi></p>
        </div>
      </div>
    ),
  },
  {
    header: t("labSpecimenType.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("labSpecimenType.status.active") : t("labSpecimenType.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("labSpecimenType.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/labSpecimenType/create?labSpecimenTypeId=${row.id}`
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
