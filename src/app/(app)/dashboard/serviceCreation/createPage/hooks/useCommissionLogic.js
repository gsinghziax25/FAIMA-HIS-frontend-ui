"use client";
// Encapsulates all commission tab state, derived data, form logic, and submit handler.

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  useCommissionMasterQuery,
  useServiceCommissionMappingQuery,
  useServiceCommissionMappingPostMutation,
} from "@/features/api/serviceCreationApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { deriveCommissionTableData } from "../utils/mappingHelpers";
import { resolveCommissionTypeString } from "../configs/sharedHelpers";
import { buildFilteredCommissionOptions } from "../utils/serviceCreationHelpers";
import { buildCommissionMappingPayload } from "../utils/payloadBuilders";
import { showAlert } from "@/utils/sweetalert";
import { useT } from "@/lib/i18n/useT";

export const useCommissionLogic = ({
  serviceId,
  commissionId,
  commissionMappingId,
  subServiceMasterByIdData,
  localUser,
  router,
}) => {
  const t = useT("service");
  const isCommissionEditMode = false;

  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const [commissionType, setCommissionType] = useState("");

  const { data: commissionMasterData } = useCommissionMasterQuery();
  const { data: serviceCommissionMappingData } = useServiceCommissionMappingQuery();
  const [serviceCommissionMappingPostMutation, { error: mutationError }] = useServiceCommissionMappingPostMutation();

  useEffect(() => {
    if (mutationError) {
      showAlert("error", mutationError?.data?.message || t("serviceCreationB.commission.messages.mappingFailed"));
    }
  }, [mutationError, t]);

  const mappedCommissionsForCurrentService = React.useMemo(() => {
    if (!serviceId || !serviceCommissionMappingData?.data) return [];
    return serviceCommissionMappingData.data
      .filter((m) => m.subServiceId === serviceId)
      .map((m) => ({ mappingId: m.id, commissionId: m.commissionId }));
  }, [serviceId, serviceCommissionMappingData?.data]);

  const filteredCommissionOptions = React.useMemo(
    () => buildFilteredCommissionOptions(commissionMasterData, commissionType),
    [commissionMasterData, commissionType]
  );

  const tableData = React.useMemo(
    () => deriveCommissionTableData(mappedCommissionsForCurrentService, commissionMasterData),
    [mappedCommissionsForCurrentService, commissionMasterData]
  );

  useEffect(() => {
    formRef.current?.setValues({
      commissionType: "", commission: "", commissionRate: "",
      commissionAmount: "", maxCommission: "", minCommission: "",
    });
    setCommissionType("");
  }, [serviceId]);

  const handleCommissionTypeChange = useCallback((val) => {
    setCommissionType(val);
    formRef.current?.setValues({
      commission: "", commissionRate: "", commissionAmount: "",
      maxCommission: "", minCommission: "",
    });
  }, []);

  const handleSelectCommissionChange = useCallback(
    (val) => {
      if (!val) {
        formRef.current?.setValues({
          commissionRate: "", commissionAmount: "", maxCommission: "", minCommission: "",
        });
        return;
      }
      const selected = commissionMasterData?.data?.find((d) => d.id === val);
      if (!selected) return;
      const rate = Number(selected.commissionRate);
      const max = selected.maxCommissionAmount ?? "";
      const min = selected.minCommissionAmount ?? "";
      const servicePrice = subServiceMasterByIdData?.data?.price || 1000;
      const amount =
        commissionType === "percentage" ? (rate / 100) * servicePrice : rate;
      formRef.current?.setValues({
        commissionRate: rate, commissionAmount: amount,
        maxCommission: max, minCommission: min,
      });
    },
    [commissionMasterData, commissionType, subServiceMasterByIdData]
  );

  const handleSubmit = useCallback(async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationB.commission.messages.validation"));
      return;
    }
    const rawValues = formRef.current?.getValues();
    const payload = buildCommissionMappingPayload({
      rawValues,
      subServiceId: serviceId,
      user: localUser,
      isEditMode: false,
    });
    try {
      const data = await serviceCommissionMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationB.commission.messages.saveFailed"));
        router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
        return;
      }
      handleApiSuccess(t("serviceCreationB.commission.messages.saved"));
      formRef.current?.reset();
    } catch (err) {
      console.error(err);
      handleApiError(t("serviceCreationB.commission.messages.saveFailed"));
    }
  }, [
    serviceId, localUser, serviceCommissionMappingPostMutation, router, t,
  ]);

  const handleAddNew = useCallback(() => {
    formRef.current?.reset();
    setCommissionType("");
    setFormKey((prev) => prev + 1);
    router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
  }, [router, serviceId]);

  return {
    formRef, formKey,
    commissionType, filteredCommissionOptions,
    mappedCommissionsForCurrentService,
    tableData,
    isCommissionEditMode,
    subServiceName: subServiceMasterByIdData?.data?.subServiceName,
    handleCommissionTypeChange,
    handleSelectCommissionChange,
    handleSubmit,
    handleAddNew,
    commissionMasterData,
  };
};