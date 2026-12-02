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
import {
  useCreateResourceTypeMutation,
  useResourceTypeByIdQuery,
  useUpdateResourceTypeMutation,
} from "@/features/api/serviceMaster";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { kMaxLength } from "node:buffer";
import { useT } from "@/lib/i18n/useT";
import React, { useRef, useState } from "react";
import { GoArrowLeft } from "react-icons/go";

const ResourceTypeCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const isEditMode = Boolean(id);

  const { data: resourceTypeById } = useResourceTypeByIdQuery(
    { id },
    { skip: !id }
  );

  const resourceTypeData = resourceTypeById?.data;

  const [createResourceType] = useCreateResourceTypeMutation();
  const [updateResourceType] = useUpdateResourceTypeMutation();

  const resourceTypeForm = [
    // {
    //   name: "resourceTypeCode",
    //   label: "Resource Type Code",
    //   type: "text",
    //   placeholder: "Enter resource type code",
    //   gridCols: 1,
    // },
    {
      name: "resourceTypeName",
      label: t("resourceTypeCreation.form.name"),
      type: "text",
      required: true,
      placeholder: t("resourceTypeCreation.form.namePlaceholder"),
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("resourceTypeCreation.form.isActive"),
            type: "radio",
            required: true,
            gridCols: 1,
            options: [
              { label: t("common.yes"), value: "yes" },
              { label: t("common.no"), value: "no" },
            ],
          },
        ]
      : []),
    {
      name: "description",
      label: t("resourceTypeCreation.form.description"),
      type: "textarea",
      placeholder: t("resourceTypeCreation.form.descriptionPlaceholder"),
      gridCols: 3,
      maxLength: 250,
    },
  ];

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();

    if (!valid) return;

    const formValues = formRef.current?.getValues();

    const commonPayload = {
      resourceTypeCode: formValues.resourceTypeCode || "",
      resourceTypeName: formValues.resourceTypeName,
      description: formValues.description || "",

      isActive: formValues.isActive === "yes",
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...commonPayload,
          id: resourceTypeData?.id,
        });

        await updateResourceType({ payload }).unwrap();
      } else {
        const payload = buildCreatePayload({
          ...commonPayload,
        });
        await createResourceType({ payload }).unwrap();
      }

      router.push("/dashboard/resourceTypeCreation");
    } catch (error) {
      console.log("error", error);
    }
  };

  if (isEditMode && !resourceTypeData) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/resourceTypeCreation"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5 rtl:rotate-180 rtl:group-hover:translate-x-1" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl text-primary">
              {isEditMode
                ? t("resourceTypeCreation.create.updateTitle")
                : t("resourceTypeCreation.create.createTitle")}
            </CardTitle>

            <CardDescription>
              {t("resourceTypeCreation.create.description")}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={resourceTypeForm}
              initialValues={
                isEditMode && resourceTypeData
                  ? {
                      resourceTypeCode: resourceTypeData.resourceTypeCode,
                      resourceTypeName: resourceTypeData.resourceTypeName,
                      description: resourceTypeData.description || "",
                      isActive: resourceTypeData.isActive ? "yes" : "no",
                      isDelete: resourceTypeData.isDelete ? "yes" : "no",
                    }
                  : {
                      isActive: "yes",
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
                      router.push("/dashboard/resourceTypeCreation")
                    }
                  >
                    {t("common.cancel")}
                  </Button>

                  <Button type="submit" variant="danger">
                    {isEditMode
                      ? t("resourceTypeCreation.create.updateButton")
                      : t("resourceTypeCreation.create.saveButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResourceTypeCreatePage;
