"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { useRouter } from "next/navigation";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getProviderCreationTable } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { useT } from "@/lib/i18n/useT";

const DoctorListPage = () => {
  const t = useT("provider");
  const router = useRouter();
  const columns = useMemo(() => getProviderCreationTable(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: docList, isLoading } = useDoctorsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      docList?.data?.map((doctor) => ({
        ...doctor,
        id: doctor.id,
        providerName: doctor.providerName,
        providerCode: doctor.providerCode,
        description: doctor.description,
        contactNumber: doctor.contactNumber || t("doctorCreation.list.notAvailable"),
        email: doctor.email || t("doctorCreation.list.notAvailable"),
        specialization: doctor.specializationName || t("doctorCreation.list.notAvailable"),
        qualification: doctor.qualification || t("doctorCreation.list.notAvailable"),
        isActive: doctor.isActive,
        createdOn: UtcToLocal(doctor.createdOn),
      })) ?? [],
    [docList, t]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("doctorCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/doctorCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("doctorCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("doctorCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow="true"
              pageName={t("doctorCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(docList)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default DoctorListPage;
