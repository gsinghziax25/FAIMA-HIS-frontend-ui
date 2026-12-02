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
  useLocationsQuery,
  useLocationProviderSpecialityMappingByIdQuery,
  useLocationProviderSpecialityMappingPostMutation,
  useLocationProviderSpecialityMappingPutMutation,
} from "@/features/api/locationApi";
import { useDoctorsQuery, useDoctorTypeQuery } from "@/features/api/doctorApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getLocationMappingForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const LocationMappingCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const [formValues, setFormValues] = useState({});
  const searchParams = useSearchParams();
  const id = searchParams.get("locationId");
  const isEditMode = Boolean(id);
  const { data: locations } = useLocationsQuery();
  console.log(locations, "locations");
  const { data: clinicTypes } = useClinicTypesQuery();
  const { data: doctors } = useDoctorsQuery();
  const { data: doctorTypeData } = useDoctorTypeQuery();
  const { data: specialityMasterData } = useSpecialityMasterQuery();

  const clinicNameById = useMemo(
    () =>
      (clinicTypes?.data ?? [])
        ?.filter((t) => t.isActive === true)
        ?.reduce((acc, clinic) => {
          acc[String(clinic.id)] = clinic?.clinicTypeName;
          return acc;
        }, {}),
    [clinicTypes]
  );

  const locationOptions = useMemo(
    () =>
      locations?.data
        ?.filter((t) => t.isActive === true)
        ?.map((location) => {
          const clinicName =
            clinicNameById[String(location.clinicTypeId)] ||
            location.clinicTypeId ||
            "";

          return {
            label: clinicName
              ? `${location.locationName} - ${clinicName}`
              : location.locationName,
            value: location.id,
          };
        }) || [],
    [locations, clinicNameById]
  );
  const doctorTypeOptions = useMemo(
    () =>
      doctorTypeData?.data
        ?.filter((t) => t.isActive === true)
        ?.map((e) => ({
          label: e.providerTypeName,
          value: e.id,
        })) || [],
    [doctorTypeData]
  );

  const specialityOptions = useMemo(
    () =>
      specialityMasterData?.data
        ?.filter((t) => t.isActive === true)
        ?.map((e) => ({
          label: e.specialityName,
          value: e.id,
        })) || [],
    [specialityMasterData]
  );

  const selectedProviderTypeId = formValues.providerTypeId;

  const doctorOptions = useMemo(() => {
    if (!selectedProviderTypeId) return [];

    return (
      doctors?.data
        ?.filter(
          (doctor) =>
            doctor.isActive &&
            String(doctor.providerTypeId) === String(selectedProviderTypeId)
        )
        .map((doctor) => ({
          label: doctor.providerName,
          value: doctor.id,
        })) || []
    );
  }, [doctors, selectedProviderTypeId]);

  const {
    data: locationById,
    isLoading,
    isError,
    error,
  } = useLocationProviderSpecialityMappingByIdQuery({ id }, { skip: !id });

  const locationMappingForm = getLocationMappingForm(
    isEditMode,
    t,
    locationOptions,
    doctorTypeOptions,
    doctorOptions,
    specialityOptions,
    form3Ref,
    locationById,
    {
      isProviderDisabled: !selectedProviderTypeId,
    }
  );
  const [locationPostMutation] =
    useLocationProviderSpecialityMappingPostMutation();
  const [locationPutMutation] =
    useLocationProviderSpecialityMappingPutMutation();

  useEffect(() => {
    if (isEditMode && locationById && isLoading === false) return; // wait for API

    if (isEditMode && error?.status === 404) {
      router.push("/dashboard/locationMappingCreation");
    }
  }, [isEditMode, locationById, isLoading, error, router]);

  useEffect(() => {
    if (!locationById?.data) return;

    setFormValues((prev) => ({
      ...prev,
      providerTypeId: locationById.data.providerTypeId,
      specialityId: locationById.data.specialityId,
      providerId: locationById.data.providerId,
    }));
  }, [locationById]);

  useEffect(() => {
    if (!formValues.providerId || !selectedProviderTypeId || !doctors?.data) {
      return;
    }

    const isProviderAvailable = doctorOptions.some(
      (doctor) => String(doctor.value) === String(formValues.providerId)
    );

    if (!isProviderAvailable) {
      form3Ref.current?.setValue("providerId", "");
      setFormValues((prev) => ({ ...prev, providerId: "" }));
    }
  }, [doctorOptions, doctors, formValues.providerId, selectedProviderTypeId]);

  const handleFormChange = (changedValues) => {
    setFormValues((prev) => {
      const next = { ...prev, ...changedValues };

      const providerTypeChanged =
        Object.prototype.hasOwnProperty.call(changedValues, "providerTypeId") &&
        String(changedValues.providerTypeId || "") !==
          String(prev.providerTypeId || "");

      if (providerTypeChanged) {
        next.providerId = "";
        form3Ref.current?.setValue("providerId", "");
      }

      return next;
    });
  };

  const formatDateForInput = (dateStr) => {
    if (!dateStr) return "";
    return dateStr.split("T")[0];
  };

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    if (rawValues.fromDate && rawValues.toDate) {
      const fromDate = new Date(rawValues.fromDate);
      const toDate = new Date(rawValues.toDate);

      if (toDate < fromDate) {
        handleApiError(t("locationMappingCreation.messages.dateRange"));
        return;
      }
    }

    const commonPayload = {
      ...rawValues,

      locationId: rawValues.locationId,
      providerId: rawValues.providerId,
      providerTypeId: rawValues.providerTypeId,
      specialityId: rawValues.specialityId,

      fromDate: rawValues.fromDate,
      toDate: rawValues.toDate,

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",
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
        ? await locationPutMutation(payload).unwrap()
        : await locationPostMutation(payload).unwrap();

      handleApiSuccess(
        isEditMode
          ? t("locationMappingCreation.messages.updated")
          : t("locationMappingCreation.messages.created")
      );

      router.push("/dashboard/locationMappingCreation");
    } catch (error) {
      console.log("API Error:", error);

      handleApiError(
        error?.data?.message ||
          error?.data?.title ||
          t("locationMappingCreation.messages.somethingWrong")
      );
    }
  };
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/locationMappingCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">
          Location Provider Speciality Mapping List
        </h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("locationMappingCreation.create.updateTitle")
                  : t("locationMappingCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("locationMappingCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={locationMappingForm}
                initialValues={
                  locationById?.data
                    ? {
                        locationId: locationById.data.locationId,
                        providerId: locationById.data.providerId,
                        providerTypeId: locationById.data.providerTypeId,
                        specialityId: locationById.data.specialityId,
                        fromDate: formatDateForInput(
                          locationById.data.fromDate
                        ),
                        toDate: formatDateForInput(locationById.data.toDate),
                        isActive: locationById.data.isActive ? "1" : "0",
                        isDeleted: locationById.data.isDelete ? "1" : "0",
                      }
                    : {}
                }
                onChange={handleFormChange}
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
                      onClick={() =>
                        router.push("/dashboard/locationMappingCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("locationMappingCreation.create.updateButton")
                        : t("locationMappingCreation.create.saveButton")}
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

export default LocationMappingCreatePage;
