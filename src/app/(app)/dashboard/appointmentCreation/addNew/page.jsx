"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TiPlusOutline } from "react-icons/ti";
import ActionCard from "@/components/reuseableComponents/ActionCard";
import { FaUser } from "react-icons/fa";
import DoctorAvailabilityCard from "@/components/reuseableComponents/DoctorAvailabilityCard";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import {
  useDoctorsQuery,
  useDoctorAvailabilityGetAllQuery,
} from "@/features/api/doctorApi";
import useDebounce from "@/hooks/useDebounce";
import DataTablePagination from "@/components/reuseableComponents/DataTablePagination";
import { useEffect } from "react";
import BackButton from "@/components/layout/BackButton";
import { CardSkeleton } from "../components/CardSkeleton";
import DoctorAvailabilityCards from "./components/DoctorAvailabilityCard";
import { useT } from "@/lib/i18n/useT";

const SpecialityListPage = () => {
  const t = useT("appointment");
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("specialities");
  const [pagination, setPagination] = useState({
    pageNumber: 1,
    pageSize: 12,
  });

  const debouncedSearch = useDebounce(search, 500);

  // Fetch data from APIs
  const { data: specialitiesData, isLoading } = useSpecialityMasterQuery({
    pageNumber: pagination.pageNumber,
    pageSize: pagination.pageSize,
    searchTerm: debouncedSearch,
  });
  const {
    data: providerAvailability,
    isLoading: isProviderAvailabilityLoading,
  } = useDoctorAvailabilityGetAllQuery();

  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      pageNumber: 1,
    }));
  }, [debouncedSearch]);

  /* ------------------ DYNAMIC SPECIALITIES FROM API ------------------ */
  const specialityList = useMemo(() => {
    if (!specialitiesData) {
      return {
        data: [],
        pageNumber: 1,
        pageSize: 0,
        totalRecords: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      };
    }

    return {
      ...specialitiesData,
      data: specialitiesData.data
        .filter((item) => item.isActive)
        .map((item) => ({
          id: item.id,
          title: item.specialityName,
          code: item.specialityCode,
          description: item.description,
        })),
    };
  }, [specialitiesData]);

  const normalizedSearch = search.toLowerCase();

  const filterProviderAvailability = useMemo(() => {
    if (!providerAvailability) return [];

    return providerAvailability.filter((provider) => {
      return (
        provider.name?.toLowerCase().includes(normalizedSearch) ||
        provider.code?.toLowerCase().includes(normalizedSearch) ||
        provider.specializationName?.toLowerCase().includes(normalizedSearch) ||
        provider.designation?.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [providerAvailability, normalizedSearch]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <div className="flex gap-3 items-center">
          <BackButton />
          <div className="">
            <h1 className="text-xl md:text-3xl text-neutral-700 font-semibold">
              {t("booking.start.title")}
            </h1>
            <p className="text-sm text-gray-500">
              {t("booking.start.subtitle")}
            </p>
          </div>
        </div>
        <div className="min-w-110 flex gap-2">
          <Input
            placeholder={
              activeTab === "specialities"
                ? t("booking.start.searchSpeciality")
                : t("booking.start.searchDoctor")
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Tabs
        defaultValue="specialities"
        className="w-full mt-6"
        onValueChange={(value) => setActiveTab(value)}
      >
        <TabsList>
          <TabsTrigger value="specialities" className="text-lg">
            {t("booking.start.tabs.specialities")}
          </TabsTrigger>

          <TabsTrigger value="doctors1" className="text-lg">
            {t("booking.start.tabs.doctors")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="specialities" className="mt-6 space-y-5">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {specialityList?.data?.map((item) => (
                <ActionCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  icon={TiPlusOutline}
                  description={item.description}
                  code={item.code}
                  href={`/dashboard/appointmentCreation/addNew/selectService?speciality=${item.id}&description=${item.title}`}
                />
              ))}
            </div>
          )}
          <DataTablePagination
            pageNumber={specialityList.pageNumber}
            pageSize={specialityList.pageSize}
            totalRecords={specialityList.totalRecords}
            totalPages={specialityList.totalPages}
            hasPreviousPage={specialityList.hasPreviousPage}
            hasNextPage={specialityList.hasNextPage}
            onPageChange={(page) =>
              setPagination((prev) => ({
                ...prev,
                pageNumber: page,
              }))
            }
            onPageSizeChange={(size) =>
              setPagination({
                pageNumber: 1,
                pageSize: size,
              })
            }
          />
        </TabsContent>

        <TabsContent value="doctors1">
          <DoctorAvailabilityCards
            data={filterProviderAvailability}
            loading={isProviderAvailabilityLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SpecialityListPage;
