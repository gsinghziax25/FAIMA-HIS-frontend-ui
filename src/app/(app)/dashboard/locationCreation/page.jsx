"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useLocationsQuery } from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import { GiExitDoor } from "react-icons/gi";
import { useMemo } from "react";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getLocationTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const LocationCreationPage = () => {
  const t = useT("org");
  const router = useRouter();
  const columns = useMemo(() => getLocationTableColumns(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: locations, isLoading: locationLoading } = useLocationsQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: clinicTypes, isLoading: clinicTypesLoading } =
    useClinicTypesQuery();

  const clinicNameById = useMemo(
    () =>
      (clinicTypes?.data ?? []).reduce((acc, clinic) => {
        acc[String(clinic.id)] = clinic?.clinicTypeName;
        return acc;
      }, {}),
    [clinicTypes]
  );

  const tableData = useMemo(
    () =>
      locations?.data?.map((location, index) => ({
        srNo: index + 1,
        id: location.id,
        locationName: location.locationName,
        clinicName:
          clinicNameById[String(location.clinicTypeId)] ||
          location.clinicTypeId ||
          "",
        organizationId: location.organization,
        locationDescription: location.description,
        isActive: location.isActive,
      })) ?? [],
    [locations, clinicNameById]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("locationCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/locationCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("locationCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("locationCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {locationLoading || clinicTypesLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              pageName={t("locationCreation.list.tableName")}
              height="auto"
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(locations)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default LocationCreationPage;
