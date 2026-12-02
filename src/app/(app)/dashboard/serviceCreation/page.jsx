"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useSubServiceMasterQuery } from "@/features/api/serviceMaster";
import Link from "next/link";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const ServiceListPage = () => {
  const t = useT("service");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: serviceMasterData, isLoading: isServiceMasterLoading } =
    useSubServiceMasterQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });
  const tableData = serviceMasterData?.data?.map((voucher) => ({
    id: voucher.id,
    serviceType: voucher.serviceName,
    serviceName: voucher.subServiceName,
    serviceCode: voucher.subServiceCode,
    servicePrice: voucher.price,
    serviceCategory: voucher.serviceCategory,
    serviceSubCategory: voucher.serviceSubCategory,
    serviceDescription: voucher.description,
    serviceStatus: voucher.serviceStatus,
    serviceDuration: voucher.estimatedDurationMin,
    specialityName: voucher.specialityName,
    isActive: voucher.isActive,
  }));
  const columns = useMemo(() => [
    {
      header: t("serviceCreationA.columns.serviceCode"),
      accessor: "serviceCode",
      sortable: true,
    },
    {
      header: t("serviceCreationA.columns.serviceName"),
      accessor: "serviceName",
      sortable: true,
      render: (row) => (
        <div className="max-w-60 truncate">
          <span title={row.serviceName}>{row.serviceName}</span>
        </div>
      ),
    },
    {
      header: t("serviceCreationA.columns.serviceType"),
      accessor: "serviceType",
      sortable: true,
    },
    {
      header: t("serviceCreationA.columns.speciality"),
      accessor: "specialityName",
      sortable: true,
    },
    {
      header: t("serviceCreationA.columns.serviceDuration"),
      accessor: "serviceDuration",
      sortable: true,
      render: (row) => (
        <div className="max-w-60 truncate">
          {row?.serviceDuration ? (
            <bdi>
              {t("serviceCreationA.list.minutes", {
                value: row.serviceDuration,
              })}
            </bdi>
          ) : (
            "-"
          )}
        </div>
      ),
      allowFilter: false,
    },
    {
      header: t("serviceCreationA.columns.price"),
      accessor: "servicePrice",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-60 truncate">
          {row?.servicePrice != null ? (
            <bdi>
              {t("serviceCreationA.list.priceValue", {
                value: row.servicePrice,
              })}
            </bdi>
          ) : (
            "-"
          )}
        </div>
      ),
      allowFilter: false,
    },
    {
      header: t("serviceCreationA.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
          // onClick={() => toggleActive(row.id)}
        >
          {row.isActive
            ? t("serviceCreationA.status.active")
            : t("serviceCreationA.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("serviceCreationA.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/serviceCreation/createPage?serviceId=${row.id}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
            aria-label={t("common.edit")}
            title={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ], [router, t]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("serviceCreationA.list.title")}
          </h2>
          <div className="flex items-center gap-5">
            <Button
              variant="danger"
              onClick={() =>
                router.push("/dashboard/serviceCreation/createPage")
              }
            >
              <FiPlus className="w-5 h-5" /> {t("serviceCreationA.list.create")}
            </Button>
            <Link
              href="/dashboard"
              className="my-5 flex items-center gap-2 group duration-300
                            hover:text-(--primary-red)"
            >
              <GiExitDoor className="transition-transform group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1 w-5 h-5" />
              {t("serviceCreationA.list.exit")}
            </Link>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            loading={isServiceMasterLoading}
            height="auto"
            pageName={t("serviceCreationA.list.tableName")}
            cardShow={true}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(serviceMasterData)}
          />
        </div>
      </div>
    </>
  );
};

export default ServiceListPage;
