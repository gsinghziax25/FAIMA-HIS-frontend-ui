"use-client";

import { useEffectiveHsnOptions } from "@/hooks/useEffectiveHsnOptions";
import { isHsnSelectionValid } from "@/utils/inventoryHsnDates";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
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
import { getBarCodeTabForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { getInventoryTabsValidationMessage } from "./inventoryTabValidation";

const BarcodeTrackingtab = ({ allTabValues = {} }) => {
  const t = useT("inventory");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryItemsId");
  const isEditMode = Boolean(id);

  const [createItem, { isLoading: isCreating }] =
    useCreateInventoryItemsMutation();
  const [updateItem, { isLoading: isUpdate }] =
    useUpdateInventoryItemsMutation();

  const { data: categoryList, isLoading: isLoading } =
    useGetAllInventoryCategoryQuery({});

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
  } = useGetAllInventoryHSNCodeQuery({});

  const hSNCodeOptions = useEffectiveHsnOptions(hSNCodeList?.data);

  const {
    data: inventoryTypeList,
    isLoading: inventoryTypeLoading,
    isError: inventoryTypeError,
  } = useGetAllInventoryTypeQuery({});

  const typeListOptions =
    inventoryTypeList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.typeName,
        value: e.id,
      })) || [];

  const { data: groupList, isLoading: isGroupLoading } =
    useGetAllInventoryGroupQuery({});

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
  } = useGetAllInventoryReturnTypeQuery({});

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
  } = useGetAllInventoryUnitQuery({});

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
    useGetAllInventoryStockTypeQuery({});

  const stockTypeOptions =
    stockTypeList?.data
      ?.filter((t) => t.isActive === true)
      ?.map((e) => ({
        label: e.stockTypeName,
        value: e.id,
      })) || [];

  const fields = getBarCodeTabForm(
    isEditMode,
    categoryOptions,
    hSNCodeOptions,
    typeListOptions,
    returnTypeOptions,
    storageConditionOptions,
    unitOptions,
    sectionOptions,
    scheduledOptions,
    groupOptions,
    stockTypeOptions,
    t
  );

  const { data, refetch } = useGetInventoryItemsByIdQuery(
    { id },
    { skip: !id }
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      showValidationError(t("inventoryItemsA.validation.requiredInTab", { tab: t("inventoryItemsA.tabs.barcodeTracking") }));
      return;
    }

    const currentTabValues = formRef.current.getValues();
    const values = {
      ...(data?.data || {}),
      ...allTabValues,
      ...currentTabValues,
    };
    if (!isHsnSelectionValid(values.hsnCodeId, hSNCodeList?.data)) {
      showValidationError(t("inventoryHSNCode.validation.unavailable", {
        defaultValue: "The selected HSN Code is not effective today. Select a currently effective HSN Code or clear the selection.",
      }));
      return;
    }
    const validationMessage = getInventoryTabsValidationMessage(
      {
        ...(data?.data || {}),
        ...values,
      },
      t
    );

    if (validationMessage) {
      showValidationError(validationMessage);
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
      // Pricing tab values arrive as "1"/"0"; an unedited item carries the boolean
      // from the server. Default = Consumable, billable.
      itemKind: values?.itemKind || "Consumable",
      isBillable:
        values?.isBillable === undefined || values?.isBillable === null
          ? true
          : values.isBillable === true || values.isBillable === "1",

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
      } else if (res?.error) {
        const { handleApiError } = await import("@/utils/apiErrorHandler");
        handleApiError(res.error);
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
      const { handleApiError } = await import("@/utils/apiErrorHandler");
      handleApiError(err);
    }
    if (isEditMode) {
      refetch();
    }
  };

  return (
    <FormMaster
      key={isEditMode ? id : formKey}
      ref={formRef}
      fields={fields}
      initialValues={
        data?.data
          ? {
              ...data.data,
              categoryId: data.data.categoryId || data.data.category?.id || "",
              groupId: data.data.groupId || data.data.group?.id || "",
              hsnCodeId:
                data.data.hsnCodeId ||
                data.data.hSNCodeId ||
                data.data.hsnCode?.id ||
                "",
              typeId:
                data.data.typeId ||
                data.data.inventoryTypeId ||
                data.data.type?.id ||
                "",
              returnTypeId:
                data.data.returnTypeId || data.data.returnType?.id || "",
              scheduleId: data.data.scheduleId || data.data.schedule?.id || "",
              stockTypeId:
                data.data.stockTypeId || data.data.stockType?.id || "",
              storageCondtionId:
                data.data.storageCondtionId ||
                data.data.storageConditionId ||
                data.data.storageCondition?.id ||
                "",
              unitId: data.data.unitId || data.data.unit?.id || "",
              sectionId: data.data.sectionId || data.data.section?.id || "",

              isStockItem: data.data.isStockItem ? "1" : "0",
              isBatchApplicable: data.data.isBatchApplicable ? "1" : "0",
              isExpiryApplicable: data.data.isExpiryApplicable ? "1" : "0",
              isPrescriptionRequired: data.data.isPrescriptionRequired
                ? "1"
                : "0",
              isTemperatureSensitive: data.data.isTemperatureSensitive
                ? "1"
                : "0",
              isReturnable: data.data.isReturnable ? "1" : "0",
              isActive: data.data.isActive ? "1" : "0",
            }
          : {}
      }
      onSubmit={handleSubmit}
      onInvalid={() =>
        showValidationError(t("inventoryItemsA.validation.requiredInTab", { tab: t("inventoryItemsA.tabs.barcodeTracking") }))
      }
      onChange={(data) => {
        if (data?.typeId) {
          const selectedType = inventoryTypeList?.data?.find(
            (t) => t.id === data.typeId
          );
          if (
            selectedType &&
            selectedType.groupId &&
            data.groupId !== selectedType.groupId
          ) {
            formRef.current?.setValue("groupId", selectedType.groupId);
          }
        }
      }}
      title=""
      actions={
        <>
          {!isEditMode && (
            <Button
              type="button"
              variant="dangerOutline"
              onClick={() => formRef.current?.reset()}
            >
              {t("common.reset")}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/inventoryItems")}
          >
            {t("common.cancel")}
          </Button>

          <Button
            type="submit"
            variant="danger"
            disabled={isCreating || isUpdate}
          >
            {isCreating ||
              (isUpdate && (
                <AiOutlineLoading3Quarters className="animate-spin w-5 h-5" />
              ))}
            {isEditMode ? t("inventoryItemsA.actions.updateItem") : t("inventoryItemsA.actions.saveItem")}
          </Button>
        </>
      }
    />
  );
};

export default BarcodeTrackingtab;
