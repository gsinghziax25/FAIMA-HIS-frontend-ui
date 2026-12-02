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
  useServiceResourceMappingByIdQuery,
  useServiceResourceMappingPostMutation,
  useServiceResourceMappingPutMutation,
  useServiceMasterQuery,
  useSubServiceMasterQuery,
  useResourceMapperQuery,
  useResourceMappingQuery,
} from "@/features/api/serviceMaster";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useMemo } from "react";
import { handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const ResourceMappingCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const { data: resourceMappingById } = useServiceResourceMappingByIdQuery(
    { id },
    { skip: !id }
  );
  const [resourceMappingPost] = useServiceResourceMappingPostMutation();
  const [resourceMappingPut] = useServiceResourceMappingPutMutation();
  const { data: services } = useServiceMasterQuery();
  const { data: subServices } = useSubServiceMasterQuery();
  const { data: resources } = useResourceMapperQuery();
  const { data: resourceType } = useResourceMappingQuery();

  const isEditMode = Boolean(id);
  const resourceMappingData = resourceMappingById?.data;

  const serviceOptions = useMemo(
    () =>
      services?.data
        ?.filter((t) => t.isActive === true)
        ?.map((s) => ({
          label: s.serviceName,
          value: s.id,
        })) || [],
    [services]
  );

  const subServiceOptions = useMemo(
    () =>
      subServices?.data
        ?.filter((t) => t.isActive === true)
        ?.map((ss) => ({
          label: ss.subServiceName,
          value: ss.id,
        })) || [],
    [subServices]
  );

  const resourceOptions = useMemo(
    () =>
      resources?.data
        ?.filter((t) => t.isActive === true)
        ?.map((r) => ({
          label: r.resourceName,
          value: r.id,
        })) || [],
    [resources]
  );

  const filteredSubServiceOptions = useMemo(() => {
    if (!selectedServiceId) return [];

    return (
      subServices?.data
        ?.filter((item) => item.serviceId === selectedServiceId)
        .map((item) => ({
          label: item.subServiceName,
          value: item.id,
        })) || []
    );
  }, [subServices, selectedServiceId]);

  const getResourceTypeName = (resourceId) => {
    const selectedResource = resources?.data?.find(
      (item) => item.id === resourceId
    );
    if (!selectedResource) return "";
    const type = resourceType?.data?.find(
      (item) => item.id === selectedResource.resourceTypeId
    );
    return type?.resourceTypeName || "";
  };

  useEffect(() => {
    if (resourceMappingData?.serviceId) {
      setSelectedServiceId(resourceMappingData.serviceId);
    }
  }, [resourceMappingData]);

  useEffect(() => {
    if (isEditMode && resourceMappingData === undefined) return;

    if (isEditMode && !resourceMappingData) {
      router.push("/dashboard/resourceMappingCreation");
    }
  }, [isEditMode, resourceMappingData, router]);

  // Force re-render when data is loaded in edit mode OR when any options change
  useEffect(() => {
    if (
      isEditMode &&
      resourceMappingData &&
      serviceOptions.length > 0 &&
      subServiceOptions.length > 0 &&
      resourceOptions.length > 0
    ) {
      setFormKey((prev) => prev + 1);
    }
  }, [
    isEditMode,
    resourceMappingData,
    serviceOptions.length,
    subServiceOptions.length,
    resourceOptions.length,
  ]);

  const resourceMappingForm = useMemo(
    () => [
      {
        name: "serviceId",
        label: t("resourceMappingCreation.form.service"),
        type: "select",
        required: true,
        gridCols: 1,
        options: serviceOptions,
        placeholder: t("resourceMappingCreation.form.servicePlaceholder"),
        onChange: (serviceId) => {
          setSelectedServiceId(serviceId);
          formRef.current?.setValues({
            subServiceId: "",
          });
        },
      },
      {
        name: "subServiceId",
        label: t("resourceMappingCreation.form.subService"),
        type: "select",
        required: true,
        gridCols: 1,
        options: filteredSubServiceOptions,
        placeholder: selectedServiceId
          ? t("resourceMappingCreation.form.subServicePlaceholder")
          : t("resourceMappingCreation.form.subServiceSelectFirst"),
      },
      {
        name: "resourceId",
        label: t("resourceMappingCreation.form.resource"),
        type: "select",
        required: true,
        gridCols: 1,
        options: resourceOptions,
        placeholder: t("resourceMappingCreation.form.resourcePlaceholder"),
        onChange: (resourceId) => {
          const resourceTypeName = getResourceTypeName(resourceId);

          formRef.current?.setValues({
            resourceType: resourceTypeName,
          });
        },
      },
      {
        name: "resourceType",
        label: t("resourceMappingCreation.form.resourceType"),
        type: "text",
        required: false,
        gridCols: 1,
        disabled: true,
        placeholder: t("resourceMappingCreation.form.resourceTypePlaceholder"),
      },
      {
        name: "isMandatory",
        label: t("resourceMappingCreation.form.isMandatory"),
        type: "radio",
        required: true,
        gridCols: 1,
        defaultValue: "no",
        options: [
          { label: t("common.yes"), value: "yes" },
          { label: t("common.no"), value: "no" },
        ],
      },
      ...(isEditMode
        ? [
            {
              name: "isActive",
              label: t("resourceMappingCreation.form.isActive"),
              type: "radio",
              required: true,
              gridCols: 1,
              defaultValue: "yes",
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
          ]
        : []),
    ],
    [
      serviceOptions,
      filteredSubServiceOptions,
      resourceOptions,
      selectedServiceId,
      isEditMode,
      t,
    ]
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    console.error("form valid", valid);
    if (!valid) return;

    const formValues = formRef.current.getValues();

    const commonPayload = {
      serviceId: formValues.serviceId,
      subServiceId: formValues.subServiceId,

      resourceType: formValues.resourceType || "",
      resourceId: formValues.resourceId,

      isMandatory: formValues.isMandatory === "yes",

      isActive: formValues.isActive === "yes",
      isDelete: formValues.isDelete === "yes",
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...commonPayload,

          id: resourceMappingData.id,

          createdBy: resourceMappingData.createdBy,
          createdOn: resourceMappingData.createdOn,
        });
        await resourceMappingPut({ payload });
      } else {
        const payload = buildCreatePayload({
          ...commonPayload,
        });
        await resourceMappingPost({ payload });
      }

      router.push("/dashboard/resourceMappingCreation");
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  // Don't render form until we have all dropdown options in edit mode
  if (
    isEditMode &&
    (!resourceMappingData ||
      serviceOptions.length === 0 ||
      subServiceOptions.length === 0 ||
      resourceOptions.length === 0)
  ) {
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
            href="/dashboard/resourceMappingCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Service Resource Mapping Form
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("resourceMappingCreation.create.updateTitle")
                  : t("resourceMappingCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("resourceMappingCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={formKey}
                ref={formRef}
                fields={resourceMappingForm}
                initialValues={
                  isEditMode && resourceMappingData
                    ? {
                        serviceId: resourceMappingData.serviceId,
                        subServiceId: resourceMappingData.subServiceId,
                        resourceId: resourceMappingData.resourceId,
                        resourceType: resourceMappingData.resourceType || "",
                        isMandatory: resourceMappingData.isMandatory
                          ? "yes"
                          : "no",
                        isActive: resourceMappingData.isActive ? "yes" : "no",
                        isDelete: resourceMappingData.isDelete ? "yes" : "no",
                      }
                    : undefined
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
                        router.push("/dashboard/resourceMappingCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("resourceMappingCreation.create.updateButton")
                        : t("resourceMappingCreation.create.saveButton")}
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

export default ResourceMappingCreatePage;
