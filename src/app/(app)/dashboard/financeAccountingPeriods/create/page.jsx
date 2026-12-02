"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useAccountingPeriodByIdQuery,
  useCreateAccountingPeriodMutation,
  useUpdateAccountingPeriodMutation,
} from "@/features/api/financeVouchersMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getAccountingPeriodForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const toDateInput = (value) => (value ? value.slice(0, 10) : "");

const AccountingPeriodCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: byId } = useAccountingPeriodByIdQuery(id, { skip: !id });
  const [createItem] = useCreateAccountingPeriodMutation();
  const [updateItem] = useUpdateAccountingPeriodMutation();
  const itemData = byId?.data;

  useEffect(() => {
    if (isEditMode && itemData) setFormKey((prev) => prev + 1);
  }, [isEditMode, itemData]);

  const formFields = getAccountingPeriodForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    try {
      if (isEditMode) {
        const result = await updateItem({
          id,
          code: itemData.code,
          name: v.name,
          startDate: v.startDate,
          endDate: v.endDate,
          isLocked: v.isLocked === "1",
          isActive: v.isActive === "1",
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeAccountingPeriods.create.messages.updated"));
      } else {
        const result = await createItem({
          code: v.code,
          name: v.name,
          startDate: v.startDate,
          endDate: v.endDate,
          isLocked: false,
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeAccountingPeriods.create.messages.created"));
      }
      router.push("/dashboard/financeAccountingPeriods");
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
      <Link href="/dashboard/financeAccountingPeriods" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeAccountingPeriods.create.heading")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{isEditMode ? t("financeAccountingPeriods.create.updateTitle") : t("financeAccountingPeriods.create.createTitle")}</CardTitle>
            <CardDescription>{t("financeAccountingPeriods.create.description")}</CardDescription>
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
                      startDate: toDateInput(itemData.startDate),
                      endDate: toDateInput(itemData.endDate),
                      isLocked: itemData.isLocked ? "1" : "0",
                      isActive: itemData.isActive ? "1" : "0",
                    }
                  : {}
              }
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeAccountingPeriods")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger">{isEditMode ? t("financeAccountingPeriods.create.update") : t("common.save")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountingPeriodCreatePage;
