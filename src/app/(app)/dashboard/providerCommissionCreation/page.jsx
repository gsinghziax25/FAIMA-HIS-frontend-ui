"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import { Input } from "@/components/ui/input";
import DataTable from "@/components/reuseableComponents/DataTable";
import { RiDeleteBin6Line } from "react-icons/ri";
import { GiExitDoor } from "react-icons/gi";
import { confirmDelete } from "@/utils/alertServices";
import { useRouter } from "next/navigation";
import {
  useServiceCommissionProviderMappingQuery,
  useCommissionMasterQuery,
  useServiceCommissionMappingQuery,
} from "@/features/api/serviceCreationApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

const ProviderCommissionCreationPage = () => {
  const t = useT("provider");
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const { data: providerCommissionMapping } =
    useServiceCommissionProviderMappingQuery();
  const { data: providers } = useDoctorsQuery();
  const { data: serviceCommissions } = useServiceCommissionMappingQuery();

  console.log("Provider Commission Mapping:", providerCommissionMapping);

  // Create lookup maps
  const providersMap =
    providers?.data?.reduce((acc, p) => {
      acc[p.id] = p.providerName;
      return acc;
    }, {}) || {};

  const serviceCommissionsMap =
    serviceCommissions?.data?.reduce((acc, sc) => {
      acc[sc.id] = sc;
      return acc;
    }, {}) || {};

  const filteredData = providerCommissionMapping?.data?.filter((row) => {
    if (!searchTerm) return true;

    const q = searchTerm.toLowerCase();
    const providerName = providersMap[row.providerId] || "";

    return providerName.toLowerCase().includes(q);
  });

  const totalPages = Math.max(
    1,
    Math.ceil((filteredData?.length || 0) / rowsPerPage),
  );
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData?.slice(
    startIndex,
    startIndex + rowsPerPage,
  );

  const columns = [
    {
      header: t("providerCommissionCreation.columns.providerName"),
      accessor: "providerName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{providersMap[row.providerId] || "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("providerCommissionCreation.columns.commissionRate"),
      accessor: "commissionRate",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.commissionRate ? <bdi>{row.commissionRate}</bdi> : "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("providerCommissionCreation.columns.commissionValue"),
      accessor: "commissionValue",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.commissionValue ? <bdi>{row.commissionValue}</bdi> : "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("providerCommissionCreation.columns.minAmount"),
      accessor: "minCommissionAmount",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.minCommissionAmount ? <bdi>{row.minCommissionAmount}</bdi> : "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("providerCommissionCreation.columns.maxAmount"),
      accessor: "maxCommissionAmount",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.maxCommissionAmount ? <bdi>{row.maxCommissionAmount}</bdi> : "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("providerCommissionCreation.columns.active"),
      accessor: "active",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("providerCommissionCreation.status.active") : t("providerCommissionCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("providerCommissionCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/providerCommissionCreation/create?id=${row.id}`,
              )
            }
            title={t("common.edit")}
            aria-label={t("common.edit")}
            className="cursor-pointer transition hover:scale-110"
          >
            <FiEdit className="w-5 h-5" />
          </button>
          {/* |
                    <button
                        onClick={() => {
                            confirmDelete(() => {
                                console.log('Delete:', row.id);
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

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("providerCommissionCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/providerCommissionCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("providerCommissionCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("providerCommissionCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={paginatedData}
            height="auto"
            cardShow={true}
            pageName={t("providerCommissionCreation.list.tableName")}
          />
        </div>

        <div className="mt-8">
          <div className="flex gap-3 justify-between items-center mt-5 flex-col lg:flex-row">
            <div className="text-sm">
              <Trans
                t={t}
                i18nKey="providerCommissionCreation.list.showing"
                count={totalPages}
                values={{ page: currentPage }}
                components={{ strong: <strong /> }}
              />
            </div>
            <div className="flex gap-5 justify-between items-center flex-col lg:flex-row">
              <div className="w-28 flex items-center gap-2">
                <span className="text-sm text-gray-700">{t("providerCommissionCreation.list.rows")}</span>
                <CustomSelect
                  name="rowsPerPage"
                  options={[
                    { label: "12", value: 12 },
                    { label: "20", value: 20 },
                    { label: "50", value: 50 },
                    { label: "100", value: 100 },
                  ]}
                  value={rowsPerPage}
                  onChange={(val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  }}
                  placeholder={t("providerCommissionCreation.list.rowsPlaceholder")}
                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  onNext={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  onPage={(p) => setCurrentPage(p)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProviderCommissionCreationPage;
