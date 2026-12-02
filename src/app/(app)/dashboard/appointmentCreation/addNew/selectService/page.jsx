"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GoArrowLeft } from "react-icons/go";
import { Input } from "@/components/ui/input";
import ServiceCard from "@/components/reuseableComponents/ServiceCard";
import { useServiceMasterBySpecialityIdQuery } from "@/features/api/serviceMaster";
import Swal from "sweetalert2";
import { CardSkeleton } from "../../components/CardSkeleton";
import { SubServiceEmptyState } from "../../addNew/selectSubService/subServiceCard";
import PageWrapper from "@/components/layout/PageWrapper";
import BackButton from "@/components/layout/BackButton";
import { useT } from "@/lib/i18n/useT";

const SelectServicePage = () => {
  const t = useT("appointment");
  const router = useRouter();
  const searchParams = useSearchParams();
  const specialityId = searchParams.get("speciality");
  const description = searchParams.get("description");
  const [search, setSearch] = useState("");

  const {
    data: serviceBySpeciality,
    isLoading,
    error,
  } = useServiceMasterBySpecialityIdQuery(specialityId, {
    skip: !specialityId,
  });

  useEffect(() => {
    if (error) {
      Swal.fire({
        icon: "error",
        title: t("booking.error.title"),
        text:
          error?.data?.message || error?.data || t("booking.error.fallback"),
        confirmButtonText: t("booking.error.goBack"),
        confirmButtonColor: "#d33",
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then((result) => {
        if (result.isConfirmed) {
          router.back();
        }
      });
    }
  }, [error, router, t]);

  const services = serviceBySpeciality;

  // const services = useMemo(() => {
  //   if (!servicesData?.data) return [];
  //   return servicesData.data.filter(
  //     (s) => s.specialityId === specialityId && s.isActive && !s.isDelete,
  //   );
  // }, [servicesData, specialityId]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return !q
      ? services
      : services.filter(
          (s) =>
            s.serviceName?.toLowerCase().includes(q) ||
            s.serviceCode?.toLowerCase().includes(q)
        );
  }, [services, search]);

  return (
    <PageWrapper>
      <div className="flex justify-between border-b">
        <div className="flex gap-3 items-center pb-4">
          <BackButton />
          <div className="">
            <h1 className="text-3xl font-semibold capitalize text-neutral-700">
              {t("booking.service.title", { name: description })}
            </h1>
            <p className="text-sm text-gray-500">
              {t("booking.service.subtitle")}
            </p>
          </div>
        </div>

        <div className="min-w-90">
          <Input
            placeholder={t("booking.service.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={undefined}
            type={undefined}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filtered?.length === 0 ? (
        <SubServiceEmptyState query={search} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
          {filtered?.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.serviceName}
              code={service.serviceCode}
              price={
                service.estimatedDurationMin
                  ? t("booking.service.minutes", {
                      value: service.estimatedDurationMin,
                    })
                  : "—"
              }
              description={service.description || t("booking.service.defaultDescription")}
              // onClickUrl={`/dashboard/appointmentCreation/addNew/create?specialityId=${specialityId}&specialityName=${encodeURIComponent(description || "")}&serviceId=${service.id}&serviceName=${encodeURIComponent(service.serviceName || "")}`}
              onClickUrl={`/dashboard/appointmentCreation/addNew/selectSubService?specialityId=${specialityId}&specialityName=${encodeURIComponent(description || "")}&serviceId=${service.id}&serviceName=${encodeURIComponent(service.serviceName || "")}`}
            />
          ))}
        </div>
      )}
    </PageWrapper>
  );
};

export default SelectServicePage;
