import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { keySlug } from "@/lib/i18n/slug";

// `t` = useT("access")
export const getUserCreationTableColumns = (router, t) => [
  // {
  //   header: "Sr No",
  //   accessor: "srNo",
  //   sortable: true
  // },
  {
    header: t("users.columns.userName"),
    accessor: "userName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.userName}</bdi>,
  },
  {
    header: t("users.columns.fullName"),
    accessor: "firstName",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("users.columns.email"),
    accessor: "email",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.email}</bdi>,
  },
  {
    header: t("users.columns.phoneNumber"),
    accessor: "phoneNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.phoneNumber}</bdi>,
  },
  {
    header: t("users.columns.lastLogin"),
    accessor: "lastLogin",
    sortable: true,
    allowFilter: false
  },
  {
    header: t("users.columns.createdOn"),
    accessor: "createdOn",
    sortable: true,
  },
  // ✅ Active column
  {
    header: t("users.columns.active"),
    accessor: "isActive",

    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("users.status.active") : t("users.status.inactive")}
      </Button>
    ),
  },

  {
    header: t("users.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/dashboard/users/create?id=${row.id}`)}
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

const SALUTATION_OPTIONS = [
  { label: "Mr.", value: "Mr" },
  { label: "Mrs.", value: "Mrs" },
  { label: "Miss", value: "Miss" },
];

export const userCreationForm = (isEditMode, t) => [
  {
    name: "title",
    label: t("users.form.salutation"),
    type: "select",
    placeholder: t("users.form.salutationPlaceholder"),
    required: true,
    gridCols: 1,
    options: SALUTATION_OPTIONS.map((o) => ({
      ...o,
      label: t(`users.salutation.${keySlug(o.value)}`, { defaultValue: o.label }),
    })),
  },
  {
    name: "first_name",
    label: t("users.form.firstName"),
    type: "text",
    placeholder: t("users.form.firstNamePlaceholder"),
    gridCols: 1,
    required: true,
  },
  {
    name: "last_name",
    label: t("users.form.lastName"),
    type: "text",
    placeholder: t("users.form.lastNamePlaceholder"),
    gridCols: 1,
  },
  {
    name: "email",
    label: t("users.form.email"),
    type: "email",
    placeholder: t("users.form.emailPlaceholder"),
    gridCols: 1,
    required: true,
  },
  {
    name: "phonenumber",
    label: t("users.form.phoneNumber"),
    type: "number",
    placeholder: t("users.form.phoneNumberPlaceholder"),
    gridCols: 1,
    minLength: 9,
    maxLength: 10,
    required: true,
  },
  {
    name: "username",
    label: t("users.form.username"),
    type: "text",
    placeholder: t("users.form.usernamePlaceholder"),
    gridCols: 1,
    required: true,
    autoComplete: "off",
  },

  {
    name: "password",
    label: t("users.form.password"),
    type: "password",
    placeholder: isEditMode ? "*********" : t("users.form.passwordPlaceholder"),
    gridCols: 1,
    required: !isEditMode,
    autoComplete: "off",
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("users.form.active"),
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
