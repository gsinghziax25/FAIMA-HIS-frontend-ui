"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { CiFilter } from "react-icons/ci";
import { useRouter } from "next/navigation";
import { RiDeleteBin6Line } from "react-icons/ri";
import { FiEdit } from "react-icons/fi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { Input } from "@/components/ui/input";
import DataTable from "@/components/reuseableComponents/DataTable";
import { confirmDelete } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const OPVisitCreationPage = () => {
  const t = useT("opd");
  const router = useRouter();
  // const { data: diagnosisData } = useSubServiceMasterQuery();
  // const tableData = diagnosisData?.data?.map((voucher) => ({
  //     // id: voucher.id,
  //     // diagnosisName: voucher.subServiceName,
  //     // diagnosisCode: voucher.subServiceCode,
  //     // diagnosisType: voucher.serviceType,
  //     // diagnosisCategory: voucher.serviceCategory,
  //     // diagnosisSubCategory: voucher.serviceSubCategory,
  //     // diagnosisDescription: voucher.description,
  //     // serviceStatus: voucher.serviceStatus,
  //     // serviceDuration: voucher.estimatedDurationMin,
  //     // isActive: voucher.isActive,
  // }));
  const tableData = [
    {
      id: 1,
      patientId: 101,
      patientName: "Rahul Sharma",
      appointmentId: 5001,
      appointmentName: "General Consultation",
      visitNumber: "OPD-0001",
      visitDate: "2025-01-15T10:30:00",
      providerId: 21,
      departmentId: 3,
      visitStatus: "New Visit",
      reasonForVisit: "Fever and cough",
      notes: "Patient has mild fever for 2 days",
      isActive: true,
    },
    {
      id: 2,
      patientId: 102,
      patientName: "Anita Verma",
      appointmentId: 5002,
      appointmentName: "Neurology Consultation",
      visitNumber: "OPD-0002",
      visitDate: "2025-01-15T11:00:00",
      providerId: 22,
      departmentId: 2,
      visitStatus: "Registered",
      reasonForVisit: "Headache",
      notes: "Recurring headaches for one week",
      isActive: true,
    },
    {
      id: 3,
      patientId: 103,
      patientName: "Suresh Kumar",
      appointmentId: 5003,
      appointmentName: "Cardiology Consultation",
      visitNumber: "OPD-0003",
      visitDate: "2025-01-15T11:30:00",
      providerId: 21,
      departmentId: 4,
      visitStatus: "New Visit",
      reasonForVisit: "Chest pain",
      notes: "ECG advised",
      isActive: true,
    },
    {
      id: 4,
      patientId: 104,
      patientName: "Priya Singh",
      appointmentId: 5004,
      appointmentName: "Routine Health Checkup",
      visitNumber: "OPD-0004",
      visitDate: "2025-01-15T12:00:00",
      providerId: 23,
      departmentId: 1,
      visitStatus: "Completed",
      reasonForVisit: "Routine checkup",
      notes: "No complaints",
      isActive: true,
    },
  ];
  const columns = [
    {
      header: t("opVisit.columns.patient"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("opVisit.columns.appointment"),
      accessor: "appointmentName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("opVisit.columns.visitNumber"),
      accessor: "visitNumber",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("opVisit.columns.visitDate"),
      accessor: "visitDate",
      sortable: true,
      columnSearchable: true,
    },

    {
      header: t("opVisit.columns.visitStatus"),
      accessor: "visitStatus",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("opVisit.columns.notes"),
      accessor: "notes",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("opVisit.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
        >
          {row.isActive ? t("opVisit.status.active") : t("opVisit.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("opVisit.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            // onClick={() =>
            //     router.push(
            //         `/dashboard/diagnosisCreation/create?diagnosisId=${row.id}`
            //     )
            // }
            className="cursor-pointer transition hover:scale-110"
            title={t("common.edit")}
            aria-label={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
          {/* |

                    <button
                        // onClick={() => {
                        //     confirmDelete(() => {
                        //         console.log("Delete role mapping:", row.clinicTypeId);
                        //     });
                        // }}
                        className="cursor-pointer text-red-600 transition hover:scale-110"
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("opVisit.list.title")}
          </h1>
          <Button
            variant="danger"
            onClick={() => router.push("/dashboard/opVisitCreation/create")}
          >
            <FiPlus className="w-5 h-5" /> {t("opVisit.list.create")}
          </Button>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow={true}
            pageName={t("opVisit.list.tableName")}
          />
        </div>
      </div>
    </>
  );
};

export default OPVisitCreationPage;
