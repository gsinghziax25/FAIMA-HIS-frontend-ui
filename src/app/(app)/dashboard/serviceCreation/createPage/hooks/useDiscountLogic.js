"use client"
// Encapsulates all discount tab state, derived data, form logic, and submit handler.

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  useDiscountQuery,
  useServiceDiscountMappingQuery,
  useServiceDiscountMappingPostMutation,
} from "@/features/api/discountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildFilteredDiscountOptions as buildOptions } from "../utils/serviceCreationHelpers";
import { deriveDiscountTableData } from "../utils/mappingHelpers";
import { buildDiscountMappingPayload as buildPayload } from "../utils/payloadBuilders";
import { showAlert } from "@/utils/sweetalert";
import { useT } from "@/lib/i18n/useT";

export const useDiscountLogic = ({
  serviceId,
  subServiceMasterByIdData,
  localUser,
  router,
}) => {
  const t = useT("service");
  const isDiscountEditMode = false;

  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const [discountType, setDiscountType] = useState("");
  const discountLimitsRef = useRef({ discountRate: 0, discountAmount: 0 });

  const { data: discountMasterData } = useDiscountQuery();
  const { data: serviceDiscountMappingData } = useServiceDiscountMappingQuery();
  const [serviceDiscountMappingPostMutation, {error: mutationError}] = useServiceDiscountMappingPostMutation();

  useEffect(() => {
    if (mutationError) {
      showAlert("error", mutationError?.data?.message || t("serviceCreationB.discount.messages.mappingFailed"));
    }
  }, [mutationError, t]);

  // Derive which discounts are mapped for the current service
  const mappedDiscountsForCurrentService = React.useMemo(() => {
    if (!serviceId || !serviceDiscountMappingData?.data) return [];
    return serviceDiscountMappingData.data
      .filter((m) => m.subServiceId === serviceId)
      .map((m) => ({ mappingId: m.id, discountId: m.discountId }));
  }, [serviceId, serviceDiscountMappingData?.data]);

  // Filtered discount options for the select field
  const filteredDiscountOptions = React.useMemo(
    () => buildOptions(discountMasterData, discountType),
    [discountMasterData, discountType]
  );

  // Table data
  const tableData = React.useMemo(
    () => deriveDiscountTableData(mappedDiscountsForCurrentService, discountMasterData),
    [mappedDiscountsForCurrentService, discountMasterData]
  );

  const handleDiscountTypeChange = useCallback((val) => {
    setDiscountType(val);
    formRef.current?.setValues({ selectDiscount: "", discountRate: "", discountAmount: "", maxDiscount: "" });
  }, []);

  const handleSelectDiscountChange = useCallback(
    (val) => {
      if (!val) return;
      const selectedDiscount = discountMasterData?.data?.find((d) => d.id === val);
      if (!selectedDiscount) return;
      const discountRate = Number(selectedDiscount.discountRate);
      const maxDiscount = Number(selectedDiscount.maxDiscountAmount);
      const servicePrice = Number(subServiceMasterByIdData?.data?.price) || 0;
      const discountAmount =
        Number(discountType) === 1 ? (discountRate / 100) * servicePrice : discountRate;
      formRef.current?.setValues({ discountRate, discountAmount, maxDiscount });
    },
    [discountMasterData, discountType, subServiceMasterByIdData]
  );

  const handleSubmit = useCallback(async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationB.discount.messages.validation"));
      return;
    }
    const rawValues = formRef.current?.getValues();
    const payload = buildPayload({
      rawValues,
      subServiceId: serviceId,
      user: localUser,
      isEditMode: false,
      mappingId: undefined,
    });
    delete payload.age;
    try {
      const data = await serviceDiscountMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationB.discount.messages.saveFailed"));
        router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
        return;
      }
      handleApiSuccess(t("serviceCreationB.discount.messages.saved"));
      router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
      formRef.current?.reset();
    } catch (err) {
      console.error(err);
      handleApiError(t("serviceCreationB.discount.messages.saveFailed"));
    }
  }, [
    serviceId, localUser,
    serviceDiscountMappingPostMutation, router, t,
  ]);

  const handleAddNew = useCallback(() => {
    formRef.current?.reset();
    setDiscountType("");
    router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
  }, [router, serviceId]);

  return {
    formRef, formKey,
    discountType, filteredDiscountOptions,
    mappedDiscountsForCurrentService,
    tableData,
    isDiscountEditMode,
    subServiceName: subServiceMasterByIdData?.data?.subServiceName,
    handleDiscountTypeChange,
    handleSelectDiscountChange,
    handleSubmit,
    handleAddNew,
  };
};