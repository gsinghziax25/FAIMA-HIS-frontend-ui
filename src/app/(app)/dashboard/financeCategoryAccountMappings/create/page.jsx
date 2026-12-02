"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useCallback, useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useAccountsQuery } from "@/features/api/financeAccountApi";
import { useCostCentresQuery, useAnalysisCodesQuery } from "@/features/api/financeSimpleMastersApi";
import { useLazyGetSubServiceMasterListQuery } from "@/features/api/serviceMaster";
import {
  useCategoryAccountMappingsQuery,
  useCreateCategoryAccountMappingMutation,
  useUpdateCategoryAccountMappingMutation,
} from "@/features/api/financePostingApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getCategoryAccountMappingForm } from "../constants";

const CategoryAccountMappingCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: listResponse } = useCategoryAccountMappingsQuery();
  const { data: accountsResponse } = useAccountsQuery();
  const { data: costCentresResponse } = useCostCentresQuery();
  const { data: analysisCodesResponse } = useAnalysisCodesQuery();
  const [createItem] = useCreateCategoryAccountMappingMutation();
  const [updateItem] = useUpdateCategoryAccountMappingMutation();

  const itemData = useMemo(() => (listResponse?.data ?? []).find((x) => x.id === id), [listResponse, id]);

  // Which service the Category picker searches is a fact about the chosen Source Module, not a
  // fixed field — Invoice/InvoiceReturn categories are HIS's own SubServiceMaster (the exact master
  // the Invoice Creation screen's own service picker uses), so re-typing a GUID by hand is never
  // necessary for those two. Defaults to the create form's first Source Module option; edit mode
  // seeds it from the row being edited (categoryId is disabled there anyway).
  const [sourceModule, setSourceModule] = useState(itemData?.sourceModule || "Invoice");
  useEffect(() => {
    if (isEditMode && itemData?.sourceModule) setSourceModule(itemData.sourceModule);
  }, [isEditMode, itemData]);

  const [triggerSearchServices] = useLazyGetSubServiceMasterListQuery();
  const loadServiceOptions = useCallback(
    async (term, page) => {
      const result = await triggerSearchServices({ search: term, pageNumber: page, pageSize: 20 }).unwrap();
      const items = result?.data ?? [];
      return {
        options: items.map((s) => ({ value: s.id, label: `${s.subServiceCode} - ${s.subServiceName}` })),
        hasMore: Boolean(result?.hasNextPage),
      };
    },
    [triggerSearchServices]
  );

  const accountOptions = useMemo(
    () => (accountsResponse?.data ?? []).map((a) => ({ label: `${a.code} - ${a.name}`, value: a.id })),
    [accountsResponse]
  );
  const costCentreOptions = useMemo(
    () => (costCentresResponse?.data ?? []).map((c) => ({ label: `${c.code} - ${c.name}`, value: c.id })),
    [costCentresResponse]
  );
  const analysisCodeOptions = useMemo(
    () => (analysisCodesResponse?.data ?? []).map((a) => ({ label: `${a.code} - ${a.name}`, value: a.id })),
    [analysisCodesResponse]
  );

  useEffect(() => {
    if (isEditMode && itemData) setFormKey((prev) => prev + 1);
  }, [isEditMode, itemData]);

  const formFields = getCategoryAccountMappingForm(isEditMode, t, {
    accountOptions,
    costCentreOptions,
    analysisCodeOptions,
    sourceModule,
    loadServiceOptions,
  });

  // The Category field switches shape (live picker vs. manual entry) depending on Source Module, so
  // when the user changes that dropdown the stale value from the other shape has to be cleared —
  // a Purchase category GUID left sitting in the field when switching to Invoice would silently
  // resolve to nothing.
  const handleFormChange = (data) => {
    if (data.sourceModule && data.sourceModule !== sourceModule) {
      setSourceModule(data.sourceModule);
      formRef.current?.setValue("categoryId", "");
    }
  };

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();
    const isDefaultFallback = v.isDefaultFallback === "1";

    try {
      if (isEditMode) {
        const result = await updateItem({
          id,
          categoryName: v.categoryName,
          accountId: v.accountId,
          costCentreId: v.costCentreId || null,
          analysisCodeId: v.analysisCodeId || null,
          isActive: v.isActive === "1",
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeCategoryAccountMappings.messages.updated"));
      } else {
        const result = await createItem({
          sourceModule: v.sourceModule,
          categoryId: isDefaultFallback ? null : (v.categoryId || null),
          categoryName: v.categoryName,
          isDefaultFallback,
          accountId: v.accountId,
          costCentreId: v.costCentreId || null,
          analysisCodeId: v.analysisCodeId || null,
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeCategoryAccountMappings.messages.created"));
      }
      router.push("/dashboard/financeCategoryAccountMappings");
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
      <Link href="/dashboard/financeCategoryAccountMappings" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeCategoryAccountMappings.create.pageTitle")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{isEditMode ? t("financeCategoryAccountMappings.create.updateTitle") : t("financeCategoryAccountMappings.create.createTitle")}</CardTitle>
            <CardDescription>{t("financeCategoryAccountMappings.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              initialValues={
                isEditMode && itemData
                  ? {
                      sourceModule: itemData.sourceModule,
                      isDefaultFallback: itemData.isDefaultFallback ? "1" : "0",
                      categoryId: itemData.categoryId || "",
                      categoryName: itemData.categoryName,
                      accountId: itemData.accountId,
                      costCentreId: itemData.costCentreId || "",
                      analysisCodeId: itemData.analysisCodeId || "",
                      isActive: itemData.isActive ? "1" : "0",
                    }
                  : { isDefaultFallback: "0", sourceModule: "Invoice" }
              }
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeCategoryAccountMappings")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger">{isEditMode ? t("financeCategoryAccountMappings.create.updateButton") : t("financeCategoryAccountMappings.create.saveButton")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CategoryAccountMappingCreatePage;
