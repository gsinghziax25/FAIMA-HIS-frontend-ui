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
import { GiExitDoor } from "react-icons/gi";
import { useSearchParams } from "next/navigation";
import { useEntityQuery, useTenantsQuery } from "@/features/api/tenantApi";
import { useLocationByIdQuery } from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import { useT } from "@/lib/i18n/useT";

const LocationMappingCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("locationId");

  const { data: entity } = useEntityQuery();
  const { data: tenants } = useTenantsQuery();

  const {
    data: locationById,
    isLoading,
    isError,
    error,
  } = useLocationByIdQuery({ id }, { skip: !id });
  const { data: clinicTypes } = useClinicTypesQuery();

  const isEditMode = Boolean(id);

  const tenantOptions =
    tenants?.data?.map((t) => ({
      label: t.tenantName,
      value: t.id,
    })) || [];

  useEffect(() => {
    if (isEditMode && locationById && isLoading === false) return; // wait for API

    if (isEditMode && error?.status === 404) {
      router.push("/dashboard/locationMappingCreation");
    }
  }, [isEditMode, locationById, error, router]);

  const entityOptions =
    entity?.data?.map((e) => ({
      label: e.entityName,
      value: e.id,
    })) || [];

  const clinicOptions =
    clinicTypes?.data?.map((e) => ({
      label: e.clinicTypeName,
      value: e.id,
    })) || [];

  // const organizationOptions = entity?.data?.map(e => ({
  //     label: e.entityName,
  //     value: e.id,
  // })) || [];

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const filteredEntityOptions =
    entity?.data
      ?.filter((e) => e.tenantId === selectedTenant)
      .map((e) => ({
        label: e.entityName,
        value: e.id,
      })) || [];

  useEffect(() => {
    if (isEditMode && locationById === undefined) return; // wait for API

    if (isEditMode && !locationById) {
      router.push("/dashboard/locationMappingCreation");
    }
  }, [isEditMode, locationById, router]);
  useEffect(() => {
    if (isEditMode && locationById) {
      setSelectedTenant(locationById.tenantId);
      setSelectedEntity(locationById.entityId);
      setSelectedCity(locationById.cityId);
    }
  }, [isEditMode, locationById]);

  const patientForm = [
    {
      name: "locationName",
      label: t("locationSpecialityMapping.form.locationName"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "clinicName",
      label: t("locationSpecialityMapping.form.clinicName"),
      type: "select",
      options: clinicOptions,
      required: true,
      gridCols: 1,
    },
    // {
    //     name: "organizationName",
    //     label: "Organization Name",
    //     type: "select",
    //     options: [
    //         { label: "Organization 1", value: "1" },
    //         { label: "Organization 2", value: "2" },
    //         { label: "Organization 3", value: "3" },
    //     ],
    //     required: true, gridCols: 1,
    // },
    {
      name: "identifier",
      label: t("locationSpecialityMapping.form.identifier"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "startDate",
      label: t("locationSpecialityMapping.form.fromDate"),
      type: "date",
      required: true,
      gridCols: 1,
    },
    {
      name: "endDate",
      label: t("locationSpecialityMapping.form.toDate"),
      type: "date",
      required: true,
      gridCols: 1,
    },

    {
      name: "tenantId",
      label: t("locationSpecialityMapping.form.tenant"),
      type: "select",
      gridCols: 1,
      placeholder: t("locationSpecialityMapping.form.tenant"),
      required: true,
      options: tenantOptions,
      onChange: (value) => {
        setSelectedTenant(value); // ✅ track tenant
        form3Ref.current?.setValue("entity", ""); // ✅ reset entity
      },
    },
    {
      name: "entity",
      label: t("locationSpecialityMapping.form.entity"),
      type: "select",
      gridCols: 1,
      placeholder: t("locationSpecialityMapping.form.entity"),
      required: true,
      options: entityOptions,
      onChange: (value) => {
        setSelectedEntity(value);
        form3Ref.current?.setValue("entity", ""); // ✅ reset form value
      }, // ✅ filtered list
    },

    {
      name: "active",
      label: t("locationSpecialityMapping.form.active"),
      type: "radio",
      defaultValue: true,
      options: [
        { label: t("locationSpecialityMapping.status.active"), value: true },
        { label: t("locationSpecialityMapping.status.inactive"), value: false },
      ],
      gridCols: 1,
    },
    {
      name: "delete",
      label: t("locationSpecialityMapping.form.delete"),
      type: "radio",
      defaultValue: 1,
      options: [
        { label: t("common.yes"), value: "1" },
        { label: t("common.no"), value: "2" },
      ],
      gridCols: 1,
    },
    {
      name: "description",
      label: t("locationSpecialityMapping.form.description"),
      type: "text",
      required: false,
      gridCols: 1,
      minLength: 0,
      maxLength: 250,
      validationMessage: t("locationSpecialityMapping.form.descriptionLength"),
    },
  ];

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const payload = form3Ref.current.getValues();

    console.log(payload);
    // if (isEditMode) {
    //     dispatch(updateUser({ id, ...payload }));
    // } else {
    //     dispatch(addUser(payload));
    // }

    router.push("/dashboard/locationMappingCreation");
  };

  // const handleTab3Submit = async () => {
  //     const valid = await form3Ref.current?.validate();
  //     if (!valid) {
  //         handleApiError({ en: 'Please fill all required fields in Commission Configuration' });
  //         return;
  //     }
  //     console.log('Tab 4 - Commission Data:', form3Ref.current?.getValues());
  //     setForm3Key(prev => prev + 1);
  //     handleApiSuccess({ en: 'Commission Configuration Saved!' });
  // };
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
        <h1 className="text-2xl font-bold mb-6">
          {t("locationSpecialityMapping.create.pageTitle")}
        </h1>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("locationSpecialityMapping.create.updateTitle")
                  : t("locationSpecialityMapping.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("locationSpecialityMapping.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  locationById?.data
                    ? {
                        locationName: locationById.data.locationName,
                        clinicName: locationById.data.clinicName,
                        organizationName: locationById.data.organizationName,
                        identifier: locationById.data.identifier,
                        startDate: locationById.data.startDate,
                        endDate: locationById.data.endDate,
                        description: locationById.data.description,
                        delete: locationById.data.delete,
                        tenantId: locationById.data.tenantId,
                        entity: locationById.data.entityId,
                        active: locationById.data.isActive,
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
                      onClick={() =>
                        router.push("/dashboard/locationMappingCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("locationSpecialityMapping.create.updateButton")
                        : t("locationSpecialityMapping.create.saveButton")}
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
