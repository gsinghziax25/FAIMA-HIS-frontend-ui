"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Input } from "@/components/ui/input";
import { useSubServiceByServiceIdQuery } from "@/features/api/serviceMaster";

import { SubServiceCard, SubServiceEmptyState } from "./subServiceCard";
import { CardSkeleton } from "../../components/CardSkeleton";
import PageWrapper from "@/components/layout/PageWrapper";

import BackButton from "@/components/layout/BackButton";
import { useT } from "@/lib/i18n/useT";

const Page = () => {
  const t = useT("appointment");
  const searchParams = useSearchParams();
  const router = useRouter();

  const specialityId = searchParams.get("specialityId");
  const specialityName = searchParams.get("specialityName") || "";
  const serviceId = searchParams.get("serviceId");
  const serviceName = searchParams.get("serviceName") || "";

  const [search, setSearch] = useState("");

  const {
    data: subService,
    isLoading,
    error,
  } = useSubServiceByServiceIdQuery(serviceId, {
    skip: !serviceId,
  });

  const apiMessage =
    error?.data?.message || (typeof error?.data === "string" ? error.data : "");
  const hasNoMappedProviders =
    /sub\s*services?\s+not\s+found|no\s+providers?|providers?\s+not\s+found/i.test(
      apiMessage
    );

  const transformedSubServices = useMemo(() => {
    if (!Array.isArray(subService)) return [];

    return subService.map((item) => ({
      ...item,

      // Add fields that existed in old API
      serviceName: item.service?.serviceName ?? "",
      specialityId: item.service?.specialityId ?? "",
      specialityName: item.service?.specialityName ?? "",
      description: item.description ?? item.service?.description ?? "",
      estimatedDurationMin:
        item.estimatedDurationMin ?? item.service?.estimatedDurationMin ?? 0,
    }));
  }, [subService]);

  // Filter Data
  const matchedData = useMemo(() => {
    return transformedSubServices.filter(
      (item) => item.isActive && !item.isDelete
    );
  }, [transformedSubServices]);

  // Search Filter
  const filteredSubServices = useMemo(() => {
    const q = search.toLowerCase();

    return !q
      ? matchedData
      : matchedData.filter(
          (item) =>
            item.subServiceName?.toLowerCase().includes(q) ||
            item.subServiceCode?.toLowerCase().includes(q)
        );
  }, [matchedData, search]);

  return (
    <PageWrapper>
      <div className="flex justify-between mb-8 border-b">
        {/* Header */}
        <div className="pb-5 flex items-center gap-3">
          <BackButton />
          <div className="">
            <h2 className="text-3xl font-semibold text-neutral-700 capitalize">
              {serviceName}
            </h2>

            <p className="text-gray-500">{t("booking.subService.subtitle")}</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 min-w-90">
          <Input
            className={"w-full"}
            placeholder={t("booking.subService.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Loading */}
      <div className="max-h-200 overflow-y-auto mt-2">
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <p
            role="status"
            className="py-20 px-4 text-center text-sm text-gray-500"
          >
            {hasNoMappedProviders
              ? t("booking.error.noMappedProviders")
              : apiMessage || t("booking.error.fallback")}
          </p>
        ) : filteredSubServices.length === 0 ? (
          <SubServiceEmptyState query={search} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredSubServices.map((subService) => (
              <SubServiceCard
                key={subService.id}
                subService={subService}
                onClick={() =>
                  router.push(
                    `/dashboard/appointmentCreation/addNew/create?specialityId=${specialityId}&specialityName=${encodeURIComponent(
                      specialityName
                    )}&serviceId=${serviceId}&serviceName=${encodeURIComponent(
                      serviceName
                    )}&subServiceId=${
                      subService.id
                    }&subServiceName=${encodeURIComponent(
                      subService.subServiceName || ""
                    )}`
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default Page;
