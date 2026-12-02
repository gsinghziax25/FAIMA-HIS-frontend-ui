"use client";
import { useEffectiveHsnOptions } from "@/hooks/useEffectiveHsnOptions";
import { isHsnSelectionValid } from "@/utils/inventoryHsnDates";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateInventoryItemsMutation,
  useGetAllInventoryCategoryQuery,
  useGetAllInventoryHSNCodeQuery,
  useGetAllInventoryReturnTypeQuery,
  useGetAllInventoryScheduleQuery,
  useGetAllInventorySectionQuery,
  useGetAllInventoryStorageConditionQuery,
  useGetAllInventoryTypeQuery,
  useGetAllInventoryGroupQuery,
  useGetAllInventoryUnitQuery,
  useGetInventoryItemsByIdQuery,
  useUpdateInventoryItemsMutation,
  useGetAllInventoryStockTypeQuery,
} from "@/features/api/inventoryApi";
import { handleApiSuccess, showValidationError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import {
  ClipboardCheck,
  LogOut,
  Package,
  Pill,
  Printer,
  ReceiptText,
  ScanBarcode,
  Warehouse,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BasicInformationTab from "../tabs/basicInformationTab";
import InventoryRulesTab from "../tabs/inventoryRulesTab";
import MedicalInformationTab from "../tabs/medicalInformationTab";
import PricingTaxTab from "../tabs/pricingTaxTab";
import StorageConditiontab from "../tabs/storageConditiontab";
import BarcodeTrackingtab from "../tabs/barcodeTrackingtab";
import { getBasisInfoTabForm } from "../constants";
import { useCountryListAllQuery } from "@/features/api/geoApi";
import { toActiveOptions } from "@/components/patient/constants";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

const InventoryItemCreatePage = () => {
  const t = useT("inventory");
  const { direction } = useDirection();
  const inventoryTabs = [
    "basicInformation",
    "inventoryRules",
    "medicalInformation",
    "pricingTax",
    "storageCondition",
    "barcodeTracking",
  ];
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("basicInformation");
  const [tabValues, setTabValues] = useState({});
  const formRef = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryItemsId");
  const isEditMode = Boolean(id);

  const handleStepComplete = (tabName, values) => {
    setTabValues((previous) => ({ ...previous, ...values }));
    const nextTab = inventoryTabs[inventoryTabs.indexOf(tabName) + 1];
    if (nextTab) setActiveTab(nextTab);
  };

  const [createItem, { isLoading: isCreating }] =
    useCreateInventoryItemsMutation();
  const [updateItem, { isLoading: isUpdate }] =
    useUpdateInventoryItemsMutation();

  const { data: categoryList, isLoading: isLoading } =
    useGetAllInventoryCategoryQuery();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const categoryOptions =
    categoryList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.categoryName,
        value: e.id,
      })) || [];

  const {
    data: hSNCodeList,
    isLoading: isHSNCodeLoading,
    isError: isHSNCodeError,
  } = useGetAllInventoryHSNCodeQuery();

  const hSNCodeOptions = useEffectiveHsnOptions(hSNCodeList?.data);

  const {
    data: inventoryTypeList,
    isLoading: inventoryTypeLoading,
    isError: inventoryTypeError,
  } = useGetAllInventoryTypeQuery();

  const typeListOptions =
    inventoryTypeList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.typeName,
        value: e.id,
      })) || [];

  const { data: groupList, isLoading: isGroupLoading } =
    useGetAllInventoryGroupQuery();

  const groupOptions =
    groupList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.groupName,
        value: e.id,
      })) || [];

  const {
    data: returnTypeList,
    isLoading: isReturntypeLoading,
    isError: isError,
  } = useGetAllInventoryReturnTypeQuery();

  const returnTypeOptions =
    returnTypeList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.returnTypeName,
        value: e.id,
      })) || [];

  const {
    data: storageConditionList,
    isLoading: isStorageConditionLoading,
    isError: isStorageConditionError,
  } = useGetAllInventoryStorageConditionQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const storageConditionOptions =
    storageConditionList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.storageConditionName,
        value: e.id,
      })) || [];

  const {
    data: unitList,
    isLoading: inventoryUnitLoading,
    isError: inventoryUnitError,
  } = useGetAllInventoryUnitQuery();

  const unitOptions =
    unitList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.unitName,
        value: e.id,
      })) || [];
  const {
    data: sectionList,
    isLoading: isSectionLoading,
    isError: isSectionError,
  } = useGetAllInventorySectionQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const sectionOptions =
    sectionList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.sectionName,
        value: e.id,
      })) || [];

  const {
    data: scheduleList,
    isLoading: isScheduleLoading,
    isError: isScheduleError,
  } = useGetAllInventoryScheduleQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const scheduledOptions =
    scheduleList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.scheduleName,
        value: e.id,
      })) || [];

  const { data: stockTypeList, isLoading: isStockTyLoading } =
    useGetAllInventoryStockTypeQuery();

  const stockTypeOptions =
    stockTypeList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.stockTypeName,
        value: e.id,
      })) || [];

  const { data: countries } = useCountryListAllQuery({});
  const countryOptions = toActiveOptions(countries?.data, [
    "countryDisplayName",
    "countryName",
  ]);

  const fields = getBasisInfoTabForm(
    isEditMode,
    categoryOptions,
    typeListOptions,
    unitOptions,
    sectionOptions,
    scheduledOptions,
    groupOptions,
    countryOptions,
    t
  );

  const { data, refetch } = useGetInventoryItemsByIdQuery(
    { id },
    { skip: !id }
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const values = formRef.current.getValues();
    if (!isHsnSelectionValid(values.hsnCodeId, hSNCodeList?.data)) {
      showValidationError(t("inventoryHSNCode.validation.unavailable", {
        defaultValue: "The selected HSN Code is not effective today. Select a currently effective HSN Code or clear the selection.",
      }));
      return;
    }


    console.log(values, "values");

    const commonPayload = {
      ...values,

      categoryId: values.categoryId || "",
      groupId: values.groupId || "",
      hsnCodeId: values?.hsnCodeId || "",
      returnTypeId: values?.returnTypeId || "",
      scheduleId: values?.scheduleId || "",
      stockTypeId: values?.stockTypeId || "",
      storageCondtionId: values?.storageCondtionId || "",
      typeId: values?.typeId || "",
      unitId: values?.unitId || "",
      sectionId: values?.sectionId || "",
      isStockItem: values.isStockItem === "1",
      isBatchApplicable: values.isBatchApplicable === "1",
      isExpiryApplicable: values.isExpiryApplicable === "1",
      strength: values?.strength,
      strengthUnit: values?.strengthUnit,
      dosageForm: values?.dosageForm,
      minTemperature: values?.minTemperature,
      maxTemperature: values?.maxTemperature,
      reorderLevel: values?.reorderLevel,
      reorderQuantity: values?.reorderQuantity,
      qrCode: values?.qrCode,
      isDelete: false,
      isPrescriptionRequired: values.isPrescriptionRequired === "1",
      isTemperatureSensitive: values.isTemperatureSensitive === "1",
      isReturnable: values.isReturnable === "1",
      isActive: values.isActive === "1",
      purchasePrice: Number(values.purchasePrice || 0),
      salePrice: Number(values.salePrice || 0),
      mrp: Number(values.mrp || 0),
      gstPercentage: Number(values.gstPercentage || 0),
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...commonPayload,
          id,
        })
      : buildCreatePayload({
          ...commonPayload,
        });

    try {
      const res = isEditMode
        ? await updateItem({ payload })
        : await createItem({ payload });

      const savedMessage = isEditMode
        ? t("inventoryItemsA.messages.updated")
        : t("inventoryItemsA.messages.created");
      if (res?.data?.data) {
        handleApiSuccess(
          typeof res.data.data === "string" ? savedMessage : res.data.data
        );
        router.push("/dashboard/inventoryItems");
      } else {
        handleApiSuccess(
          typeof res.data?.message === "string"
            ? savedMessage
            : res.data?.message || t("inventoryItemsA.messages.completed")
        );
        router.push("/dashboard/inventoryItems");
      }
    } catch (err) {
      console.log(err);
    }
    if (isEditMode) {
      refetch();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 lg:px-12">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mt-20">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t("inventoryItemsA.create.title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("inventoryItemsA.create.description")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm">
            <Link href="/dashboard/indents" className="flex items-center gap-2">
              <LogOut className="h-4 w-4 rtl:-scale-x-100" />
              {t("inventoryItemsA.create.exit")}
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Printer className="h-4 w-4" />
            {t("common.print")}
          </Button>
        </div>
      </div>

      <Card className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-0">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            dir={direction}
            className="w-full"
          >
            <TabsList className="flex h-auto w-full justify-start gap-6 rounded-none border-b border-slate-200 bg-white px-6 py-0">
              <TabsTrigger
                value="basicInformation"
                className="flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none"
              >
                <Package className="h-4 w-4" />{" "}
                {t("inventoryItemsA.tabs.basicInformation")}
              </TabsTrigger>
              <TabsTrigger
                value="inventoryRules"
                className="flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none"
              >
                <ClipboardCheck className="h-4 w-4" />{" "}
                {t("inventoryItemsA.tabs.inventoryRules")}
              </TabsTrigger>
              <TabsTrigger
                value="medicalInformation"
                className="flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none"
              >
                <Pill className="h-4 w-4" />
                {t("inventoryItemsA.tabs.medicalInformation")}
              </TabsTrigger>
              <TabsTrigger
                value="pricingTax"
                className="flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none"
              >
                <ReceiptText className="h-4 w-4" />{" "}
                {t("inventoryItemsA.tabs.pricingTax")}
              </TabsTrigger>
              <TabsTrigger
                value="storageCondition"
                className="flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none"
              >
                <Warehouse className="h-4 w-4" />
                {t("inventoryItemsA.tabs.storageCondition")}
              </TabsTrigger>
              <TabsTrigger
                value="barcodeTracking"
                className="flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none"
              >
                <ScanBarcode className="h-4 w-4" />
                {t("inventoryItemsA.tabs.barcodeTracking")}
              </TabsTrigger>
            </TabsList>

            <TabsContent
              value="basicInformation"
              forceMount
              className="rounded-b-2xl bg-white p-0 data-[state=inactive]:hidden"
            >
              <BasicInformationTab
                onStepComplete={(values) =>
                  handleStepComplete("basicInformation", values)
                }
              />
            </TabsContent>

            <TabsContent
              value="inventoryRules"
              forceMount
              className="rounded-b-2xl bg-white p-0 data-[state=inactive]:hidden"
            >
              <InventoryRulesTab
                onStepComplete={(values) =>
                  handleStepComplete("inventoryRules", values)
                }
              />
            </TabsContent>

            <TabsContent
              value="medicalInformation"
              forceMount
              className="rounded-b-2xl bg-white p-6 data-[state=inactive]:hidden"
            >
              <MedicalInformationTab
                onStepComplete={(values) =>
                  handleStepComplete("medicalInformation", values)
                }
              />
            </TabsContent>

            <TabsContent
              value="pricingTax"
              forceMount
              className="rounded-b-2xl bg-white p-6 data-[state=inactive]:hidden"
            >
              <PricingTaxTab
                onStepComplete={(values) =>
                  handleStepComplete("pricingTax", values)
                }
              />
            </TabsContent>

            <TabsContent
              value="storageCondition"
              forceMount
              className="rounded-b-2xl bg-white p-6 data-[state=inactive]:hidden"
            >
              <StorageConditiontab
                onStepComplete={(values) =>
                  handleStepComplete("storageCondition", values)
                }
              />
            </TabsContent>

            <TabsContent
              value="barcodeTracking"
              forceMount
              className="rounded-b-2xl bg-white p-6 data-[state=inactive]:hidden"
            >
              <BarcodeTrackingtab allTabValues={tabValues} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryItemCreatePage;
