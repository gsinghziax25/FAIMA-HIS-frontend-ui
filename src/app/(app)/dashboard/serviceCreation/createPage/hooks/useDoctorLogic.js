"use client";
// Encapsulates all doctor tab state, derived data, form logic, and submit handlers.

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  useDoctorsQuery,
  useDoctorAvailabilityMasterMutation,
  useDoctorAvailabilityMasterGetQuery,
  useDoctorAvailabilityMasterByIdQuery,
  useDoctorAvailabilityMasterPutMutation,
  useSetDoctorAvailabilityMutation,
  useDoctorBySubServiceIdQuery,
  useDoctorAvailabilityBySubServiceQuery,
} from "@/features/api/doctorApi";
import {
  useCommissionMasterQuery,
  useServiceCommissionMappingQuery,
  useServiceCommissionProviderMappingPostMutation,
  useServiceCommissionProviderMappingQuery,
  useServiceProviderDiscountMappingPostMutation,
  useGetServiceProviderDiscountMappingListQuery,
  useServiceCommissionMappingBySubServiceIdQuery,
  useServiceDiscountMappingBySubServiceIdQuery,
  useGetServiceProviderDiscountMappingBySubServiceIdQuery,
  useGetServiceProviderCommissionMappingBySubServiceIdQuery,
} from "@/features/api/serviceCreationApi";
import { useDiscountQuery, useServiceDiscountMappingQuery } from "@/features/api/discountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildDoctorAvailabilityPayload,
  buildProviderCommissionPayload,
  buildProviderDiscountPayload,
} from "../utils/payloadBuilders";
import {
  deriveCommissionTableData,
  deriveProviderDiscountTableData,
  deriveProviderCommissionTableData,
  deriveDoctorAvailabilityBySubService,
} from "../utils/mappingHelpers";
import { buildFilteredCommissionOptions, buildFilteredDiscountOptions } from "../utils/serviceCreationHelpers";
import { showAlert } from "@/utils/sweetalert";
import { useProviderBySpecialityQuery } from "@/features/api/appointmentApi";
import { useT } from "@/lib/i18n/useT";

export const useDoctorLogic = ({
  serviceId,
  editDoctorConfigId,
  subServiceMasterByIdData,
  localUser,
  router,
  editAvailabilityById,
  resolvedSpecialityId,
}) => {
  const t = useT("service");
  const isDoctorConfigEditMode = Boolean(editDoctorConfigId);

  const form5Ref = useRef(null);  // Doctor availability form
  const form6Ref = useRef(null);  // Doctor commission form
  const form7Ref = useRef(null);  // Doctor discount form

  const [doctorConfigFormKey, setDoctorConfigFormKey] = useState(0);
  const [form6Key, setForm6Key] = useState(0);
  const [form7Key, setForm7Key] = useState(0);
  const [selectDoctor, setSelectDoctor] = useState(null);
  const [commissionType, setCommissionType] = useState("");
  const [discountType, setDiscountType] = useState("");

  const commissionLimitsRef = useRef({ rate: 0, amount: 0, max: 0, min: 0 });
  const discountLimitsRef = useRef({ discountRate: 0, discountAmount: 0 });

  const { data: doctorsData } = useDoctorsQuery();
  const { data: doctorBySpeciality, isLoading, error } = useProviderBySpecialityQuery(resolvedSpecialityId)
  const { data: doctorBySubService, refetch: refetchDoctorBySubService } = useDoctorBySubServiceIdQuery({ subServiceId: serviceId }, { skip: !serviceId });

  const { data: docAvailabilityBySubService, isLoading: isDocAvailabilityLoading } = useDoctorAvailabilityBySubServiceQuery(serviceId, { skip: !serviceId })
  

  const { data: doctorAvailabilityMasterByIdData } = useDoctorAvailabilityMasterByIdQuery(
    { editDoctorConfigId },
    { skip: !editDoctorConfigId || !editAvailabilityById }
  );
  const { data: commissionMasterData } = useCommissionMasterQuery();
  const { data: discountMasterData } = useDiscountQuery();
  const { data: serviceCommissionMappingData } = useServiceCommissionMappingQuery();
  const { data: serviceDiscountMappingData } = useServiceDiscountMappingQuery();
  const { data: serviceCommissionProviderMappingData } = useServiceCommissionProviderMappingQuery();
  const { data: serviceProviderDiscountMapping } = useGetServiceProviderDiscountMappingListQuery();
  const { data: serviceCommissionMappingBySubServiceId } = useServiceCommissionMappingBySubServiceIdQuery({ subServiceId: serviceId }, { skip: !serviceId });
  const { data: serviceDiscountMappingBySubServiceId } = useServiceDiscountMappingBySubServiceIdQuery({ subServiceId: serviceId }, { skip: !serviceId });
  const { data: serviceProviderDiscountMappingBySubServiceId } = useGetServiceProviderDiscountMappingBySubServiceIdQuery({ subServiceId: serviceId }, { skip: !serviceId });
  const { data: serviceProviderCommissionMappingBySubServiceId } = useGetServiceProviderCommissionMappingBySubServiceIdQuery({ subServiceId: serviceId }, { skip: !serviceId });

  const [doctorAvailabilityMasterPutMutation] = useDoctorAvailabilityMasterPutMutation();
  const [addProviderAvailability] = useSetDoctorAvailabilityMutation();
  const [serviceCommissionProviderMappingPostMutation, { error: serviceCommissionProviderMappingError }] = useServiceCommissionProviderMappingPostMutation();
  const [serviceProviderDiscountMappingPostMutation, { error: serviceProviderDiscountMappingError }] = useServiceProviderDiscountMappingPostMutation();

  useEffect(() => {
    if (serviceCommissionProviderMappingError) {
      showAlert(
        "error",
        serviceCommissionProviderMappingError?.data?.message ||
          t("serviceCreationA.doctor.messages.mapCommissionFailed")
      );
    }
  }, [serviceCommissionProviderMappingError, t]);

  useEffect(() => {
    if (serviceProviderDiscountMappingError) {
      showAlert(
        "error",
        serviceProviderDiscountMappingError?.data?.message ||
          t("serviceCreationA.doctor.messages.mapDiscountFailed")
      );
    }
  }, [serviceProviderDiscountMappingError, t]);

  // Derived Options
  const doctorsOptions = React.useMemo(
    () => doctorsData?.data?.map((item) => ({ label: item.providerName, value: item.id })) || [],
    [doctorsData]
  );

  const doctorBySpecialityOptions = React.useMemo(
    () =>
      doctorBySpeciality?.map((item) => ({
        label: item.providerName,
        value: item.id,
      })) || [],
    [doctorBySpeciality]
  );

  const doctorAvailabilityList = deriveDoctorAvailabilityBySubService(
    docAvailabilityBySubService
  );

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

  const filteredDiscountOptions = React.useMemo(
    () => buildFilteredDiscountOptions(discountMasterData, discountType),
    [discountMasterData, discountType]
  );


  // Service mapped Commission Options
  const serviceCommissionOptions = React.useMemo(() => {
    const data = serviceCommissionMappingBySubServiceId || [];

    return data.map((item) => ({
      label:
        item.commission?.commissionDisplayName ||
        item.commission?.commissionName,
      value: item.id, // mapping id
      commissionId: item.commissionId,
      commission: item.commission,
    }));
  }, [serviceCommissionMappingBySubServiceId]);

  // Service mapped Discount Options
  const serviceDiscountOptions = React.useMemo(() => {
    const data = serviceDiscountMappingBySubServiceId || [];
    return data.map((item) => ({
      label:
        item.discount?.discountDisplayName ||
        item.discount?.discountName,
      value: item.id, // mapping id
      discountId: item.discountId,
      discount: item.discount,
    }));
  }, [serviceDiscountMappingBySubServiceId]);


  const handleServiceCommissionChange = useCallback(
    (mappingId) => {

      const selectedMapping =
        serviceCommissionMappingBySubServiceId?.find(
          (item) => item.id === mappingId
        );

      console.log("Selected Service Commission Mapping ID:", selectedMapping);

      if (!selectedMapping?.commission) return;

      const commission = selectedMapping.commission;

      // update limits
      commissionLimitsRef.current = {
        rate: commission.commissionRate || 0,
        amount: commission.commissionValue || 0,
        max: commission.maxCommissionAmount || 0,
      };

      // auto fill form
      form6Ref.current?.setValues({
        commissionRate: commission.commissionRate || 0,
        commissionValue: commission.commissionValue || 0,
        maxCommissionAmount: commission.maxCommissionAmount || 0,
        minCommissionAmount: commission.minCommissionAmount || 0,
      });
    },
    [serviceCommissionMappingBySubServiceId]
  );

  const handleServiceDiscountChange = useCallback(
    (mappingId) => {
      const selectedDiscount =
        serviceDiscountMappingBySubServiceId?.find(
          (item) => item.id === mappingId
        );

      if (!selectedDiscount?.discount) return;

      const discount = selectedDiscount.discount;

      const discountRate = Number(discount.discountRate || 0);

      // Example calculation
      const discountAmount =
        discount.discountType === 0
          ? discount.maxDiscountAmount || 0
          : discountRate;

      discountLimitsRef.current = {
        discountRate,
        discountAmount,
      };

      form7Ref.current?.setValues({
        servicediscountMappingId: selectedDiscount.id,
        discountRate,
        discountAmount,
      });
    },
    [serviceDiscountMappingBySubServiceId]
  );


  const doctorBySubServiceOptions = React.useMemo(() => {
    if (!doctorBySubService?.data) return [];
    return doctorBySubService.data.map((item) => ({ label: item.providerName, value: item.id }));
  }, [doctorBySubService?.data]);


  const commissionTableData = React.useMemo(
    () => deriveCommissionTableData(mappedCommissionsForCurrentService, commissionMasterData),
    [mappedCommissionsForCurrentService, commissionMasterData]
  );

  const providerDiscountTableData = React.useMemo(
    () => deriveProviderDiscountTableData(serviceProviderDiscountMappingBySubServiceId),
    [serviceProviderDiscountMappingBySubServiceId]
  );

  const providerCommissionTableData = React.useMemo(
    () => deriveProviderCommissionTableData(serviceProviderCommissionMappingBySubServiceId),
    [serviceProviderCommissionMappingBySubServiceId]
  );

  // Edit mode effects
  useEffect(() => {
    if (!isDoctorConfigEditMode) {
      setSelectDoctor(null);
      return;
    }
    if (!doctorAvailabilityMasterByIdData?.data) return;
    setSelectDoctor(doctorAvailabilityMasterByIdData.data.providerId);
  }, [isDoctorConfigEditMode, doctorAvailabilityMasterByIdData]);

  useEffect(() => {
    if (!isDoctorConfigEditMode) {
      setSelectDoctor(null);
      setDoctorConfigFormKey((prev) => prev + 1);
    }
  }, [isDoctorConfigEditMode]);

  // Submit handlers
  const handleTab5Submit = useCallback(async () => {
    const valid = await form5Ref.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationA.doctor.messages.fillRequiredAppointment"));
      return;
    }
    if (!selectDoctor) {
      handleApiError(t("serviceCreationA.doctor.messages.selectDoctor"));
      return;
    }
    const rawValues = form5Ref.current?.getValues();
    const start = new Date(rawValues.startTime);
    const end = new Date(rawValues.endTime);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    if (endMinutes <= startMinutes) {
      handleApiError(t("serviceCreationA.doctor.messages.endAfterStart"));
      return;
    }
    try {
      const payload = buildDoctorAvailabilityPayload({
        rawValues,
        subServiceId: serviceId,
        user: localUser,
        isEditMode: isDoctorConfigEditMode,
        editId: editDoctorConfigId,
        providerId: selectDoctor,
      });
      const data = isDoctorConfigEditMode
        ? await doctorAvailabilityMasterPutMutation({ payload })
        : await addProviderAvailability({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationA.doctor.messages.availabilitySaveFailed"));
        router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
        return;
      }
      handleApiSuccess(t("serviceCreationA.doctor.messages.availabilitySaved"));
      form5Ref.current?.reset();
      refetchDoctorBySubService();
      if (!isDoctorConfigEditMode) {
        router.push(
          `/dashboard/serviceCreation/createPage?serviceId=${serviceId}&editDoctorConfigId=${data?.data?.id}`
        );
      } else {
        router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
      }
    } catch (err) {
      console.error(err);
      handleApiError(t("serviceCreationA.doctor.messages.appointmentSaveFailed"));
    }
  }, [
    selectDoctor, serviceId, localUser, isDoctorConfigEditMode, editDoctorConfigId,
    doctorAvailabilityMasterPutMutation, addProviderAvailability, router, t,
  ]);

  const handleTab6Submit = useCallback(async () => {
    const valid = await form6Ref.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationA.doctor.messages.fillRequiredCommission"));
      return;
    }
    const rawData = form6Ref.current?.getValues();
    const serviceCommissionMappingId = rawData.serviceCommissionMappingId;
    if (!serviceCommissionMappingId) {
      handleApiError(t("serviceCreationA.doctor.messages.noCommissionMapping"));
      return;
    }
    const payload = buildProviderCommissionPayload({
      rawData, user: localUser, subServiceId: serviceId, providerId: selectDoctor,
    });
    try {
      const data = await serviceCommissionProviderMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationA.doctor.messages.commissionSaveFailed"));
        return;
      }
      handleApiSuccess(t("serviceCreationA.doctor.messages.commissionSaved"));
      form6Ref.current?.reset();
      router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
    } catch (error) {
      console.error(error);
      handleApiError(t("serviceCreationA.doctor.messages.commissionSaveFailed"));
    }
  }, [selectDoctor, serviceId, localUser, serviceCommissionProviderMappingPostMutation, router, t]);

  const handleTab7Submit = useCallback(async () => {
    const valid = await form7Ref.current?.validate();
    if (!valid) {
      handleApiError(t("serviceCreationA.doctor.messages.fillRequiredDiscount"));
      return;
    }
    const rawData = form7Ref.current?.getValues();
    console.log("Raw Data from form7:", rawData);
    const servicediscountMappingId = rawData.servicediscountMappingId;
    if (!servicediscountMappingId) {
      handleApiError(t("serviceCreationA.doctor.messages.noDiscountMapping"));
      return;
    }
    const payload = buildProviderDiscountPayload({
      rawData, user: localUser, subServiceId: serviceId,
      servicediscountMappingId,
    });
    delete payload.isLocked;
    try {
      const data = await serviceProviderDiscountMappingPostMutation({ payload });
      if (data?.error) {
        handleApiError(t("serviceCreationA.doctor.messages.discountSaveFailed"));
        return;
      }
      handleApiSuccess(t("serviceCreationA.doctor.messages.discountSaved"));
      form7Ref.current?.reset();
      router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
    } catch (error) {
      console.error(error);
      handleApiError(t("serviceCreationA.doctor.messages.discountSaveFailed"));
    }
  }, [selectDoctor, serviceId, localUser, serviceProviderDiscountMappingPostMutation, router, t]);


  const handleAddDoctor = useCallback(() => {
    setSelectDoctor(null);
    setDoctorConfigFormKey((prev) => prev + 1);
    router.push(`/dashboard/serviceCreation/createPage?serviceId=${serviceId}`);
  }, [router, serviceId]);

  return {
    form5Ref, form6Ref, form7Ref,
    doctorConfigFormKey, form6Key, form7Key,
    selectDoctor, setSelectDoctor,
    commissionLimitsRef, discountLimitsRef,
    filteredCommissionOptions, filteredDiscountOptions,
    serviceCommissionOptions, serviceDiscountOptions,
    doctorsOptions,
    doctorBySubServiceOptions,
    commissionTableData, providerDiscountTableData,
    providerCommissionTableData,
    isDoctorConfigEditMode,
    doctorAvailabilityMasterByIdData,
    doctorsData,
    subServiceMasterByIdData,
    handleTab5Submit, handleTab6Submit, handleTab7Submit,
    handleAddDoctor,
    handleServiceCommissionChange,
    handleServiceDiscountChange,
    doctorBySpecialityOptions,
    doctorAvailabilityList,
  };
};