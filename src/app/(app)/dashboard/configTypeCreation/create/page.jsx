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
import { useRouter, useSearchParams } from "next/navigation";
import {
  useAddConfigTypeMutation,
  useConfigTypeByIdQuery,
  useEditConfigTypeMutation,
} from "@/features/api/configApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getConfigTypeForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

const ConfigTypeCreationCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("configTypeId");
  const isEditMode = Boolean(id);
  const configTypeForm = getConfigTypeForm(isEditMode, t);
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const [addConfigType] = useAddConfigTypeMutation();
  const [editConfigType] = useEditConfigTypeMutation();

  const { data: configById } = useConfigTypeByIdQuery({ id }, { skip: !id });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      configTypeName: rawValues.configTypeName,
      configTypeDisplayName: rawValues.configTypeDisplayName,
      configTypeDescription: rawValues.configTypeDescription,

      isActive: rawValues.isActive === "1",
      isDelegation: rawValues.isDelegation === "1",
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
      const res = isEditMode
        ? await editConfigType({ payload })
        : await addConfigType({ payload });

      if (res?.error) {
        handleApiError(res?.error?.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("configTypeCreation.messages.updated")
          : t("configTypeCreation.messages.created")
      );

      router.push("/dashboard/configTypeCreation");
    } catch (err) {
      console.error(err);
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      {/* 🔙 Back Button */}
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard/configTypeCreation"
          className="my-5 flex items-center gap-2 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          {t("common.back")}
        </Link>
      </div>

      {/* 🔹 Title */}
      <h1 className="text-2xl font-bold mb-6 text-primary">
        {isEditMode ? t("configTypeCreation.create.updateTitle") : t("configTypeCreation.create.createTitle")}
      </h1>

      {/* 🔹 Card */}
      <Card className="border-2 border-primary shadow-lg">
        <CardHeader className="border-b">
          <CardTitle>
            {isEditMode ? t("configTypeCreation.create.updateTitle") : t("configTypeCreation.create.addTitle")}
          </CardTitle>
          <CardDescription>{t("configTypeCreation.create.description")}</CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={isEditMode ? id : formKey}
            ref={formRef}
            fields={configTypeForm}
            initialValues={
              configById?.data
                ? {
                    configTypeName: configById.data.configTypeName,
                    configTypeDisplayName:
                      configById.data.configTypeDisplayName,
                    configTypeDescription:
                      configById.data.configTypeDescription,

                    isActive: configById.data.isActive ? "1" : "0",
                    isDelegation: configById.data.isDelegation ? "1" : "0",
                    isDelete: configById.data.isDelete ? "1" : "2",
                  }
                : {}
            }
            onSubmit={handleSubmit}
            title=""
            actions={
              <>
                <Button
                  type="button"
                  variant="dangerOutline"
                  onClick={() => formRef.current?.reset()}
                >
                  {t("common.reset")}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/configTypeCreation")}
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit" variant="danger">
                  {isEditMode ? t("configTypeCreation.create.updateButton") : t("configTypeCreation.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfigTypeCreationCreatePage;
