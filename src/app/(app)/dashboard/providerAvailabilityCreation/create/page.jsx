"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useDoctorAvailabilityMasterByIdQuery,
  useDoctorAvailabilityMasterMutation,
  useDoctorAvailabilityMasterPutMutation,
  useDoctorByIdQuery,
  useLazyDoctorsQuery,
  useSetDoctorAvailabilityMutation,
} from "@/features/api/doctorApi";
import {
  useLazySubServiceMasterQuery,
  useSubServiceMasterByIdQuery,
} from "@/features/api/serviceMaster";
import {
  PROVIDER_PAGE_SIZE,
  providerOptionsPage,
} from "@/hooks/useAsyncOptions/providerOptionsPage";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { dayOptions } from "@/utils/constants";
import { handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const ProviderAvailabilityCreatePage = () => {
  const t = useT("provider");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data: availabilityById } = useDoctorAvailabilityMasterByIdQuery(
    { editDoctorConfigId: id },
    { skip: !id }
  );
  const [setAvailability] = useSetDoctorAvailabilityMutation();
  const [availabilityPost] = useDoctorAvailabilityMasterMutation();
  const [availabilityPut] = useDoctorAvailabilityMasterPutMutation();
  const [fetchProviders] = useLazyDoctorsQuery();
  const [fetchSubServices] = useLazySubServiceMasterQuery();

  const isEditMode = Boolean(id);
  const availabilityData = availabilityById?.data;

  const providerId = availabilityData?.providerId;
  const subServiceId = availabilityData?.subServiceId;
  const { currentData: savedProvider } = useDoctorByIdQuery(
    { id: providerId },
    { skip: !providerId || Boolean(availabilityData?.providerName) }
  );
  const { currentData: savedSubService } = useSubServiceMasterByIdQuery(
    { id: subServiceId },
    { skip: !subServiceId || Boolean(availabilityData?.subServiceName) }
  );
  const providerName = availabilityData?.providerName || savedProvider?.data?.providerName;
  const subServiceName = availabilityData?.subServiceName || savedSubService?.data?.subServiceName;
  const providerOptions = useMemo(
    () => providerId && providerName ? [{ label: providerName, value: providerId }] : [],
    [providerId, providerName]
  );
  const subServiceOptions = useMemo(
    () => subServiceId && subServiceName ? [{ label: subServiceName, value: subServiceId }] : [],
    [subServiceId, subServiceName]
  );

  const loadProviderOptions = async (search, pageNumber) => {
    const result = await fetchProviders({
      PageNumber: pageNumber,
      PageSize: PROVIDER_PAGE_SIZE,
      SearchTerm: search.trim(),
      IsActive: true,
    }).unwrap();
    const { options, hasMore } = providerOptionsPage(result, pageNumber);
    return {
      options: options.filter((provider) => provider.isActive === true)
        .map((provider) => ({ label: provider.providerName, value: provider.id })),
      hasMore,
    };
  };

  const loadSubServiceOptions = async (search, pageNumber) => {
    const result = await fetchSubServices({
      PageNumber: pageNumber,
      PageSize: PROVIDER_PAGE_SIZE,
      SearchTerm: search.trim(),
      IsActive: true,
    }).unwrap();
    const { options, hasMore } = providerOptionsPage(result, pageNumber);
    return {
      options: options.filter((subService) => subService.isActive === true)
        .map((subService) => ({ label: subService.subServiceName, value: subService.id })),
      hasMore,
    };
  };

  const slotTypeOptions = [
    { label: t("providerAvailabilityCreation.slotTypes.morning"), value: 0 },
    { label: t("providerAvailabilityCreation.slotTypes.afternoon"), value: 1 },
    { label: t("providerAvailabilityCreation.slotTypes.evening"), value: 2 },
    { label: t("providerAvailabilityCreation.slotTypes.night"), value: 3 },
  ];

  // Shared dayOptions (utils/constants) have English labels; translate the label only.
  const translatedDayOptions = dayOptions.map((day) => ({
    ...day,
    label: t(`providerAvailabilityCreation.days.${keySlug(day.label)}`, {
      defaultValue: day.label,
    }),
  }));

  useEffect(() => {
    if (isEditMode && availabilityData === undefined) return;

    if (isEditMode && !availabilityData) {
      router.push("/dashboard/providerAvailabilityCreation");
    }
  }, [isEditMode, availabilityData, router]);

  const availabilityForm = [
    {
      name: "providerId",
      label: t("providerAvailabilityCreation.form.provider"),
      type: "asyncSelect",
      required: true,
      gridCols: 1,
      defaultOptions: providerOptions,
      loadOptions: loadProviderOptions,
      placeholder: t("providerAvailabilityCreation.form.providerPlaceholder"),
    },
    {
      name: "subServiceId",
      label: t("providerAvailabilityCreation.form.subService"),
      type: "asyncSelect",
      required: true,
      gridCols: 1,
      defaultOptions: subServiceOptions,
      loadOptions: loadSubServiceOptions,
      placeholder: t("providerAvailabilityCreation.form.subServicePlaceholder"),
    },
    {
      name: "dayOfWeek",
      label: t("providerAvailabilityCreation.form.dayOfWeek"),
      type: "multiDays",
      required: true,
      gridCols: 1,
      options: translatedDayOptions,
      placeholder: t("providerAvailabilityCreation.form.dayPlaceholder"),
      isMulti: true,
    },
    {
      name: "slotType",
      label: t("providerAvailabilityCreation.form.slotType"),
      type: "select",
      required: true,
      gridCols: 1,
      options: slotTypeOptions,
      placeholder: t("providerAvailabilityCreation.form.slotTypePlaceholder"),
      isMulti: true,
    },
    {
      name: "startTime",
      label: t("providerAvailabilityCreation.form.startTime"),
      type: "datetime",
      required: true,
      gridCols: 1,
      max: () => formRef.current?.getValues?.()?.endTime || undefined,
    },
    {
      name: "endTime",
      label: t("providerAvailabilityCreation.form.endTime"),
      type: "datetime",
      required: true,
      gridCols: 1,
      min: () => formRef.current?.getValues?.()?.startTime || undefined,
    },
    {
      name: "duration",
      label: t("providerAvailabilityCreation.form.duration"),
      type: "number",
      required: true,
      gridCols: 1,
      placeholder: t("providerAvailabilityCreation.form.durationPlaceholder"),
    },

    ...((isEditMode && [
      {
        name: "isActive",
        label: t("providerAvailabilityCreation.form.isActive"),
        type: "radio",
        required: true,
        gridCols: 1,
        options: [
          { label: t("common.yes"), value: "yes" },
          { label: t("common.no"), value: "no" },
        ],
      },
      // {
      //   name: "isDelete",
      //   label: "Is Delete",
      //   type: "radio",
      //   required: true,
      //   gridCols: 1,
      //   options: [
      //     { label: "Yes", value: "yes" },
      //     { label: "No", value: "no" },
      //   ],
      // },
    ]) ||
      []),
  ];

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const formValues = formRef.current.getValues();
    console.log("form vlaues:", formValues);

    const startDateTime = new Date(formValues.startTime);
    const endDateTime = new Date(formValues.endTime);

    if (endDateTime <= startDateTime) {
      handleApiError(t("providerAvailabilityCreation.messages.endBeforeStart"));
      return;
    }

    const storedUser = getStoredUser();
    let decodedToken = null;
    if (storedUser?.userData?.access) {
      try {
        decodedToken = jwtDecode(storedUser.userData.access);
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }

    const userObj = storedUser?.userData?.user || decodedToken;
    const currentUserId =
      userObj?.id || userObj?.nameid || userObj?.sub || null;
    const entityId =
      userObj?.selectedEntityId || userObj?.SelectedEntityId || null;
    const tenantId = userObj?.tenantId || userObj?.TenantId || null;
    const currentDateTime = new Date().toISOString();

    // Convert time to full datetime
    const todayDate = new Date().toISOString().split("T")[0];
    // const startTime = `${todayDate}T${formValues.startTime}:00.000Z`;
    // const endTime = `${todayDate}T${formValues.endTime}:00.000Z`;
    const startTime = formValues.startTime;
    const endTime = formValues.endTime;

    if (isEditMode) {
      const payload = {
        id: availabilityData.id,
        providerId: formValues.providerId,
        dayOfWeek: parseInt(formValues.dayOfWeek),
        startTime: startTime,
        endTime: endTime,
        versionNumber: availabilityData.versionNumber || 0,
        externalCode: availabilityData.externalCode || 0,
        hisNumber: availabilityData.hisNumber || "",
        underUserApporval: availabilityData.underUserApporval || "",
        isLocked: availabilityData.isLocked || false,
        slotType: parseInt(formValues.slotType),
        subServiceId: formValues.subServiceId,
        duration: parseInt(formValues.duration),
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: availabilityData.createdBy,
        createdOn: availabilityData.createdOn,
        modifyBy: currentUserId,
        modifyOn: currentDateTime,
      };
      console.log("PUT Payload:", JSON.stringify(payload, null, 2));
      await availabilityPut({ payload });
    } else {
      const payload = {
        providerId: formValues.providerId,
        // dayOfWeek: parseInt(formValues.dayOfWeek),
        dayOfWeek: formValues.dayOfWeek,
        startTime: startTime,
        endTime: endTime,
        // versionNumber: 0,
        // externalCode: 0,
        // hisNumber: "",
        // underUserApporval: "",
        // isLocked: false,
        slotType: parseInt(formValues.slotType),
        subServiceId: formValues.subServiceId,
        duration: parseInt(formValues.duration),
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: currentUserId,
        createdOn: currentDateTime,
      };
      console.log("POST Payload:", JSON.stringify(payload, null, 2));
      await setAvailability({ payload });
    }

    router.push("/dashboard/providerAvailabilityCreation");
  };

  // Format time for initial values
  // const formatTimeForInput = (dateTimeString) => {
  //   if (!dateTimeString) return "";
  //   const date = new Date(dateTimeString);
  //   return date.toTimeString().slice(0, 5);
  // };

  const formatDateTimeForInput = (dateTimeString) => {
    if (!dateTimeString) return "";
    const date = new Date(dateTimeString);

    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60000);

    return localDate.toISOString().slice(0, 16); // YYYY-MM-DDTHH:MM
  };

  if (isEditMode && !availabilityData) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/providerAvailabilityCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Provider Availability Form
        </h1> */}

        <div className=" pt-0 ">
          <Card className="pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("providerAvailabilityCreation.create.updateTitle")
                  : t("providerAvailabilityCreation.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("providerAvailabilityCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={formKey}
                ref={formRef}
                fields={availabilityForm}
                initialValues={
                  isEditMode && availabilityData
                    ? {
                        providerId: availabilityData.providerId,
                        subServiceId: availabilityData.subServiceId,
                        dayOfWeek: availabilityData.dayOfWeek,
                        slotType: availabilityData.slotType,
                        // startTime: formatTimeForInput(
                        //   availabilityData.startTime
                        // ),
                        // endTime: formatTimeForInput(availabilityData.endTime),
                        startTime: formatDateTimeForInput(
                          availabilityData.startTime
                        ),
                        endTime: formatDateTimeForInput(
                          availabilityData.endTime
                        ),
                        duration: availabilityData.duration,
                        isActive: availabilityData.isActive ? "yes" : "no",
                        isDelete: availabilityData.isDelete ? "yes" : "no",
                      }
                    : {
                        isActive: "yes",
                        isDelete: "no",
                      }
                }
                onSubmit={handleSubmit}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => {
                          formRef.current?.reset();
                          setFormKey((prev) => prev + 1);
                        }}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/providerAvailabilityCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("providerAvailabilityCreation.create.updateButton")
                        : t("providerAvailabilityCreation.create.saveButton")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default ProviderAvailabilityCreatePage;
