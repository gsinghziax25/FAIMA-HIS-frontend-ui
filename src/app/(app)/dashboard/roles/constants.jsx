import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// Single source of truth: value = backend enum, key = i18n key
export const ROLE_TYPES = [
  { value: 1, key: "systemAdmin" },
  { value: 2, key: "systemApplication" },
  { value: 3, key: "doctor" },
  { value: 4, key: "nurse" },
  { value: 5, key: "pharmacist" },
  { value: 6, key: "labStaff" },
  { value: 7, key: "radiologyStaff" },
  { value: 8, key: "alliedHealth" },
  { value: 9, key: "frontOffice" },
  { value: 10, key: "billing" },
  { value: 11, key: "medicalRecords" },
  { value: 12, key: "inventory" },
  { value: 13, key: "crm" },
  { value: 14, key: "backOffice" },
  { value: 15, key: "management" },
  { value: 16, key: "patient" },
  { value: 99, key: "other" },
];

export const getRoleTypeOptions = (t) =>
  ROLE_TYPES.map(({ value, key }) => ({
    label: t(`roles.roleTypes.${key}`),
    value: String(value), // match your radio convention ("1"/"2"); convert back on submit
  }));

export const getRoleTypeLabel = (value, t) => {
  const rt = ROLE_TYPES.find((r) => r.value === Number(value));
  return rt ? t(`roles.roleTypes.${rt.key}`) : t("common.none");
};

// `t` = useT("access")
export const getRolesTableColumns = (router, t) => [
  // {
  //   header: t("roles.columns.entity"),
  //   accessor: "entityName",
  //   sortable: true,
  //   columnSearchable: true,
  //   render: (row) => <p>{row.entityName}</p>,
  // },
  {
    header: t("roles.columns.roleType"),
    accessor: "roleTypeName",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p>{row.roleTypeName}</p>,
  },
  {
    header: t("roles.columns.roleName"),
    accessor: "name",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p>{row.name}</p>,
  },

  {
    header: t("roles.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("roles.status.active") : t("roles.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("roles.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/dashboard/roles/create?id=${row.id}`)}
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
                                console.log('Delete role:', row.id);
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
export const getRoleForm = (isEditMode, t) => [
  {
    name: "roleType",
    label: t("roles.form.roleType"),
    placeholder: t("roles.form.roleTypePlaceholder"),
    type: "select",
    required: true,
    gridCols: 1,
    options: getRoleTypeOptions(t),
  },
  {
    name: "name",
    label: t("roles.form.roleName"),
    type: "text",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "active",
          label: t("roles.form.active"),
          type: "radio",
          options: [
            { label: t("roles.status.active"), value: "1" },
            { label: t("roles.status.inactive"), value: "2" },
          ],
          gridCols: 1,
        },
        // {
        //   name: "delete",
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
