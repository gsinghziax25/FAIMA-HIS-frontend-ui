"use client";
import React, { useRef, useState, useCallback } from "react";
import {
  useLocationProviderSpecialityMappingPostMutation,
  useLocationProviderSpecialityMappingFilterQuery,
} from "@/features/api/locationApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildLocationPayload } from "../utils/payloadBuilders";
import { deriveLocationTableData1 } from "../utils/mappingHelpers";
import { useLocationList } from "@/hooks/useAsyncOptions/useLocationList";
import { useT } from "@/lib/i18n/useT";

export const useLocationLogic = ({
  serviceId,
  resolvedSpecialityId,
  localUser,
  router,
}) => {
  const t = useT("service");
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const { data: doctorsData } = useDoctorsQuery();
  const [locationProviderSpecialityMappingPostMutation] = useLocationProviderSpecialityMappingPostMutation();
  const locationAsyncOptions = useLocationList();

  const { data: locationBySpeciality } = useLocationProviderSpecialityMappingFilterQuery({
    specialityId: resolvedSpecialityId,
  }, { skip: !resolvedSpecialityId });

  const tableDataBySpeciality = React.useMemo(
    () => deriveLocationTableData1(locationBySpeciality),
    [locationBySpeciality]
  );

  function handleDocotorChange(selectedDoctorId, docInfo) {
    formRef.current?.setValues({ providerTypeId: docInfo?.providerTypeId || "" });
  }

  const handleSubmit = useCallback(async () => {
    const rawData = formRef.current?.getValues();
    console.log("Form Raw Data:", rawData);
    const valid = await formRef.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationB.location.messages.validation"));
      return;
    }
    const selectedDoctor = doctorsData?.data?.find((d) => d.id === rawData?.doctor);
    if (!selectedDoctor) {
      handleApiError(t("serviceCreationB.location.messages.invalidDoctor"));
      return;
    }
    const providerTypeId = selectedDoctor?.providerTypeId;
    if (!providerTypeId) {
      handleApiError(t("serviceCreationB.location.messages.noProviderType"));
      return;
    }
    const payload = buildLocationPayload({ rawData, user: localUser, providerTypeId, resolvedSpecialityId });
    try {
      const data = await locationProviderSpecialityMappingPostMutation(payload);
      if (data?.error) {
        handleApiError(t("serviceCreationB.location.messages.saveFailed"));
        return;
      }
      handleApiSuccess(t("serviceCreationB.location.messages.saved"));
      formRef.current?.reset();
    } catch (error) {
      console.error("handleTab8Submit error:", error);
      handleApiError(t("serviceCreationB.location.messages.saveFailed"));
    }
  }, [doctorsData, localUser, resolvedSpecialityId, locationProviderSpecialityMappingPostMutation, t]);

  return {
    formRef, formKey,
    handleSubmit,
    locationAsyncOptions, handleDocotorChange,
    tableDataBySpeciality,
  };
};