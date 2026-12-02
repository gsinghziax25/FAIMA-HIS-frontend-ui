import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("provider")
const getSlotDurationOptions = (t) =>
  ["15", "30", "45", "60"].map((minutes) => ({
    label: t("userProviderMapping.form.slotMinutes", { value: minutes }),
    value: minutes,
  }));

export const getUserMappingForm = ({
  userOptions,
  providerOptions,
  departmentOptions,
  providerTypeOptions,
  handleProviderTypeChange,
  selectedProviderType,
  loadUserOptions,
  loadProviderOptions,
  loadDepartmentOptions,
  t,
  handleProviderChange,
  setUserOption,
  handleDepartmentChange,
}) => [
  // {
  //   name: "code",
  //   label: "User",
  //   type: "asyncSelect",
  //   loadOptions: loadUserOptions,
  //   placeholder: "Select User",
  //   getOptionValue: (p) => p.id,
  //   getOptionLabel: (p) => p.userName,
  //   defaultOptions: isEditMode && initailData ? [{ id: initailData?.data?.userId, userName: initailData?.data?.userName }] : [],
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "code",
    label: t("userProviderMapping.form.user"),
    type: "asyncSelect",
    required: true,
    gridCols: 1,
    defaultOptions: userOptions,
    loadOptions: loadUserOptions,
    onChange: (_, option) => setUserOption(option),
  },
  {
    name: "providerType",
    label: t("userProviderMapping.form.providerType"),
    type: "select",
    required: true,
    gridCols: 1,
    options: providerTypeOptions,
    onChange: handleProviderTypeChange,
  },
  // {
  //   name: "provider",
  //   label: t("userProviderMapping.form.provider"),
  //   type: "select",
  //   required: true,
  //   gridCols: 1,
  //   options: providerOptions,
  //   placeholder: selectedProviderType
  //     ? t("userProviderMapping.form.providerPlaceholder")
  //     : t("userProviderMapping.form.providerTypeFirst"),
  // },

  {
    name: "provider",
    label: t("userProviderMapping.form.provider"),
    type: "asyncSelect",
    required: true,
    gridCols: 1,
    defaultOptions: providerOptions,
    optionsKey: selectedProviderType,
    loadOptions: loadProviderOptions,
    onChange: handleProviderChange,
    disabled: !selectedProviderType, // locked until Provider Type is chosen
    placeholder: selectedProviderType
      ? t("userProviderMapping.form.providerPlaceholder")
      : t("userProviderMapping.form.providerTypeFirst"),
  },

  {
    name: "department",
    label: t("userProviderMapping.form.department"),
    type: "asyncSelect",
    required: true,
    gridCols: 1,
    defaultOptions: departmentOptions,
    loadOptions: loadDepartmentOptions,
    onChange: handleDepartmentChange,
  },
  {
    name: "availablefrom",
    label: t("userProviderMapping.form.availableFrom"),
    type: "time",
    required: true,
    gridCols: 1,
  },
  {
    name: "availableto",
    label: t("userProviderMapping.form.availableTo"),
    type: "time",
    required: true,
    gridCols: 1,
  },
  {
    name: "slotDuration",
    label: t("userProviderMapping.form.slotDuration"),
    type: "select",
    required: true,
    gridCols: 1,
    options: getSlotDurationOptions(t),
  },
  {
    name: "consultationFee",
    label: t("userProviderMapping.form.consultationFee"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "maxpatient",
    label: t("userProviderMapping.form.maxPatientsPerDay"),
    type: "number",
    required: true,
    gridCols: 1,
  },

  {
    name: "Is Available for Tele communication",
    label: t("userProviderMapping.form.teleconsultation"),
    type: "radio",
    options: [
      { label: t("common.yes"), value: "1" },
      { label: t("common.no"), value: "0" },
    ],
    gridCols: 1,
  },
];

export const getUserRoleMappingTable = (router, t) => [
  {
    header: t("userProviderMapping.columns.userName"),
    accessor: "userName",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p>{row.userName}</p>,
  },
  {
    header: t("userProviderMapping.columns.providerName"),
    // header: "Provider Name",
    accessor: "providerName",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p>{row.providerName}</p>,
  },
  {
    header: t("userProviderMapping.columns.specialization"),
    accessor: "specialization",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p>{row.specialization}</p>,
  },
  {
    header: t("userProviderMapping.columns.designation"),
    accessor: "designation",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p>{row.designation}</p>,
  },
  // {
  //   header: "Department",
  //   accessor: "department",
  //   sortable: true,
  //   columnSearchable: true,
  //   render: (row) => <p>{row.department}</p>,
  // },
  {
    header: t("userProviderMapping.columns.consultationFee"),
    accessor: "consultationFee",
    sortable: true,
    columnSearchable: false,
    render: (row) => (
      <p>
        {row.consultationFee !== "-" ? (
          <bdi>{`${row.consultationFee}`}</bdi>
        ) : (
          "-"
        )}
      </p>
    ),
  },
  {
    header: t("userProviderMapping.columns.teleconsultation"),
    accessor: "teleconsultation",
    sortable: true,
    columnSearchable: false,
    render: (row) => <p className="py-1.5">{row.teleconsultation}</p>,
  },
  {
    header: t("userProviderMapping.columns.availableTime"),
    accessor: "availableTime",
    sortable: false,
    render: (row) => (
      <p>
        <bdi>{row.availableTime}</bdi>
      </p>
    ),
  },
  // {
  //   header: "Status",
  //   accessor: "status",
  //   render: (row) => (
  //     <Button
  //       size="sm"
  //       variant={row.isActive ? "primary" : "dangerOutline"}
  //     >
  //       {row.status}
  //     </Button>
  //   ),
  // },
  {
    header: t("userProviderMapping.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(
              `/dashboard/userProviderMapping/create?providerProfileId=${row.id}`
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
