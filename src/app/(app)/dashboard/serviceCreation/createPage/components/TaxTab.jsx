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
import { useTaxLogic } from "../hooks/useTaxLogic";
import { useT } from "@/lib/i18n/useT";

const TaxTab = React.memo(({
  serviceId,
  subServiceMasterByIdData,
  localUser,
}) => {
  const t = useT("service");
  const router = useRouter();

  const {
    formRef, formKey,
    taxOptions, tableData,
    handleTaxChange, handleSubmit,
  } = useTaxLogic({ serviceId, subServiceMasterByIdData, localUser });

  const subServiceName = subServiceMasterByIdData?.data?.subServiceName;

  const taxConfig = [
    {
      name: "tax", label: t("serviceCreationB.tax.form.tax"), type: "select", required: true,
      placeholder: t("serviceCreationB.tax.form.taxPlaceholder"), gridCols: 1,
      options: taxOptions,
      onChange: handleTaxChange,
    },
    {
      name: "taxRate", label: t("serviceCreationB.tax.form.taxRate"), type: "number", required: true,
      placeholder: t("serviceCreationB.tax.form.taxRatePlaceholder"), gridCols: 1,
    },
  ];

  const taxTable = [
    { header: t("serviceCreationB.tax.columns.name"), accessor: "taxName", sortable: true, columnSearchable: true },
    { header: t("serviceCreationB.tax.columns.displayName"), accessor: "taxDisplayName", sortable: true, columnSearchable: true },
    {
      header: t("serviceCreationB.tax.columns.rate"), accessor: "taxRate", sortable: true, columnSearchable: true,
      render: (row) => <bdi>{`${row.taxRate}%`}</bdi>,
    },
  ];

  return (
    <>
      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
            <span className="font-semibold">{t("serviceCreationB.tax.title")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span>{t("serviceCreationB.common.service")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span className="text-(--primary-red) capitalize">{subServiceName}</span>
          </CardTitle>
          <CardDescription>{t("serviceCreationB.tax.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={taxConfig}
            onSubmit={handleSubmit}
            title=""
            actions={
              <>
                <Button type="button" variant="dangerOutline" onClick={() => formRef.current?.reset()}>{t("common.reset")}</Button>
                <Button type="button" variant="outline" onClick={() => router.push("/dashboard/serviceCreation")}>{t("common.cancel")}</Button>
                <Button type="submit" variant="danger">{t("serviceCreationB.tax.saveButton")}</Button>
              </>
            }
          />
        </CardContent>
      </Card>

      <Card className="pt-0 mt-8">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
            <span className="font-semibold">{t("serviceCreationB.tax.listTitle")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span>{t("serviceCreationB.common.service")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span className="text-(--primary-red) capitalize">{subServiceName}</span>
          </CardTitle>
          <CardDescription>{t("serviceCreationB.tax.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-0">
          <DataTable data={tableData} columns={taxTable} height="auto" showSearchAndFilter={false} />
        </CardContent>
      </Card>
    </>
  );
});

TaxTab.displayName = "TaxTab";
export default TaxTab;