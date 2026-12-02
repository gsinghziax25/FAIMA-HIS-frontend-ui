"use client";

import ConsentStatusBadge from "@/components/patient/registration/ConsentStatusBadge";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import ProfileImage from "@/components/reuseableComponents/ProfileImage";
import { FiEdit, FiEye } from "react-icons/fi";

// `t` = useT("patient"), so headers re-render when the language changes.
export const getpatientTableColumns = (router, t) => [
  {
    header: t("list.columns.patientName"),
    accessor: "patientFullName",
    sortable: true,
    columnSearchable: true,
    //   <div className="flex items-center gap-2">
    //     <div className="flex items-center gap-2">
    //       <div className="w-12 h-12 rounded-full overflow-hidden">
    //         <img
    //           src={
    //             row?.patientImageUrl
    //               ? row.patientImageUrl
    //               : "/images/default-thumbnail.png"
    //           }
    //           alt="profile"
    //           className="w-full h-full object-cover"
    //         />
    //       </div>
    //       <div className="flex flex-col">
    //         <p
    //         className="text-[16px] capitalize font-medium text-gray-900 hover:underline cursor-pointer hover:text-blue-600"
    //         onClick={() =>
    //           router.push(`/dashboard/patientCreation/${row.id}`)
    //         }
    //       >
    //         {row.patientFullName || "-"}
    //       </p>
    //       <span className="text-[12px] text-gray-500">{row?.mrnNumber || "-"}</span>
    //       </div>
    //     </div>
    //   </div>
    // ),
    render: (row) => (
      <div className="flex items-center gap-2">
        <ProfileImage
          className="h-12 w-12 rounded-full"
          sizes="48px"
          src={row?.patientImageUrl}
          alt={t("list.profileAlt")}
        />

        {/* <div className="flex flex-col">
          <p
            className="text-[16px] capitalize font-medium text-gray-900 hover:underline cursor-pointer hover:text-blue-600"
            onClick={() => router.push(`/dashboard/patientCreation/${row.id}`)}
          >
            {row.patientFullName || "-"}
          </p>


          <span className="text-[12px] text-gray-500">
            {row?.mrnNumber || "-"}
          </span>
        </div> */}
        <div className="flex flex-col">
          {/* Patient Name + Full Chart */}
          <div className="flex items-center gap-1">
            <p
              className="text-[16px] capitalize font-medium text-primary hover:underline cursor-pointer hover:text-blue-600"
              onClick={() =>
                router.push(`/dashboard/patientCreation/${row.id}`)
              }
            >
              {row.patientFullName || "-"}
            </p>

            <span
              className="flex items-center gap-1 text-[12px] text-blue-600 cursor-pointer hover:underline"
              onClick={() =>
                router.push(`/dashboard/patientCreation/${row.id}`)
              }
            >
              <ExternalLink size={12} strokeWidth={2} />
            </span>
          </div>

          {/* MRN */}
          <span className="text-[12px] text-gray-500">
            {row?.mrnNumber || "-"}
          </span>

          {/* Arabic name */}
          {row?.patientNameArabic && (
            <span dir="rtl" className="text-[12px] text-gray-500 text-start">
              {row.patientNameArabic}
            </span>
          )}
        </div>
      </div>
    ),
  },
  {
    header: t("list.columns.age"),
    accessor: "age",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.age || "-"}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("list.columns.gender"),
    accessor: "genderText",
    sortable: true,
    columnSearchable: true,
    exactSearch: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.genderText}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("list.columns.contactNumber"),
    accessor: "contactNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.contactNumber || "-"}</p>
        </div>
      </div>
    ),
  },
  {
    header: t("list.columns.email"),
    accessor: "emailId",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <div>
          <p>{row.emailId || "-"}</p>
        </div>
      </div>
    ),
  },
  // {
  //   header: "Marital Status",
  //   accessor: "maritalStatusText",
  //   sortable: true,
  //   columnSearchable: true,
  //   render: (row) => (
  //     <div className="flex items-center gap-2">
  //       <div>
  //         <p>{row.maritalStatusText}</p>
  //       </div>
  //     </div>
  //   ),
  // },
  {
    header: t("list.columns.registrationDate"),
    accessor: "registerationDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex">
        <p>{row?.registerationDate}</p>
      </div>
    ),
  },
  {
    header: t("registration.list.columns.id"),
    accessor: "nationalIdOrPassport",
    sortable: true,
    columnSearchable: true,
    exactSearch: true,
    render: (row) => (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-gray-500">
          {row.idType ? t(`registration.idTypes.${row.idType}`) : "-"}
        </span>
        <bdi className="text-sm">{row.nationalIdOrPassport || "-"}</bdi>
        {row.idExpired && (
          <span className="w-fit rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
            {t("registration.list.columns.idExpired")}
          </span>
        )}
      </div>
    ),
  },
  {
    header: t("registration.list.columns.consent"),
    accessor: "consentStatus",
    sortable: true,
    render: (row) => <ConsentStatusBadge status={row.consentStatus} />,
  },
  {
    header: t("list.columns.active"),
    accessor: "isActive",
    sortable: true,
    columnSearchable: true,
    exactSearch: true,
    render: (row) => (
      <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
        ● {row.activeText}
      </Button>
    ),
  },
  {
    header: t("list.columns.action"),
    accessor: "action",
    render: (row) => (
      <div className="flex justify-center gap-4">
        {/* View */}
        <button
          onClick={() => router.push(`/dashboard/patientCreation/${row.id}`)}
          className="cursor-pointer transition hover:scale-110 text-gray-600-600"
          title={t("list.view")}
          aria-label={t("list.view")}
        >
          <FiEye className="w-6 h-6" />
        </button>
        {/* <div className="flex gap-2"></div>//if you want both icon */}
        <button
          onClick={() =>
            router.push(`/dashboard/patientCreation/create?id=${row.id}`)
          }
          className="cursor-pointer transition hover:scale-110"
          title={t("list.edit")}
          aria-label={t("list.edit")}
        >
          <FiEdit className="w-5 h-5" />
        </button>
      </div>
    ),
  },
];
