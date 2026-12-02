"use client";

import React, { useState, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { CiFilter } from "react-icons/ci";
import { FiEdit } from "react-icons/fi";
import { FiTrash } from "react-icons/fi";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import DataTable from "@/components/reuseableComponents/DataTable";
import { MdRemoveRedEye } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
import { confirmDelete } from "@/utils/alertServices";
import { useRouter } from "next/navigation";
import { useLocationMappingQuery } from "@/features/api/locationApi";
import { useT } from "@/lib/i18n/useT";

const LocationSpecialityMappingCreationPage = () => {
  const t = useT("org");
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const {
    data: locations,
    isLoading: locationMappingLoading,
    isError: locationMappingError,
  } = useLocationMappingQuery();
  console.log(locations);
  const tableData = locations?.data?.map((location, index) => ({
    srNo: index + 1,
    id: location.id,
    locationName: location.locationName,
    organizationId: location.organization,
    locationDescription: location.description,
    prvider: location.provider,
    isActive: location.isActive,
  }));

  const columns = [
    {
      header: t("locationSpecialityMapping.columns.locationName"),
      accessor: "locationName",
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">
          {row?.locationName || "-"}
        </div>
      ),
    },
    {
      header: t("locationSpecialityMapping.columns.provider"),
      accessor: "prvider",
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">
          {row?.prvider || "-"}
        </div>
      ),
    },
    {
      header: t("locationSpecialityMapping.columns.organization"),
      accessor: "organizationId",
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">
          {row?.organizationId || "-"}
        </div>
      ),
    },
    {
      header: t("locationSpecialityMapping.columns.description"),
      accessor: "locationDescription",
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">
          {row?.locationDescription || "-"}
        </div>
      ),
    },
    {
      header: t("locationSpecialityMapping.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
          onClick={() => toggleActive(row.id)}
        >
          {row.isActive
            ? t("locationSpecialityMapping.status.active")
            : t("locationSpecialityMapping.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("locationSpecialityMapping.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            title={t("locationSpecialityMapping.actions.edit")}
            aria-label={t("locationSpecialityMapping.actions.edit")}
            onClick={() =>
              router.push(
                `/dashboard/locationSpecialityMappingCreation/create?locationId=${row.id}`,
              )
            }
            className="cursor-pointer transition hover:scale-110"
          >
            <FiEdit className="w-5 h-5" />
          </button>
          {/* |

                    <button
                        onClick={() => {
                            confirmDelete(() => {
                                console.log("Delete role mapping:", row.clinicTypeId);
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

  const handleDelete = (id) => {
    if (confirm(t("locationSpecialityMapping.messages.confirmDelete"))) {
      // setTableData((prev) => prev.filter((row) => row.id !== id));
    }
  };
  const handleEdit = (row) => {
    console.log("Edit:", row);
    // router.push(`/users/edit/${row.id}`)
  };
  const toggleActive = (id) => {
    // setTableData((prev) =>
    //     prev.map((row) =>
    //         row.id === id ? { ...row, active: !row.active } : row
    //     )
    // );
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("locationSpecialityMapping.list.title")}
          </h1>
          <Button
            variant="danger"
            onClick={() =>
              router.push(`/dashboard/locationSpecialityMappingCreation/create`)
            }
          >
            <FiPlus className="w-5 h-5" /> {t("locationSpecialityMapping.list.add")}
          </Button>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("locationSpecialityMapping.list.tableName")}
          />
        </div>
      </div>
    </>
  );
};

export default LocationSpecialityMappingCreationPage;
