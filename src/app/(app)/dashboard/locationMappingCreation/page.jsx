"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useLocationMappingQuery } from "@/features/api/locationApi";
import { useLocationsQuery } from "@/features/api/locationApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { GiExitDoor } from "react-icons/gi";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getLocationMappingTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const LocationMappingCreationPage = () => {
  const t = useT("org");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(
    () => getLocationMappingTableColumns(router, t),
    [router, t]
  );

  const { data: locations, isLoading: locationMappingLoading } =
    useLocationMappingQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });
  const { data: doctors } = useDoctorsQuery();
  const { data: locationMapData } = useLocationsQuery();

  const doctorMap = useMemo(
    () =>
      doctors?.data?.reduce((acc, c) => {
        acc[c.id] = c.providerName;
        return acc;
      }, {}) ?? {},
    [doctors]
  );

  const locationMap = useMemo(
    () =>
      locationMapData?.data?.reduce((acc, c) => {
        acc[c.id] = c.locationName;
        return acc;
      }, {}) ?? {},
    [locationMapData]
  );

  const { data: specialityMasterData } = useSpecialityMasterQuery();
  const specialityName = useMemo(
    () =>
      (specialityMasterData?.data ?? []).reduce((acc, clinic) => {
        acc[String(clinic.id)] = clinic?.specialityName;
        return acc;
      }, {}),
    [specialityMasterData]
  );

  const tableData = useMemo(
    () =>
      locations?.data?.map((location, index) => ({
        srNo: index + 1,
        id: location.id,
        locationId: location.locationId,
        providerId: location.providerId,
        providerTypeId: location.providerTypeId,
        isActive: location.isActive,
        createdOn: location.createdOn,
        locationName: locationMap[location.locationId] || "-",
        providerName: doctorMap[location.providerId] || "-",
        specialityName:
          specialityName[String(location.specialityId)] ||
          location.specialityId ||
          "",
      })) ?? [],
    [locations, locationMap, doctorMap, specialityName]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("locationMappingCreation.list.title")}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/locationMappingCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("locationMappingCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("locationMappingCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {locationMappingLoading ? (
            <TableSkeleton rawPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              pageName={t("locationMappingCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(locations)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default LocationMappingCreationPage;
