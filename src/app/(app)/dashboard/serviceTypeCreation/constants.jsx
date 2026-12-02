import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";

// `t` = useT("service")
export const getServiceTypeForm = (isEditMode, loadSpecialityOptions, serviceByIdData, t) => [
  {
    name: "specialityId",
    label: t("serviceTypeCreation.form.speciality"),
    type: "asyncSelect",
    loadOptions: loadSpecialityOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.specialityName || "-",
    defaultOptions: isEditMode && serviceByIdData ?  [{ id: serviceByIdData.specialityId, specialityName: serviceByIdData.specialityName }] : [],
    required: true,
    gridCols: 1,
  },
  // {
  //   name: "serviceCode",
  //   label: "Service Code",
  //   type: "text",
  //   required: true,
  //   gridCols: 1,
  // },
  {
    name: "serviceName",
    label: t("serviceTypeCreation.form.serviceName"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "estimatedDurationMin",
    label: t("serviceTypeCreation.form.estimatedDurationMin"),
    type: "number",
    required: true,
    gridCols: 1,
  },
  {
    name: "description",
    label: t("serviceTypeCreation.form.description"),
    type: "textarea",
    required: false,
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: t("serviceTypeCreation.form.descriptionValidation"),
  },
  {
    name: "isAppointmentRequired",
    label: t("serviceTypeCreation.form.isAppointmentRequired"),
    type: "radio",
    required: true,
    gridCols: 1,
    options: [
      { label: t("common.yes"), value: "yes" },
      { label: t("common.no"), value: "no" },
    ],
  },
  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("serviceTypeCreation.form.isActive"),
          type: "radio",
          required: true,
          gridCols: 1,
          options: [
            { label: t("common.yes"), value: "yes" },
            { label: t("common.no"), value: "no" },
          ],
        },
        // {
        //   name: "isDelete",
        //   label: "Is Delete",
        //   type: "radio",
        //   required: true,
        //   gridCols: 1,
        //   options: [
        //     { label: "Yes", value: "yes" },
        //     { label: "No", value: "no" },
        //   ],
        // },
      ]
    : []),
];

export const getServiceTypeTable = (router, t) => [
  {
    header: t("serviceTypeCreation.columns.serviceCode"),
    accessor: "serviceCode",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <p>
        <bdi>{row.serviceCode}</bdi>
      </p>
    ),
  },
  {
    header: t("serviceTypeCreation.columns.speciality"),
    accessor: "specialityName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.specialityName}</p>,
  },
  {
    header: t("serviceTypeCreation.columns.serviceName"),
    accessor: "serviceName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.serviceName}</p>,
  },
  {
    header: t("serviceTypeCreation.columns.estimatedDuration"),
    accessor: "estimatedDurationMin",
    sortable: true,
    columnSearchable: true,
    // render: (row) => <p>{row.estimatedDurationMin}</p>,
    render: (row) => (
      <p>
        {row?.estimatedDurationMin ? (
          <bdi>
            {t("serviceTypeCreation.columns.durationValue", {
              value: row.estimatedDurationMin,
            })}
          </bdi>
        ) : (
          "-"
        )}
      </p>
    ),
  },
  {
    header: t("serviceTypeCreation.columns.isAppointmentRequired"),
    accessor: "isAppointmentRequired",
    sortable: true,
    // render: (row) => <p>{row.isAppointmentRequired ? "Yes" : "No"}</p>,
  },
  // {
  //   header: "Description",
  //   accessor: "description",
  //   sortable: true,
  //   columnSearchable: true,
  //   render: (row) => <p className="max-w-sm">{row.description || "-"}</p>,
  // },
  {
    header: t("serviceTypeCreation.columns.active"),
    accessor: "isActive",
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
        {row.isActive ? t("serviceTypeCreation.status.active") : t("serviceTypeCreation.status.inactive")}
      </Button>
    ),
  },
  {
    header: t("serviceTypeCreation.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={() =>
            router.push(`/dashboard/serviceTypeCreation/create?id=${row.id}`)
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
                                deleteService({ id: row.id });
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
