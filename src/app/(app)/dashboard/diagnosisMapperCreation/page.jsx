"use client";

import React, { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useGetAllCreatedDiagnosisQuery,
  useGetDiagnosisMasterQuery,
} from "@/features/api/diagnosisApi";
import { useGetOPDOPVisitListQuery } from "@/features/api/visitApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getDiagnosisMasterTable } from "./constants";

const DiagnosisMapperCreationPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: diagnosisData } = useGetAllCreatedDiagnosisQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: diagnosesList } = useGetDiagnosisMasterQuery();
  const { data: visitList } = useGetOPDOPVisitListQuery();
  const diagnosisNameById = useMemo(
    () =>
      (diagnosesList?.data ?? []).reduce((acc, item) => {
        acc[String(item.id)] = item?.name || item?.icdCode || "-";
        return acc;
      }, {}),
    [diagnosesList]
  );

  const visitNameById = useMemo(
    () =>
      (visitList?.data ?? []).reduce((acc, item) => {
        acc[String(item.id)] =
          item?.visitNumber || item?.opVisitNumber || item?.patientName || "-";
        return acc;
      }, {}),
    [visitList]
  );
  const tableData = useMemo(
    () =>
      diagnosisData?.data?.map((item, index) => ({
        id: item?.id,
        diagnosisType: item?.diagnosisType,
        isPrimary: item?.isPrimary,
        opVisitName:
          item?.opVisitName ||
          item?.visitNumber ||
          visitNameById[String(item?.opVisitId)] ||
          item?.opVisitId ||
          "-",
        diagnosisName:
          item?.diagnosisName ||
          item?.diagnosis?.name ||
          diagnosisNameById[String(item?.diagnosisId)] ||
          item?.diagnosisId ||
          "-",
      })) ?? [],
    [diagnosisData, diagnosisNameById, visitNameById]
  );

  const columns = useMemo(
    () => getDiagnosisMasterTable(router, t),
    [router, t]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("diagnosisMapperCreation.list.title")}
          </h1>
          <Button
            variant="danger"
            onClick={() =>
              router.push("/dashboard/diagnosisMapperCreation/create")
            }
          >
            <FiPlus className="w-5 h-5" /> {t("diagnosisMapperCreation.list.add")}
          </Button>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("diagnosisMapperCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(diagnosisData)}
          />
        </div>
      </div>
    </>
  );
};

export default DiagnosisMapperCreationPage;
