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
import React, { useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useEntityByIdQuery,
  useEntityPostMutation,
  useEntityPUTMutation,
  useTenantsQuery,
} from "@/features/api/tenantApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getEntityCreationForm } from "../constants";
import { toBool } from "@/utils/helpers";
import { useT } from "@/lib/i18n/useT";

const RoleEntityCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const { data: entityById } = useEntityByIdQuery({ id }, { skip: !id });
  const [entityPost] = useEntityPostMutation();
  const [entityPUT] = useEntityPUTMutation();
  const { data: tenants } = useTenantsQuery();

  const isEditMode = Boolean(id);
  const entityByIdData = entityById?.data;
  const isEditDataLoading = isEditMode && entityByIdData === undefined;

  const tenantOptions =
    tenants?.data
      ?.filter((tn) => tn.isActive === true)
      .map((tn) => ({
        label: tn.tenantName,
        value: tn.id,
      })) || [];

  const entityForm = getEntityCreationForm(isEditMode, tenantOptions, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const { entityName, entityType, isActive, isDelete, tenantId } =
      formRef.current.getValues();
    const payload = isEditMode
      ? buildUpdatePayload({
          ...entityByIdData,
          entityName,
          entityType: entityType || null,
          tenantId,
          isActive: toBool(isActive),
          isDelete: toBool(isDelete),
        })
      : buildCreatePayload({
          entityName,
          entityType: entityType || null,
          tenantId,
          isActive: toBool(isActive) ?? true,
          isDelete: toBool(isDelete) ?? false,
          createdFrom: new Date().toISOString(),
        });

    isEditMode ? await entityPUT({ payload }) : await entityPost({ payload });

    router.push("/dashboard/entity");
  };
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/entity"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Entity Form</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("entity.create.updateTitle") : t("entity.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("entity.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              {isEditDataLoading ? (
                <div className="px-6 py-8 text-sm text-gray-500">
                  {t("common.loading")}
                </div>
              ) : (
                <FormMaster
                  key={isEditMode ? `${id}-${entityByIdData?.id}` : formKey}
                  ref={formRef}
                  fields={entityForm}
                  initialValues={
                    isEditMode && entityByIdData
                      ? {
                          entityName: entityByIdData.entityName,
                          tenantId: entityByIdData.tenantId,
                          entityType: entityByIdData.entityType,
                          isActive: toBool(entityByIdData.isActive),
                          isDelete: toBool(entityByIdData.isDelete),
                        }
                      : {
                          entityName: "",
                          tenantId: null,
                          entityType: "",
                          isActive: true, // ← create mode default
                          isDelete: false, // ← create mode default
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
                          onClick={() => formRef.current?.reset()}
                        >
                          {t("common.reset")}
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push("/dashboard/entity")}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button type="submit" variant="danger">
                        {isEditMode ? t("entity.create.updateButton") : t("entity.create.saveButton")}
                      </Button>
                    </>
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default RoleEntityCreatePage;
