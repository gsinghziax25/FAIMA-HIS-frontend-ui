"use client";
import { useRef, useState, useCallback } from "react";
import {
  useAddInventoryServiceItemMutation,
  useGetInventoryServiceItemsBySubServiceQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildInventoryPayload } from "../utils/payloadBuilders";
import { deriveItemTableData } from "../utils/mappingHelpers";
import { useT } from "@/lib/i18n/useT";

export const useInventoryLogic = ({ serviceId, localUser }) => {
  const t = useT("service");
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const {data: serviceInventoryById } = useGetInventoryServiceItemsBySubServiceQuery({subServiceId: serviceId})
  const [serviceInventoryMappingPostMutation] = useAddInventoryServiceItemMutation();


  const serviceItemTableData = deriveItemTableData(serviceInventoryById)

  const handleSubmit = useCallback(async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationB.inventory.messages.validation"));
      return;
    }
    const rawData = formRef.current?.getValues();
    const payload = buildInventoryPayload({ rawData, user: localUser, subServiceId: serviceId });
    try {
      const data = await serviceInventoryMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationB.inventory.messages.saveFailed"));
        return;
      }
      handleApiSuccess(t("serviceCreationB.inventory.messages.added"));
      formRef.current?.reset();
      setFormKey((prev) => prev + 1);
    } catch (error) {
      handleApiError(t("serviceCreationB.inventory.messages.addFailed"));
    }
  }, [serviceId, localUser, serviceInventoryMappingPostMutation, t]);

  return {
    formRef, formKey,
    handleSubmit,
    serviceItemTableData
  };
};