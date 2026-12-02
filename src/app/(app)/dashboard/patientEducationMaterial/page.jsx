"use client";

import React, { useMemo } from "react";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import {
  useGetEducationMaterialListQuery,
  useDeleteEducationMaterialMutation,
} from "@/features/api/patientEducationApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { getEducationMaterialTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const PatientEducationMaterialListingPage = () => {
  const t = useT("opd");
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: materials } = useGetEducationMaterialListQuery(
    searchPagination,
    { refetchOnMountOrArgChange: true }
  );
  const [deleteMaterial] = useDeleteEducationMaterialMutation();

  const handleDelete = async (row) => {
    const result = await Swal.fire({
      icon: "warning",
      title: t("patientEducationMaterial.delete.title"),
      text: t("patientEducationMaterial.delete.text", { title: row.title }),
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: t("common.yes"),
      cancelButtonText: t("common.cancel"),
    });
    if (!result.isConfirmed) return;
    try {
      await deleteMaterial(row.id).unwrap();
      handleApiSuccess(t("patientEducationMaterial.messages.deleted"));
    } catch (error) {
      handleApiError(error);
    }
  };

  const columns = useMemo(
    () => getEducationMaterialTable(router, t, handleDelete),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router, t]
  );

  const tableData = useMemo(
    () =>
      materials?.data?.map((m) => ({
        id: m.id,
        title: m.title,
        titleArabic: m.titleArabic,
        category: m.category,
        language: m.language,
        contentType: m.contentType,
        icd10Code: m.icd10Code,
        isActive: m.isActive,
        createdAt: m.createdOn,
      })) ?? [],
    [materials]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("patientEducationMaterial.list.title")}
        </h1>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push("/dashboard/patientEducationMaterial/create")
            }
          >
            <FiPlus className="w-5 h-5" />{" "}
            {t("patientEducationMaterial.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("patientEducationMaterial.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
        <DataTable
          columns={columns}
          data={tableData}
          cardShow={true}
          pageName={t("patientEducationMaterial.list.tableName")}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(materials)}
        />
      </div>
    </div>
  );
};

export default PatientEducationMaterialListingPage;
