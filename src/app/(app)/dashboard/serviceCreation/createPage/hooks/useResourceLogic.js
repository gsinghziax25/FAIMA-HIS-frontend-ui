"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  useResourceMapperQuery,
  useResourceMapperTypeQuery,
  useServiceResourceMappingPostMutation,
  useServiceResourceMappingGetQuery,
  useServiceResourceMappingBysubServiceIdQuery,
} from "@/features/api/serviceMaster";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildResourcePayload } from "../utils/payloadBuilders";
import { deriveResourceTableData } from "../utils/mappingHelpers";
import { useT } from "@/lib/i18n/useT";

export const useResourceLogic = ({ serviceId, localUser, ServiceId }) => {
  const t = useT("service");
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const [selectedResourceType, setSelectedResourceType] = useState(null);

  const { data: resourceMapperData } = useResourceMapperQuery();
  const { data: resourceMapperTypeData } = useResourceMapperTypeQuery();
  const { data: serviceResourceMappingData } = useServiceResourceMappingGetQuery();
  const {data: serviceResourceByServiceIdData} = useServiceResourceMappingBysubServiceIdQuery({ subServiceId: serviceId });
  const [serviceResourceMappingPostMutation] = useServiceResourceMappingPostMutation();


  const resourceOptions = React.useMemo(() => {
    if (!selectedResourceType) return [];

    return (
      resourceMapperData?.data
        ?.filter(
          (item) => item.resourceTypeId === selectedResourceType
        )
        ?.map((item) => ({
          label: item.resourceName,
          value: item.id,
        })) || []
    );
  }, [resourceMapperData, selectedResourceType]);

  const resourceTypeOptions = React.useMemo(
    () => resourceMapperTypeData?.data.map((item) => ({
      label: item.resourceTypeName,
      value: item.id,
    })) || [],
    [resourceMapperTypeData]
  );

  const tableData = React.useMemo(
    () => deriveResourceTableData(serviceResourceMappingData, resourceMapperData, resourceMapperTypeData, serviceResourceByServiceIdData),
    [serviceResourceMappingData, resourceMapperData, resourceMapperTypeData, serviceResourceByServiceIdData, serviceResourceByServiceIdData]
  );

  const handleResourceTypeChange = useCallback((value) => {
    setSelectedResourceType(value);

    // reset resource name field when type changes
    formRef.current?.setValues({
      resourceName: "",
    });
  }, []);

  const handleSubmit = useCallback(async () => {
    const valid = await formRef.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationB.resource.messages.validation"));
      return;
    }
    const rawData = formRef.current?.getValues();
    const selectedResourceTypeObj = resourceTypeOptions.find(
      (item) => item.value === rawData.resourceType
    );
    const payload = buildResourcePayload({
      rawData: {
        ...rawData,
        resourceType: selectedResourceTypeObj?.label || "",
      },
      user: localUser,
      subServiceId: serviceId,
      ServiceId,
    });
    delete payload.age;
    try {
      const data = await serviceResourceMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationB.resource.messages.saveFailed"));
        return;
      }
      handleApiSuccess(t("serviceCreationB.resource.messages.saved"));
      formRef.current?.reset();
    } catch (error) {
      console.error(error);
      handleApiError(t("serviceCreationB.resource.messages.saveFailed"));
    }
  }, [serviceId, localUser, serviceResourceMappingPostMutation, t]);

  return {
    formRef, formKey, resourceTypeOptions,
    resourceOptions, handleResourceTypeChange,
    tableData,
    handleSubmit,
  };
};