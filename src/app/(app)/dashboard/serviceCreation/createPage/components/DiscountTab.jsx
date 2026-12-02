"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { FiChevronRight, FiEdit } from "react-icons/fi";
import FormMaster from "@/components/formbuilder/FormMaster";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useDiscountLogic } from "../hooks/useDiscountLogic";
import { DISCOUNT_TYPE_OPTIONS } from "../configs/sharedFields";
import { useT } from "@/lib/i18n/useT";

const DiscountTab = React.memo(({
  serviceId,
  discountId,
  discountMappingId,
  subServiceMasterByIdData,
  localUser,
}) => {
  const t = useT("service");
  const router = useRouter();

  const {
    formRef, formKey,
    discountType, filteredDiscountOptions,
    mappedDiscountsForCurrentService,
    tableData,
    isDiscountEditMode,
    subServiceName,
    handleDiscountTypeChange,
    handleSelectDiscountChange,
    handleSubmit,
    handleAddNew,
  } = useDiscountLogic({
    serviceId, discountId, discountMappingId,
    subServiceMasterByIdData, localUser, router,
  });

  const discountTypeOptions = [
    { label: t("serviceCreationA.discount.type.percentage"), value: 1 },
    { label: t("serviceCreationA.discount.type.fixed"), value: 0 },
  ];

  // Form field config — kept here for cohesion with this tab
  const discountConfig = [
    {
      name: "discountType",
      label: t("serviceCreationA.discount.fields.discountType"),
      type: "select",
      placeholder: t("serviceCreationA.discount.fields.discountTypePlaceholder"),
      gridCols: 1,
      onChange: handleDiscountTypeChange,
      // options: DISCOUNT_TYPE_OPTIONS,
      options: discountTypeOptions,
    },
    {
      name: "selectDiscount",
      label: t("serviceCreationA.discount.fields.selectDiscount"),
      type: "select",
      required: true,
      gridCols: 1,
      onChange: handleSelectDiscountChange,
      options: filteredDiscountOptions,
    },
    {
      name: "discountRate",
      label: t("serviceCreationA.discount.fields.discountRate"),
      type: "readonly",
      required: true,
      placeholder: t("serviceCreationA.discount.fields.discountRatePlaceholder"),
      gridCols: 1,
    },
    {
      name: "discountAmount",
      label: t("serviceCreationA.discount.fields.discountAmount"),
      type: "readonly",
      required: true,
      placeholder: t("serviceCreationA.discount.fields.discountAmountPlaceholder"),
      gridCols: 1,
    },
    {
      name: "maxDiscount",
      label: t("serviceCreationA.discount.fields.maxDiscount"),
      type: "readonly",
      required: true,
      placeholder: t("serviceCreationA.discount.fields.maxDiscountPlaceholder"),
      gridCols: 1,
    },
  ];

  // Table column definitions — co-located for cohesion
  const tableCols = [
    { header: t("serviceCreationA.discount.columns.discountName"), accessor: "discountName", sortable: true, columnSearchable: true },
    {
      header: t("serviceCreationA.discount.columns.discountType"), accessor: "discountType", sortable: true, columnSearchable: true,
      render: (row) =>
        Number(row.discountType) === 1
          ? t("serviceCreationA.discount.type.percentage")
          : t("serviceCreationA.discount.type.fixed"),
    },
    {
      header: t("serviceCreationA.discount.columns.discountRate"), accessor: "discountValue", sortable: true, columnSearchable: true,
      render: (row) =>
        row.discountValue != null ? (
          <bdi>
            {Number(row.discountType) === 1
              ? `${row.discountValue}%`
              : row.discountValue}
          </bdi>
        ) : (
          "-"
        ),
    },
    { header: t("serviceCreationA.discount.columns.maxDiscountAmount"), accessor: "maxDiscountAmount", sortable: true, columnSearchable: true },
  ];

  return (
    <>
      {/* Discount Form Card */}
      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle
            className={`text-2xl flex items-center gap-2 text-primary font-medium ${isDiscountEditMode ? "flex-col md:flex-row justify-between" : ""
              }`}
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold">{t("serviceCreationA.discount.config.title")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span>{t("serviceCreationA.breadcrumb.service")}</span>
              <FiChevronRight className="text-gray-400 rtl:rotate-180" />
              <span className="text-(--primary-red) capitalize">{subServiceName}</span>
              {isDiscountEditMode && (
                <>
                  <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                  <span>{t("serviceCreationA.discount.config.discountCrumb")}</span>
                </>
              )}
            </div>
            {isDiscountEditMode && (
              <Button type="button" variant="dangerOutline" onClick={handleAddNew}>
                {t("serviceCreationA.discount.config.add")}
              </Button>
            )}
          </CardTitle>
          <CardDescription>{t("serviceCreationA.discount.config.description")}</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={discountConfig}
            onSubmit={handleSubmit}
            title=""
            actions={
              <>
                {!isDiscountEditMode && (
                  <Button type="button" variant="dangerOutline" onClick={() => formRef.current?.reset()}>
                    {t("common.reset")}
                  </Button>
                )}
                <Button type="button" variant="outline" onClick={() => router.push("/dashboard/serviceCreation")}>
                  {t("common.cancel")}
                </Button>
                <Button type="submit" variant="danger">
                  {isDiscountEditMode
                  ? t("serviceCreationA.discount.config.update")
                  : t("serviceCreationA.discount.config.save")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>

      {/* All Discounts Table Card */}
      <Card className="pt-0 mt-8">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
            <span className="font-semibold">{t("serviceCreationA.discount.list.title")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span>{t("serviceCreationA.breadcrumb.service")}</span>
            <FiChevronRight className="text-gray-400 rtl:rotate-180" />
            <span className="text-(--primary-red) capitalize">{subServiceName}</span>
          </CardTitle>
          <CardDescription>{t("serviceCreationA.discount.list.description")}</CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-0">
          <DataTable
            data={tableData}
            columns={tableCols}
            height="500px"
            showSearchAndFilter={false}
          />
        </CardContent>
      </Card>
    </>
  );
});

DiscountTab.displayName = "DiscountTab";
export default DiscountTab;