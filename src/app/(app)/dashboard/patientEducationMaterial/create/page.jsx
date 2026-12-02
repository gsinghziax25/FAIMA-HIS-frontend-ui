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
  useGetEducationMaterialByIdQuery,
  useAddEducationMaterialMutation,
  useUpdateEducationMaterialMutation,
} from "@/features/api/patientEducationApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getEducationMaterialForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const LIST_URL = "/dashboard/patientEducationMaterial";

const PatientEducationMaterialCreatePage = () => {
  const t = useT("opd");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("materialId");
  const isEditMode = Boolean(id);

  const { data: materialById } = useGetEducationMaterialByIdQuery(
    { id },
    { skip: !id }
  );
  const material = materialById?.data;

  const [addMaterial] = useAddEducationMaterialMutation();
  const [updateMaterial] = useUpdateEducationMaterialMutation();

  const fields = getEducationMaterialForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const v = formRef.current.getValues();
    const contentType = v.contentType === "Link" ? "Link" : "Text";

    if (contentType === "Text" && !String(v.contentText || "").trim()) {
      handleApiError(t("patientEducationMaterial.messages.contentRequired"));
      return;
    }
    if (contentType === "Link" && !String(v.contentUrl || "").trim()) {
      handleApiError(t("patientEducationMaterial.messages.urlRequired"));
      return;
    }

    const common = {
      title: String(v.title || "").trim(),
      titleArabic: String(v.titleArabic || "").trim() || null,
      category: v.category,
      language: v.language || "en",
      contentType,
      contentText: String(v.contentText || "").trim() || null,
      contentUrl: String(v.contentUrl || "").trim() || null,
      icd10Code: String(v.icd10Code || "").trim() || null,
      drugKeyword: String(v.drugKeyword || "").trim() || null,
      summary: String(v.summary || "").trim() || null,
      isActive: isEditMode ? v.isActive === "1" : true,
    };

    const payload = isEditMode
      ? buildUpdatePayload({ ...common, id })
      : buildCreatePayload(common);

    try {
      if (isEditMode) await updateMaterial(payload).unwrap();
      else await addMaterial(payload).unwrap();
      handleApiSuccess(
        isEditMode
          ? t("patientEducationMaterial.messages.updated")
          : t("patientEducationMaterial.messages.created")
      );
      router.push(LIST_URL);
    } catch (error) {
      handleApiError(
        error,
        t("patientEducationMaterial.messages.saveFailed"),
        t("patientEducationMaterial.messages.saveFailed")
      );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href={LIST_URL}
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode
                ? t("patientEducationMaterial.create.updateTitle")
                : t("patientEducationMaterial.create.createTitle")}
            </CardTitle>
            <CardDescription>
              {t("patientEducationMaterial.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={isEditMode ? (material ? `${id}-loaded` : `${id}-loading`) : formKey}
              ref={formRef}
              fields={fields}
              initialValues={
                isEditMode && material
                  ? {
                      title: material.title,
                      titleArabic: material.titleArabic ?? "",
                      category: material.category ?? "",
                      language: material.language || "en",
                      contentType: material.contentType || "Text",
                      contentText: material.contentText ?? "",
                      contentUrl: material.contentUrl ?? "",
                      icd10Code: material.icd10Code ?? "",
                      drugKeyword: material.drugKeyword ?? "",
                      summary: material.summary ?? "",
                      isActive: material.isActive ? "1" : "0",
                    }
                  : { language: "en", contentType: "Text", isActive: "1" }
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
                    onClick={() => router.push(LIST_URL)}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isEditMode
                      ? t("patientEducationMaterial.create.updateButton")
                      : t("patientEducationMaterial.create.saveButton")}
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

export default PatientEducationMaterialCreatePage;
