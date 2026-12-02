"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useAssetClassesQuery, useCostCentresQuery } from "@/features/api/financeSimpleMastersApi";
import { useCreateFixedAssetMutation } from "@/features/api/financeFixedAssetApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getFixedAssetForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const FixedAssetCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const { data: assetClassesResponse } = useAssetClassesQuery();
  const { data: costCentresResponse } = useCostCentresQuery();
  const [createItem, { isLoading: isSaving }] = useCreateFixedAssetMutation();

  const assetClassOptions = useMemo(
    () => (assetClassesResponse?.data ?? []).map((c) => ({ label: `${c.code} - ${c.name}`, value: c.id })),
    [assetClassesResponse]
  );

  const costCentreOptions = useMemo(
    () => (costCentresResponse?.data ?? []).filter((c) => c.isActive).map((c) => ({ label: `${c.code} - ${c.name}`, value: c.id })),
    [costCentresResponse]
  );

  const formFields = getFixedAssetForm(false, assetClassOptions, costCentreOptions, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    const payload = {
      name: v.name,
      assetClassId: v.assetClassId,
      costCentreId: v.costCentreId || null,
      purchaseDate: v.purchaseDate,
      capitalizationDate: v.capitalizationDate,
      cost: Number(v.cost),
      residualValue: Number(v.residualValue),
      usefulLifeMonths: v.usefulLifeMonths ? Number(v.usefulLifeMonths) : null,
    };

    try {
      const result = await createItem(payload);
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeFixedAssets.create.messages.created"));
      router.push(`/dashboard/financeFixedAssets/${result.data.data.id}`);
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard/financeFixedAssets" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeFixedAssets.create.heading")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{t("financeFixedAssets.create.title")}</CardTitle>
            <CardDescription>{t("financeFixedAssets.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              initialValues={{}}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeFixedAssets")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger" disabled={isSaving}>{t("common.save")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FixedAssetCreatePage;
