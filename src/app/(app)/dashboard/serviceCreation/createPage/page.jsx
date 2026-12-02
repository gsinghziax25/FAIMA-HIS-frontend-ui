"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FormMaster from "@/components/formbuilder/FormMaster";
import {
  handleApiError,
  handleApiSuccess,
  showValidationError,
} from "@/utils/alertServices";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { FiChevronRight } from "react-icons/fi";

// API hooks — only those needed at the parent level
import {
  useSubServicePostMutation,
  useSubServicePUTMutation,
  useSubServiceMasterByIdQuery,
  useSpecialityMasterQuery,
  useServiceMasterQuery,
} from "@/features/api/serviceMaster";
import { useDoctorBySubServiceIdQuery } from "@/features/api/doctorApi";

// Modular tab components
import DiscountTab from "./components/DiscountTab";
import CommissionTab from "./components/CommissionTab";
import DoctorTab from "./components/DoctorTab";
import LocationTab from "./components/LocationTab";
import ResourceTab from "./components/ResourceTab";
import TaxTab from "./components/TaxTab";
import InventoryTab from "./components/InventoryTab";

// Utilities
import {
  getSpecialityInfo,
  resolveSpecialityId,
} from "./utils/serviceCreationHelpers";
import { buildServicePayload } from "./utils/payloadBuilders";
import { IS_ACTIVE_OPTIONS } from "./configs/sharedFields";
import BackButton from "@/components/layout/BackButton";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

const ServiceCreationPage = () => {
  const t = useT("service");
  const { direction } = useDirection();
  const router = useRouter();
  const searchParams = useSearchParams();

  // ─── URL Params ──
  const id = searchParams.get("serviceId");
  const discountId = searchParams.get("discountId");
  const commissionId = searchParams.get("commissionId");
  const discountMappingId = searchParams.get("discountMappingId");
  const commissionMappingId = searchParams.get("commissionMappingId");
  const editDoctorConfigId = searchParams.get("editDoctorConfigId");
  const isEditMode = Boolean(id);

  // ─── User Context ───
  const localUser = useMemo(() => {
    const raw = localStorage.getItem("hisuser");
    return raw ? JSON.parse(raw)?.userData?.user : null;
  }, []);

  // ─── API Queries (parent-level shared data) ──────
  const [subServicePostMutation] = useSubServicePostMutation();
  const [subServicePUTMutation] = useSubServicePUTMutation();
  const { data: serviceMasterData } = useServiceMasterQuery({
    pageNumber: 1,
    pageSize: 100,
  });
  const { data: specialityMasterData } = useSpecialityMasterQuery({
    pageNumber: 1,
    pageSize: 50,
  });
  const { data: subServiceMasterByIdData } = useSubServiceMasterByIdQuery(
    { id },
    { skip: !id }
  );

  const { data: doctorBySubService } = useDoctorBySubServiceIdQuery(
    { subServiceId: id },
    { skip: !id }
  );

  // ─── Derived Shared State ────
  const [selectedSpeciality, setSelectedSpeciality] = useState(null);

  const resolvedSpecialityId = useMemo(
    () =>
      resolveSpecialityId(subServiceMasterByIdData?.data, serviceMasterData),
    [subServiceMasterByIdData, serviceMasterData]
  );

  const getSpeciality = getSpecialityInfo(
    subServiceMasterByIdData?.data,
    serviceMasterData
  );

  useEffect(() => {
    if (isEditMode && resolvedSpecialityId) {
      setSelectedSpeciality(resolvedSpecialityId);
    }
  }, [isEditMode, resolvedSpecialityId]);

  // Guard: redirect if service not found in edit mode
  useEffect(() => {
    if (isEditMode && subServiceMasterByIdData === undefined) return;
    if (isEditMode && !subServiceMasterByIdData) {
      router.push("/dashboard/serviceCreation");
    }
  }, [isEditMode, subServiceMasterByIdData, router]);

  // ─── Service Config Form (Tab 1) ──
  const form1Ref = useRef(null);
  const [form1Key, setForm1Key] = useState(0);

  const serviceTypeOptions = useMemo(() => {
    if (!serviceMasterData?.data) return [];
    if (!selectedSpeciality) {
      return serviceMasterData?.data
        ?.filter((t) => t.isActive === true)
        ?.map((item) => ({
          label: item.serviceName,
          value: item.id,
          specialityId: item.specialityId,
        }));
    }
    return serviceMasterData.data
      .filter((item) => item.specialityId === selectedSpeciality)
      .map((item) => ({
        label: item.serviceName,
        value: item.id,
        specialityId: item.specialityId,
      }));
  }, [serviceMasterData, selectedSpeciality]);

  const specialityTypeOptions = useMemo(
    () =>
      specialityMasterData?.data
        ?.filter((t) => t.isActive === true)
        ?.map((item) => ({
          label: item.specialityName,
          value: item.id,
          disabled: !item.isActive,
        })) || [],
    [specialityMasterData]
  );

  const doctorBySubServiceOptions = React.useMemo(() => {
    if (!doctorBySubService?.data) return [];
    return (
      doctorBySubService.data.map((item) => ({
        label: item.providerName,
        value: item.id,
        providerTypeId: item.providerTypeId,
      })) || []
    );
  }, [doctorBySubService?.data, id]);

  const serviceFields = [
    {
      name: "subServiceCode",
      label: t("serviceCreationA.form.serviceCode"),
      type: "text",
      required: true,
      placeholder: t("serviceCreationA.form.serviceCodePlaceholder"),
      gridCols: 1,
    },
    {
      name: "subServiceName",
      label: t("serviceCreationA.form.serviceName"),
      type: "text",
      required: true,
      placeholder: t("serviceCreationA.form.serviceNamePlaceholder"),
      gridCols: 1,
    },
    {
      name: "estimatedDurationMin",
      label: t("serviceCreationA.form.duration"),
      type: "number",
      placeholder: t("serviceCreationA.form.durationPlaceholder"),
      gridCols: 1,
    },
    {
      name: "price",
      label: t("serviceCreationA.form.price"),
      type: "number",
      placeholder: t("serviceCreationA.form.pricePlaceholder"),
      gridCols: 1,
    },
    {
      name: "speciality",
      label: t("serviceCreationA.form.speciality"),
      type: "select",
      required: true,
      gridCols: 1,
      options: specialityTypeOptions,
      onChange: (val) => {
        setSelectedSpeciality(val);
        form1Ref.current?.setValues({ serviceId: "" });
      },
    },
    {
      name: "serviceId",
      label: t("serviceCreationA.form.serviceType"),
      type: "select",
      required: true,
      gridCols: 1,
      options: serviceTypeOptions,
    },
    {
      name: "isActive",
      label: t("serviceCreationA.form.serviceActive"),
      options: IS_ACTIVE_OPTIONS.map((o) => ({
        ...o,
        label: t(`common.${o.value}`, { defaultValue: o.label }),
      })),
      type: "radio",
      gridCols: 1,
      defaultValue: "yes",
    },
    {
      name: "description",
      label: t("serviceCreationA.form.description"),
      type: "textarea",
      required: true,
      placeholder: t("serviceCreationA.form.descriptionPlaceholder"),
      gridCols: 3,
    },
  ];

  // const handleTab1Submit = async () => {
  //   const valid = await form1Ref.current?.validate();
  //   if (!valid) {
  //     showValidationError({
  //       en: "Please fill all required fields in Service Created",
  //       ar: "يرجى ملء جميع الحقول المطلوبة في إنشاء الخدمة",
  //     });
  //     return;
  //   }
  //   const rawValues = form1Ref.current?.getValues();
  //   const payload = buildServicePayload({
  //     rawValues,
  //     user: localUser,
  //     isEditMode,
  //     existingId: subServiceMasterByIdData?.data?.id,
  //   });
  //   delete payload.age;
  //   try {
  //     const data = isEditMode
  //       ? await subServicePUTMutation({ payload }).unwrap()
  //       : await subServicePostMutation({ payload }).unwrap()
  //     if (data?.error) {
  //       handleApiError({ en: "Service Save Failed!" });
  //       return;
  //     }
  //     handleApiSuccess({
  //       en: isEditMode ? "Service Updated!" : "Service Created!",
  //     });
  //     if (isEditMode) {
  //       router.push("/dashboard/serviceCreation");
  //     } else {
  //       router.push(
  //         `/dashboard/serviceCreation/createPage?serviceId=${data?.data?.id}`
  //       );
  //     }
  //     form1Ref.current?.reset();
  //   } catch (err) {
  //     console.error(err);
  //     handleApiError({ en: "Service Save Failed!" });
  //   }
  // };

  const handleTab1Submit = async () => {
    const valid = await form1Ref.current?.validate();

    if (!valid) {
      showValidationError(t("serviceCreationA.messages.fillRequired"));
      return;
    }

    const rawValues = form1Ref.current?.getValues();

    const payload = buildServicePayload({
      rawValues,
      user: localUser,
      isEditMode,
      existingId: subServiceMasterByIdData?.data?.id,
    });

    delete payload.age;

    try {
      const data = isEditMode
        ? await subServicePUTMutation({ payload }).unwrap()
        : await subServicePostMutation({ payload }).unwrap();

      console.log("Create/Update response:", data);
      console.log("Created SubService ID:", data?.data?.id);

      if (!data?.success) {
        handleApiError(t("serviceCreationA.messages.saveFailed"));
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("serviceCreationA.messages.updated")
          : t("serviceCreationA.messages.created")
      );

      if (isEditMode) {
        router.push("/dashboard/serviceCreation");
      } else {
        const newSubServiceId = data?.data?.id;

        if (!newSubServiceId) {
          console.error("SubService ID missing from API response:", data);
          handleApiError(t("serviceCreationA.messages.idMissing"));
          return;
        }

        router.push(`/dashboard/serviceCreation`);
      }

      form1Ref.current?.reset();
    } catch (err) {
      console.error("Service Save Error:", err);

      handleApiError(t("serviceCreationA.messages.saveFailed"));
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex gap-3 mb-6 items-center">
        <BackButton />
        <div className="">
          <h1 className="text-3xl font-bold text-neutral-700 ">
            {isEditMode
              ? t("serviceCreationA.create.updateTitle")
              : t("serviceCreationA.create.createTitle")}
          </h1>
          <p className="text-sm text-neutral-500">
            {isEditMode
              ? t("serviceCreationA.create.updateDescription")
              : t("serviceCreationA.create.createDescription")}
          </p>
        </div>
      </div>

      <Tabs defaultValue="config" className="w-full" dir={direction}>
        <TabsList>
          <TabsTrigger value="config" className="text-lg">
            {t("serviceCreationA.tabs.config")}
          </TabsTrigger>
          {isEditMode && (
            <>
              <TabsTrigger value="discount" className="text-lg">
                {t("serviceCreationA.tabs.discount")}
              </TabsTrigger>
              <TabsTrigger value="commission" className="text-lg">
                {t("serviceCreationA.tabs.commission")}
              </TabsTrigger>
              <TabsTrigger value="appointment" className="text-lg">
                {t("serviceCreationA.tabs.doctor")}
              </TabsTrigger>
              <TabsTrigger value="location" className="text-lg">
                {t("serviceCreationA.tabs.location")}
              </TabsTrigger>
              <TabsTrigger value="resources" className="text-lg">
                {t("serviceCreationA.tabs.resource")}
              </TabsTrigger>
              <TabsTrigger value="tax" className="text-lg">
                {t("serviceCreationA.tabs.tax")}
              </TabsTrigger>
              <TabsTrigger value="inventory" className="text-lg">
                {t("serviceCreationA.tabs.consumables")}
              </TabsTrigger>
            </>
          )}
        </TabsList>

        {/* ── Service Config Tab ─── */}
        <TabsContent value="config" className="mt-6 space-y-10">
          <Card className="pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2 text-primary font-medium">
                  <span className="font-semibold">
                    {t("serviceCreationA.create.detailsTitle")}
                  </span>
                  {isEditMode && (
                    <>
                      <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                      <span>{t("serviceCreationA.breadcrumb.service")}</span>
                      <FiChevronRight className="text-gray-400 rtl:rotate-180" />
                      <span className="text-(--primary-red) capitalize">
                        {subServiceMasterByIdData?.data?.subServiceName}
                      </span>
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  {t("serviceCreationA.create.detailsDescription")}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                ref={form1Ref}
                key={form1Key}
                fields={serviceFields}
                title=""
                onSubmit={handleTab1Submit}
                initialValues={
                  isEditMode && subServiceMasterByIdData
                    ? {
                        subServiceName:
                          subServiceMasterByIdData?.data?.subServiceName,
                        subServiceCode:
                          subServiceMasterByIdData?.data?.subServiceCode,
                        estimatedDurationMin:
                          subServiceMasterByIdData?.data?.estimatedDurationMin,
                        price: subServiceMasterByIdData?.data?.price,
                        description:
                          subServiceMasterByIdData?.data?.description,
                        isActive: subServiceMasterByIdData.data.isActive
                          ? "yes"
                          : "no",
                        serviceId: subServiceMasterByIdData?.data?.serviceId,
                        speciality: resolvedSpecialityId,
                      }
                    : undefined
                }
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => form1Ref.current?.reset()}
                      >
                        {t("common.reset")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/serviceCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("serviceCreationA.create.updateButton")
                        : t("serviceCreationA.create.createButton")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Discount Tab ─── */}
        <TabsContent value="discount" className="mt-6">
          <DiscountTab
            serviceId={id}
            discountId={discountId}
            discountMappingId={discountMappingId}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
          />
        </TabsContent>

        {/* ── Commission Tab ─── */}
        <TabsContent value="commission" className="mt-6">
          <CommissionTab
            serviceId={id}
            commissionId={commissionId}
            commissionMappingId={commissionMappingId}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
          />
        </TabsContent>

        {/* ── Doctor Tab ─── */}
        <TabsContent value="appointment" className="mt-6">
          <DoctorTab
            serviceId={id}
            editDoctorConfigId={editDoctorConfigId}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
            resolvedSpecialityId={resolvedSpecialityId}
          />
        </TabsContent>

        {/* ── Location Tab ──── */}
        <TabsContent value="location" className="mt-6">
          <LocationTab
            serviceId={id}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
            resolvedSpecialityId={resolvedSpecialityId}
            doctorBySubServiceOptions={doctorBySubServiceOptions}
          />
        </TabsContent>

        {/* ── Resource Tab ─── */}
        <TabsContent value="resources" className="mt-6">
          <ResourceTab
            serviceId={id}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
          />
        </TabsContent>

        {/* ── Tax Tab ─── */}
        <TabsContent value="tax" className="mt-6">
          <TaxTab
            serviceId={id}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
          />
        </TabsContent>

        {/* ── Inventory Tab ─── */}
        <TabsContent value="inventory" className="mt-6">
          <InventoryTab
            serviceId={id}
            subServiceMasterByIdData={subServiceMasterByIdData}
            localUser={localUser}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ServiceCreationPage;
