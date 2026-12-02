"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { FiChevronRight } from "react-icons/fi";
import FormMaster from "@/components/formbuilder/FormMaster";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useCommissionLogic } from "../hooks/useCommissionLogic";
import { COMMISSION_TYPE_OPTIONS } from "../configs/sharedFields";
import { useT } from "@/lib/i18n/useT";

const CommissionTab = React.memo(({
  serviceId,
  commissionId,
  commissionMappingId,
  subServiceMasterByIdData,
  localUser,
}) => {
  const t = useT("service");
  const router = useRouter();

  const {
    formRef, formKey,
    commissionType, filteredCommissionOptions,
    mappedCommissionsForCurrentService,
    tableData,
    isCommissionEditMode,
    subServiceName,
    handleCommissionTypeChange,
    handleSelectCommissionChange,
    handleSubmit,
    handleAddNew,
    commissionMasterData,
  } = useCommissionLogic({
    serviceId, commissionId, commissionMappingId,
    subServiceMasterByIdData, localUser, router,
  });

  const comissionConfig = [
    {
      name: "commissionType",
      label: t("serviceCreationB.commission.form.commissionType"),
      type: "select",
      placeholder: t("serviceCreationB.commission.form.commissionTypePlaceholder"),
      gridCols: 1,
      onChange: handleCommissionTypeChange,
      options: COMMISSION_TYPE_OPTIONS,
    },
    {
      name: "commission",
      label: t("serviceCreationB.commission.form.commission"),
      type: "select",
      required: true,
      gridCols: 1,
      options: filteredCommissionOptions,
      onChange: handleSelectCommissionChange,
    },
    { name: "commissionRate", label: t("serviceCreationB.commission.form.commissionRate"), type: "readonly", required: true, placeholder: t("serviceCreationB.commission.form.fromSelected"), gridCols: 1 },
    { name: "commissionAmount", label: t("serviceCreationB.commission.form.commissionAmount"), type: "readonly", placeholder: t("serviceCreationB.commission.form.fromSelected"), required: true, gridCols: 1 },
    { name: "maxCommission", label: t("serviceCreationB.commission.form.maxCommission"), type: "readonly", required: true, placeholder: t("serviceCreationB.commission.form.fromSelected"), gridCols: 1 },
    { name: "minCommission", label: t("serviceCreationB.commission.form.minCommission"), type: "readonly", required: true, placeholder: t("serviceCreationB.commission.form.fromSelected"), gridCols: 1 },
  ];

  const tableCommission = [
    { header: t("serviceCreationB.commission.columns.name"), accessor: "commission", sortable: true, columnSearchable: true },
    {
      header: t("serviceCreationB.commission.columns.type"), accessor: "commissionType", sortable: true, columnSearchable: true,
      render: (row) => (row.commissionType === 1 ? t("serviceCreationB.options.percentage") : t("serviceCreationB.options.fixed")),
    },
    {
      header: t("serviceCreationB.commission.columns.rate"), accessor: "commissionValue", sortable: true, columnSearchable: true,
      render: (row) => row.commissionValue != null ? <bdi>{`${row.commissionValue}%`}</bdi> : "-",
    },
    { header: t("serviceCreationB.commission.columns.max"), accessor: "maxCommissionAmount", sortable: true, columnSearchable: true },
    { header: t("serviceCreationB.commission.columns.min"), accessor: "minCommissionAmount", sortable: true, columnSearchable: true },
  ];

  return (
    <>
      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle
            className={`text-2xl flex items-center gap-2 text-primary font-medium ${isCommissionEditMode ? "flex-col md:flex-row justify-between" : ""
              }`}
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold">{t("serviceCreationB.commission.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationB.common.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">{subServiceName}</span>
            </div>
            {isCommissionEditMode && (
              <Button type="button" variant="dangerOutline" onClick={handleAddNew}>
                {t("serviceCreationB.commission.addButton")}
              </Button>
            )}
          </CardTitle>
          <CardDescription>{t("serviceCreationB.commission.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={comissionConfig}
            onSubmit={handleSubmit}
            title=""
            initialValues={
              isCommissionEditMode && subServiceMasterByIdData
                ? {
                  commission: commissionMasterData?.data?.find(
                    (c) => c.id === commissionId
                  )?.id,
                }
                : undefined
            }
            actions={
              <>
                {!isCommissionEditMode && (
                  <Button type="button" variant="dangerOutline" onClick={() => formRef.current?.reset()}>
                    {t("common.reset")}
                  </Button>
                )}
                <Button type="button" variant="outline" onClick={() => router.push("/dashboard/serviceCreation")}>
                  {t("common.cancel")}
                </Button>
                <Button type="submit" variant="danger">
                  {t("serviceCreationB.commission.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>

      <Card className="pt-0 mt-8">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
            <span className="font-semibold">{t("serviceCreationB.commission.listTitle")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span>{t("serviceCreationB.common.service")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span className="text-(--primary-red) capitalize">{subServiceName}</span>
          </CardTitle>
          <CardDescription>{t("serviceCreationB.commission.listDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-0">
          <DataTable data={tableData} columns={tableCommission} height="500px" showSearchAndFilter={false} />
        </CardContent>
      </Card>
    </>
  );
});

CommissionTab.displayName = "CommissionTab";
export default CommissionTab;