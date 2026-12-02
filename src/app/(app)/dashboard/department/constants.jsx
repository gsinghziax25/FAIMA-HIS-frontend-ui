import { Button } from "@/components/ui/button";
import { Badge } from "lucide-react";
import { FiEdit } from "react-icons/fi";

// export const getDepartmentTable = (router) => [
//   {
//     header: "Code",
//     accessor: "code",
//     sortable: true,
//     columnSearchable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.code}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Name",
//     accessor: "name",
//     sortable: true,
//     columnSearchable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.name}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Severity Level",
//     accessor: "severityLevel",
//     sortable: true,
//     columnSearchable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.severityLevel}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Color Code",
//     accessor: "colorCode",
//     sortable: true,
//     columnSearchable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.colorCode}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Requires Alert",
//     accessor: "requiresAlertSearch",
//     sortable: true,
//     columnSearchable: true,
//     render: (row) => (
//       <div className="flex items-center gap-2">
//         <div>
//           <p>{row.requiresAlert ? "Yes" : "No"}</p>
//         </div>
//       </div>
//     ),
//   },
//   {
//     header: "Active",
//     accessor: "isActive",

//     render: (row) => (
//       <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
//         {row.isActive ? "Active" : "Inactive"}
//       </Button>
//     ),
//   },
//   {
//     header: "Action",
//     accessor: "action",
//     render: (row) => (
//       <div className="flex gap-2">
//         <button
//           onClick={() =>
//             router.push(
//               `/dashboard/allergenServerity/create?allergenServerityId=${row.id}`
//             )
//           }
//           className="cursor-pointer transition hover:scale-110"
//         >
//           <FiEdit className="w-5 h-5" />
//         </button>
//       </div>
//     ),
//   },
// ];

// `t` = useT("org")
export const getDepartmentTableColumns = (router, t) => [
  {
    header: t("department.columns.code"),
    accessor: "code",
    render: (row) => <bdi>{row.code}</bdi>,
  },
  {
    header: t("department.columns.name"),
    accessor: "name",
  },
  {
    accessor: "location",
    header: t("department.columns.location"),
  },
  {
    accessor: "contactNumber",
    header: t("department.columns.contactNumber"),
    render: (row) => <bdi>{row.contactNumber}</bdi>,
  },
  {
    accessor: "email",
    header: t("department.columns.email"),
    render: (row) => <bdi>{row.email}</bdi>,
  },
  // {
  //   accessor: "status",
  //   header: "Status",
  //   render: ({ row }) => (
  //     <Badge
  //       variant={row.original.status === "Active" ? "success" : "secondary"}
  //     >
  //       {row.original.status}
  //     </Badge>
  //   ),
  // },
  {
    id: "actions",
    header: t("department.columns.actions"),
    render: (row) => (
      <Button
        size="sm"
        variant="outline"
        title={t("common.edit")}
        aria-label={t("common.edit")}
        onClick={() => router.push(`/dashboard/department/create?id=${row.id}`)}
      >
        <FiEdit className="w-4 h-4" />
      </Button>
    ),
  },
];

// export const getDepartmentForm = () => [
//   {
//     name: "code",
//     label: "User",
//     type: "select",
//     required: true,
//     gridCols: 1,
//     // options: userOptions,
//   },
//   {
//     name: "name",
//     label: "Provider",
//     type: "select",
//     required: true,
//     gridCols: 1,
//     // options: providerOptions,
//   },

//   {
//     name: "severityLevel",
//     label: "Department",
//     type: "text",
//     required: true,
//     gridCols: 1,
//   },
// ];
