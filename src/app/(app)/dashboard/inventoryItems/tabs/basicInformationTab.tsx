"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateInventoryItemsMutation,
  useGetAllInventoryCategoryQuery,
  useGetAllInventoryScheduleQuery,
  useGetAllInventorySectionQuery,
  useGetAllInventoryTypeQuery,
  useGetAllInventoryGroupQuery,
  useGetAllInventoryUnitQuery,
  useGetInventoryItemsByIdQuery,
  useUpdateInventoryItemsMutation,
} from "@/features/api/inventoryApi";
import { handleApiSuccess, showValidationError } from "@/utils/alertServices";
import { getBasisInfoTabForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { toActiveOptions } from "@/components/patient/constants";
import { useCountryListAllQuery } from "@/features/api/geoApi";

const BasicInformationTab = ({ onStepComplete }) => {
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
  const { data: getAllCountry } = useCountryListAllQuery({});

  const countryOptions = useMemo(
    () =>
      toActiveOptions(getAllCountry?.data, [
        "countryDisplayName",
        "countryName",
      ]),
    [getAllCountry]
  );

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

  const { data } = useGetInventoryItemsByIdQuery({ id }, { skip: !id });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      showValidationError(t("inventoryItemsB.basic.validationRequired"));
      return;
    }

    const values = formRef.current.getValues();
    if (onStepComplete) {
      onStepComplete(values);
      return;
    }

    console.log(values, "values");
    const basicInformationPayload = {
      itemCode: values.itemCode || "",
      itemName: values.itemName || "",
      categoryId: values.categoryId || "",
      groupId: values.groupId || "",
      scheduleId: values?.scheduleId || "",
      typeId: values?.typeId || "",
      unitId: values?.unitId || "",
      sectionId: values?.sectionId || "",
      countryOfOrigin: values.countryOfOrigin || "",
      description: values.description || "",
      isDelete: false,
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...basicInformationPayload,
          id,
        })
      : buildCreatePayload({
          ...basicInformationPayload,
        });

    try {
      const res = isEditMode
        ? await updateItem({ payload }).unwrap()
        : await createItem({ payload }).unwrap();

      if (res?.data) {
        // server-provided message (string or legacy {en, ar} object) is shown as-is
        handleApiSuccess(res.data);
        router.push("/dashboard/inventoryItems");
      } else {
        handleApiSuccess(
          res?.message || t("inventoryItemsB.messages.operationCompleted")
        );
        router.push("/dashboard/inventoryItems");
      }
    } catch (err) {
      console.log(err);
      const { handleApiError } = await import("@/utils/apiErrorHandler");
      handleApiError(err);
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
        showValidationError(t("inventoryItemsB.basic.validationRequired"))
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
            {(isCreating || isUpdate) && (
              <AiOutlineLoading3Quarters className="animate-spin w-5 h-5" />
            )}
            {t("common.next")}
          </Button>
        </>
      }
    />
  );
};

export default BasicInformationTab;
