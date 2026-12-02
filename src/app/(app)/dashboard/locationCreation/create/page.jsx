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
  useLocationByIdQuery,
  useLocationPostMutation,
  useLocationPutMutation,
} from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getLocationCreationForm } from "../constants";
import { useClinicTypeList } from "@/hooks/useAsyncOptions/useClinicTypeList";
import { useT } from "@/lib/i18n/useT";

const LocationCreationCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("locationId");

  const {
    data: locationById,
    isLoading,
    error,
  } = useLocationByIdQuery({ id }, { skip: !id });
  const isEditMode = Boolean(id);
  const [locationPost] = useLocationPostMutation();
  const [locationPut] = useLocationPutMutation();
  const loadClinicTypeOptions = useClinicTypeList();

  const formatDateForInput = (dateStr) => {
    if (!dateStr) return "";
    return dateStr.split("T")[0]; // "2025-04-01"
  };

  useEffect(() => {
    if (isEditMode && locationById && isLoading === false) return; // wait for API

    if (isEditMode && error?.status === 404) {
      router.push("/dashboard/locationCreation");
    }
  }, [isEditMode, locationById, error, router]);

  useEffect(() => {
    if (isEditMode && locationById === undefined) return; // wait for API

    if (isEditMode && !locationById) {
      router.push("/dashboard/locationCreation");
    }
  }, [isEditMode, locationById, router]);

  const formFields = getLocationCreationForm(
    form3Ref,
    locationById,
    isEditMode,
    loadClinicTypeOptions,
    t
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    if (rawValues.fromDate && rawValues.toDate) {
      const fromDate = new Date(rawValues.fromDate);
      const toDate = new Date(rawValues.toDate);

      if (toDate < fromDate) {
        handleApiError(t("locationCreation.messages.dateRangeInvalid"));
        return;
      }
    }

    const commonPayload = {
      identifier: rawValues.identifier,
      locationName: rawValues.locationName,
      description: rawValues.description,

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDeleted === "1",

      clinicTypeId: rawValues.clinicName,
      organisationId: "11111111-2222-3333-4444-555555555555",

      fromDate: rawValues.fromDate,
      toDate: rawValues.toDate,

      isLocked: false,

      versionNumber: 0,
      externalCode: 0,
      hisNumber: "",
      underUserApporval: "",
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...commonPayload,
          id,
        })
      : buildCreatePayload({
          ...commonPayload,
        });

    try {
      const response = isEditMode
        ? await locationPut(payload)
        : await locationPost(payload);

      console.log(response, "response");

      if (response?.error) {
        handleApiError(
          response.error?.data?.message ||
            response.error?.data?.title ||
            response.error?.error ||
            t("locationCreation.messages.error")
        );
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("locationCreation.messages.updated")
          : t("locationCreation.messages.created")
      );

      router.push("/dashboard/locationCreation");
    } catch (error) {
      console.error("error", error);

      handleApiError(
        error?.data?.message || error?.message || t("locationCreation.messages.error")
      );
    }
  };
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/locationCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Location Creation</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("locationCreation.create.updateTitle") : t("locationCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("locationCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={formFields}
                initialValues={
                  locationById?.data
                    ? {
                        locationName: locationById.data.locationName,
                        clinicName: locationById.data.clinicTypeId,
                        identifier: locationById.data.identifier,
                        description: locationById.data.description,
                        isActive: locationById.data.isActive ? "1" : "0",
                        isDeleted: locationById.data.isDelete ? "1" : "0",
                        tenantId: locationById.data.tenantId,
                        entityId: locationById.data.entityId,
                        fromDate: formatDateForInput(
                          locationById.data.fromDate
                        ),
                        toDate: formatDateForInput(locationById.data.toDate),
                      }
                    : {}
                }
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => form3Ref.current?.reset()}
                    >
                      {t("common.reset")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/locationCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("locationCreation.create.updateButton") : t("locationCreation.create.saveButton")}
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

export default LocationCreationCreatePage;
