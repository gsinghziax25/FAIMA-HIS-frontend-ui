"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { useTaxQuery } from "@/features/api/taxApi";
import {
  useServiceTaxMappingPostMutation,
  useServiceTaxMappingQuery,
} from "@/features/api/serviceCreationApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildTaxPayload } from "../utils/payloadBuilders";
import { useT } from "@/lib/i18n/useT";

export const useTaxLogic = ({ serviceId, subServiceMasterByIdData, localUser }) => {
  const t = useT("service");
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const [matchedTaxes, setMatchedTaxes] = useState([]);

  const { data: taxData } = useTaxQuery();
  const { data: taxMappingData } = useServiceTaxMappingQuery();
  const [serviceTaxMappingPostMutation] = useServiceTaxMappingPostMutation();

  const taxOptions = React.useMemo(
    () => taxData?.data?.map((item) => ({ label: item.taxDisplayName, value: item.id })) || [],
    [taxData]
  );

  // Derive matched taxes for current sub-service's parent service
  useEffect(() => {
    const allTaxMappingData = taxMappingData?.data || [];
    const allTaxData = taxData?.data || [];
    const parentServiceId = subServiceMasterByIdData?.data?.serviceId;
    if (!parentServiceId) return;
    const filteredMappings = allTaxMappingData.filter((item) => item.serviceId === parentServiceId);
    const taxIds = filteredMappings.map((item) => item.taxId);
    const matchedTaxData = allTaxData.filter((tax) => taxIds.includes(tax.id));
    setMatchedTaxes(matchedTaxData);
  }, [taxMappingData, taxData, subServiceMasterByIdData]);

  const matchTaxes = React.useMemo(() => {
    const allTaxMappingData = taxMappingData?.data || [];
    const allTaxData = taxData?.data || [];

    if (!serviceId) return [];

    const taxIds = allTaxMappingData
      .filter((item) => item.subServiceId === serviceId)
      .map((item) => item.taxId);

    return allTaxData.filter((tax) => taxIds.includes(tax.id));
  }, [taxMappingData, taxData, serviceId]);

  const tableData = React.useMemo(() => {
    if (!matchTaxes?.length) return [];
    return matchTaxes.map((tax) => ({
      id: tax.id,
      taxName: tax.taxName,
      taxDisplayName: tax.taxDisplayName,
      taxRate: tax.taxRate,
    }));
  }, [matchTaxes]);

  const handleTaxChange = useCallback((value) => {
    if (!value) {
      formRef.current?.setValues({ taxRate: "" });
      setFormKey((prev) => prev + 1);
      return;
    }
    const tax = taxData?.data?.find((option) => option.id === value);
    formRef.current?.setValues({ taxRate: tax?.taxRate });
  }, [taxData]);

  const handleSubmit = useCallback(async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationB.tax.messages.validation"));
      return;
    }
    const rawData = formRef.current?.getValues();
    // const parentServiceId = subServiceMasterByIdData?.data?.serviceId;
    // if (!parentServiceId) {
    //   handleApiError({ en: "Parent service ID not found. Please check service configuration." });
    //   return;
    // }
    const payload = buildTaxPayload({ rawData, user: localUser, serviceId });
    try {
      const data = await serviceTaxMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationB.tax.messages.saveFailed"));
        return;
      }
      handleApiSuccess(t("serviceCreationB.tax.messages.saved"));
      formRef.current?.reset();
    } catch (error) {
      console.error("Tax mapping error:", error);
      handleApiError(t("serviceCreationB.tax.messages.saveFailed"));
    }
  }, [subServiceMasterByIdData, localUser, serviceTaxMappingPostMutation, t]);

  return {
    formRef, formKey,
    taxOptions, tableData,
    handleTaxChange, handleSubmit,
  };
};