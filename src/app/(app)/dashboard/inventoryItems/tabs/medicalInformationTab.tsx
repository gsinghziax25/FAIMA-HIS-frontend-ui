"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateInventoryItemsMutation,
  useGetAllInventoryTypeQuery,
  useGetInventoryItemsByIdQuery,
  useUpdateInventoryItemsMutation,
} from "@/features/api/inventoryApi";
import {
  handleApiSuccess,
  showValidationError,
} from "@/utils/alertServices";
import { getMedicalInformationTabForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useT } from "@/lib/i18n/useT";

const MedicalInformationTab = ({ onStepComplete }) => {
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

  const {
    data: inventoryTypeList,
    isLoading: inventoryTypeLoading,
    isError: inventoryTypeError,
  } = useGetAllInventoryTypeQuery({});

  const fields = getMedicalInformationTabForm(isEditMode, t);

  const { data, refetch } = useGetInventoryItemsByIdQuery(
    { id },
    { skip: !id }
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      showValidationError(t("inventoryItemsB.medical.validationRequired"));
      return;
    }

    const values = formRef.current.getValues();
    if (onStepComplete) {
      onStepComplete(values);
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

      if (res?.data?.data) {
        // server-provided message (string or legacy {en, ar} object) is shown as-is
        handleApiSuccess(res.data.data);
        router.push("/dashboard/inventoryItems");
      } else if (res?.error) {
        // Use the centralized error handler for API errors (e.g., 400 Bad Request, validation errors)
        const { handleApiError } = await import("@/utils/apiErrorHandler");
        handleApiError(res.error);
      } else {
        handleApiSuccess(res.data?.message || t("inventoryItemsB.messages.operationCompleted"));
        router.push("/dashboard/inventoryItems");
      }
    } catch (err) {
      console.log(err);
      const { handleApiError } = await import("@/utils/apiErrorHandler");
      handleApiError(err);
    }
    refetch();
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
        showValidationError(t("inventoryItemsB.medical.validationRequired"))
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
            {t("common.next")}
          </Button>
        </>
      }
    />
  );
};

export default MedicalInformationTab;
