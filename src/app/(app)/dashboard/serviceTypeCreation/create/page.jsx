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
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useServiceMasterByIdQuery,
  useServiceMasterPostMutation,
  useServiceMasterPUTMutation,
  useSpecialityMasterQuery,
} from "@/features/api/serviceMaster";
import { getServiceTypeForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
import { useT } from "@/lib/i18n/useT";
import { handleApiError } from "@/utils/alertServices";

const ServiceTypeCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const { data: serviceById } = useServiceMasterByIdQuery(
    { id },
    { skip: !id }
  );
  const [serviceMasterPost] = useServiceMasterPostMutation();
  const [serviceMasterPUT] = useServiceMasterPUTMutation();

  const isEditMode = Boolean(id);
  const serviceByIdData = serviceById?.data;

  const loadSpecialityOptions = useSpecialityList();
  const serviceTypeForm = getServiceTypeForm(
    isEditMode,
    loadSpecialityOptions,
    serviceByIdData,
    t
  );

  useEffect(() => {
    if (isEditMode && serviceByIdData === undefined) return;
    if (isEditMode && !serviceByIdData) {
      router.push("/dashboard/serviceTypeCreation");
    }
  }, [isEditMode, serviceByIdData, router]);

  // Force re-render when data is loaded in edit mode OR when specialityOptions change
  useEffect(() => {
    if (isEditMode && serviceByIdData) {
      setFormKey((prev) => prev + 1);
    }
  }, [isEditMode, serviceByIdData]);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const formValues = formRef.current.getValues();

    const commonPayload = {
      specialityId: formValues.specialityId,
      serviceCode: formValues.serviceCode,
      serviceName: formValues.serviceName,
      description: formValues.description || null,
      estimatedDurationMin: parseInt(formValues.estimatedDurationMin) || 0,
      isAppointmentRequired: formValues.isAppointmentRequired === "yes",
      isActive: formValues.isActive === "yes",
      isDelete: formValues.isDelete === "yes",
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...serviceByIdData,
          ...commonPayload,
        });

        await serviceMasterPUT({ payload });
      } else {
        const payload = buildCreatePayload({
          ...commonPayload,
        });

        await serviceMasterPost({ payload });
      }

      router.push("/dashboard/serviceTypeCreation");
    } catch (error) {
      handleApiError(error);
    }
  };

  // Don't render form until we have speciality options in edit mode
  if (isEditMode && !serviceByIdData) {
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
            href="/dashboard/serviceTypeCreation"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Service Type Form</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("serviceTypeCreation.create.updateTitle")
                  : t("serviceTypeCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("serviceTypeCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={formKey}
                ref={formRef}
                fields={serviceTypeForm}
                initialValues={
                  isEditMode && serviceByIdData
                    ? {
                        specialityId: serviceByIdData.specialityId,
                        serviceCode: serviceByIdData.serviceCode,
                        serviceName: serviceByIdData.serviceName,
                        estimatedDurationMin:
                          serviceByIdData.estimatedDurationMin,
                        description: serviceByIdData.description || "",
                        isAppointmentRequired:
                          serviceByIdData.isAppointmentRequired ? "yes" : "no",
                        isActive: serviceByIdData.isActive ? "yes" : "no",
                        isDelete: serviceByIdData.isDelete ? "yes" : "no",
                      }
                    : {
                        isAppointmentRequired: "yes",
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
                        router.push("/dashboard/serviceTypeCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("serviceTypeCreation.create.updateButton")
                        : t("serviceTypeCreation.create.saveButton")}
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

export default ServiceTypeCreatePage;
