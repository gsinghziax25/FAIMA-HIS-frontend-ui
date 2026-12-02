"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useCallback, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useAssetClassByIdQuery,
  useCreateAssetClassMutation,
  useUpdateAssetClassMutation,
} from "@/features/api/financeSimpleMastersApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getAssetClassForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const AssetClassCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: byId } = useAssetClassByIdQuery(id, { skip: !id });
  const [createItem] = useCreateAssetClassMutation();
  const [updateItem] = useUpdateAssetClassMutation();
  const [triggerSearchAccounts] = useLazySearchAccountsQuery();
  const itemData = byId?.data;

  useEffect(() => {
    if (isEditMode && itemData) setFormKey((prev) => prev + 1);
  }, [isEditMode, itemData]);

  const loadAccountOptions = useCallback(
    async (term, page) => {
      const result = await triggerSearchAccounts({ search: term, page, pageSize: 20 }).unwrap();
      const items = result?.data?.items ?? [];
      return {
        options: items.map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
        hasMore: Boolean(result?.data?.hasMore),
      };
    },
    [triggerSearchAccounts]
  );

  const formFields = getAssetClassForm(isEditMode, loadAccountOptions, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    const payload = {
      name: v.name,
      defaultUsefulLifeMonths: Number(v.defaultUsefulLifeMonths),
      assetAccountId: v.assetAccountId,
      accumulatedDepreciationAccountId: v.accumulatedDepreciationAccountId,
      depreciationExpenseAccountId: v.depreciationExpenseAccountId,
      gainOnDisposalAccountId: v.gainOnDisposalAccountId || null,
      lossOnDisposalAccountId: v.lossOnDisposalAccountId || null,
    };

    try {
      if (isEditMode) {
        const result = await updateItem({ id, ...payload, isActive: v.isActive === "1" });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeAssetClasses.messages.updated"));
      } else {
        const result = await createItem({ code: v.code, ...payload });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeAssetClasses.messages.created"));
      }
      router.push("/dashboard/financeAssetClasses");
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

  const initialValues = isEditMode && itemData
    ? {
        code: itemData.code,
        name: itemData.name,
        defaultUsefulLifeMonths: itemData.defaultUsefulLifeMonths,
        assetAccountId: itemData.assetAccountId,
        accumulatedDepreciationAccountId: itemData.accumulatedDepreciationAccountId,
        depreciationExpenseAccountId: itemData.depreciationExpenseAccountId,
        gainOnDisposalAccountId: itemData.gainOnDisposalAccountId || "",
        lossOnDisposalAccountId: itemData.lossOnDisposalAccountId || "",
        isActive: itemData.isActive ? "1" : "0",
      }
    : {};

  const fieldsWithDefaults = isEditMode && itemData
    ? formFields.map((f) => {
        if (f.name === "assetAccountId") return { ...f, defaultOptions: [{ value: itemData.assetAccountId, label: itemData.assetAccountName }] };
        if (f.name === "accumulatedDepreciationAccountId") return { ...f, defaultOptions: [{ value: itemData.accumulatedDepreciationAccountId, label: itemData.accumulatedDepreciationAccountName }] };
        if (f.name === "depreciationExpenseAccountId") return { ...f, defaultOptions: [{ value: itemData.depreciationExpenseAccountId, label: itemData.depreciationExpenseAccountName }] };
        if (f.name === "gainOnDisposalAccountId" && itemData.gainOnDisposalAccountId) return { ...f, defaultOptions: [{ value: itemData.gainOnDisposalAccountId, label: itemData.gainOnDisposalAccountName }] };
        if (f.name === "lossOnDisposalAccountId" && itemData.lossOnDisposalAccountId) return { ...f, defaultOptions: [{ value: itemData.lossOnDisposalAccountId, label: itemData.lossOnDisposalAccountName }] };
        return f;
      })
    : formFields;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard/financeAssetClasses" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeAssetClasses.create.heading")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{isEditMode ? t("financeAssetClasses.create.updateTitle") : t("financeAssetClasses.create.createTitle")}</CardTitle>
            <CardDescription>{t("financeAssetClasses.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={fieldsWithDefaults}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeAssetClasses")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger">{isEditMode ? t("financeAssetClasses.create.updateButton") : t("financeAssetClasses.create.saveButton")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AssetClassCreatePage;
