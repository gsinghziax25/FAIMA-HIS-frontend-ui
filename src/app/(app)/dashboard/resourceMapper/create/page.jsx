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
  useResourceMapperByIdQuery,
  useResourceMapperPostMutation,
  useResourceMapperPutMutation,
  useResourceMapperTypeQuery,
} from "@/features/api/serviceMaster";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getResourceFormvalues } from "../constants";
import { handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const ResourceMapperCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data: resourceMapperById } = useResourceMapperByIdQuery(
    { id },
    { skip: !id }
  );
  const [resourceMapperPost] = useResourceMapperPostMutation();
  const [resourceMapperPut] = useResourceMapperPutMutation();
  const { data: resourceTypes } = useResourceMapperTypeQuery();

  const isEditMode = Boolean(id);
  const resourceMapperData = resourceMapperById?.data;

  const resourceTypeOptions =
    resourceTypes?.data
      ?.filter((t) => t.isActive === true)
      ?.map((rt) => ({
        label: rt.resourceTypeName,
        value: rt.id,
      })) || [];

  const resourceForm = getResourceFormvalues(isEditMode, resourceTypeOptions, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const formValues = formRef.current.getValues();

    const commonPayload = {
      resourceCode: formValues.resourceCode,
      resourceName: formValues.resourceName,
      resourceTypeId: formValues.resourceTypeId,

      description: formValues.description || "",

      isActive: formValues.isActive === "yes",
      isDelete: formValues.isDelete === "yes",
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...commonPayload,

          id: resourceMapperData.id,

          versionNumber: resourceMapperData.versionNumber || 0,
          externalCode: resourceMapperData.externalCode || 0,
          hisNumber: resourceMapperData.hisNumber || "",
          underUserApporval: resourceMapperData.underUserApporval || "",

          isLocked: resourceMapperData.isLocked || false,

          createdBy: resourceMapperData.createdBy,
          createdOn: resourceMapperData.createdOn,
        });

        await resourceMapperPut({ payload });
      } else {
        const payload = buildCreatePayload({
          ...commonPayload,

          versionNumber: 0,
          externalCode: 0,
          hisNumber: "",
          underUserApporval: "",

          isLocked: false,
        });

        await resourceMapperPost({ payload });
      }

      router.push("/dashboard/resourceMapper");
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  // Don't render form until we have resource type options in edit mode
  if (isEditMode && (!resourceMapperData || resourceTypeOptions.length === 0)) {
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
            href="/dashboard/resourceMapper"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Resource Master Form
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode ? t("resourceMapper.create.updateTitle") : t("resourceMapper.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("resourceMapper.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={formKey}
                ref={formRef}
                fields={resourceForm}
                initialValues={
                  isEditMode && resourceMapperData
                    ? {
                        resourceCode: resourceMapperData.resourceCode,
                        resourceName: resourceMapperData.resourceName,
                        resourceTypeId: resourceMapperData.resourceTypeId,
                        description: resourceMapperData.description || "",
                        isActive: resourceMapperData.isActive ? "yes" : "no",
                        isDelete: resourceMapperData.isDelete ? "yes" : "no",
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
                      onClick={() => router.push("/dashboard/resourceMapper")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("resourceMapper.create.updateButton") : t("resourceMapper.create.saveButton")}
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

export default ResourceMapperCreatePage;
