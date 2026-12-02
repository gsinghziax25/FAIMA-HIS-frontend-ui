"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useDimensionTypeByIdQuery,
  useCreateDimensionTypeMutation,
  useUpdateDimensionTypeMutation,
} from "@/features/api/financeSimpleMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getDimensionTypeForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const DimensionTypeCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: byId } = useDimensionTypeByIdQuery(id, { skip: !id });
  const [createItem] = useCreateDimensionTypeMutation();
  const [updateItem] = useUpdateDimensionTypeMutation();
  const itemData = byId?.data;

  useEffect(() => {
    if (isEditMode && itemData) setFormKey((prev) => prev + 1);
  }, [isEditMode, itemData]);

  const formFields = getDimensionTypeForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    try {
      if (isEditMode) {
        const result = await updateItem({
          id,
          name: v.name,
          supportsSplit: v.supportsSplit === "1",
          sourceModule: v.sourceModule || null,
          isActive: v.isActive === "1",
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeDimensionTypes.messages.updated"));
      } else {
        const result = await createItem({
          code: v.code,
          name: v.name,
          isExternal: v.isExternal === "1",
          supportsSplit: v.supportsSplit === "1",
          sourceModule: v.sourceModule || null,
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeDimensionTypes.messages.created"));
      }
      router.push("/dashboard/financeDimensionTypes");
    } catch (error) {
      handleApiError(error);
    }
  };

  if (isEditMode && !itemData) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64"><p>{t("common.loading")}</p></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard/financeDimensionTypes" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeDimensionTypes.create.heading")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{isEditMode ? t("financeDimensionTypes.create.updateTitle") : t("financeDimensionTypes.create.createTitle")}</CardTitle>
            <CardDescription>{t("financeDimensionTypes.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              initialValues={
                isEditMode && itemData
                  ? {
                      code: itemData.code,
                      name: itemData.name,
                      isExternal: itemData.isExternal ? "1" : "0",
                      supportsSplit: itemData.supportsSplit ? "1" : "0",
                      sourceModule: itemData.sourceModule || "",
                      isActive: itemData.isActive ? "1" : "0",
                    }
                  : { isExternal: "0", supportsSplit: "0" }
              }
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeDimensionTypes")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger">{isEditMode ? t("financeDimensionTypes.create.updateButton") : t("common.save")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DimensionTypeCreatePage;
