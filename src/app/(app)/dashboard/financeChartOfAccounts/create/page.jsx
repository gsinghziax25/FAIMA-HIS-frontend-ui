"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useAccountGroupsQuery } from "@/features/api/financeAccountGroupApi";
import { useSubLedgerTypesQuery, useCostCentresQuery } from "@/features/api/financeSimpleMastersApi";
import {
  useAccountByIdQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
} from "@/features/api/financeAccountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getAccountForm } from "../constants";

const AccountCreatePage = () => {
  const t = useT("finance");
  const NONE_OPTION = useMemo(() => ({ label: t("financeChartOfAccounts.form.none"), value: "" }), [t]);
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: byId } = useAccountByIdQuery(id, { skip: !id });
  const { data: groupsResponse } = useAccountGroupsQuery();
  const { data: subLedgerResponse } = useSubLedgerTypesQuery();
  const { data: costCentreResponse } = useCostCentresQuery();
  const [createItem] = useCreateAccountMutation();
  const [updateItem] = useUpdateAccountMutation();
  const itemData = byId?.data;

  const groups = groupsResponse?.data ?? [];
  // Cascading Group -> Sub-Group: track the selected group locally, driven by FormMaster's
  // onChange callback (fires on every user-driven field change) — see frontend-integration.md.
  const [selectedGroupId, setSelectedGroupId] = useState("");

  useEffect(() => {
    if (isEditMode && itemData?.accountGroupId) setSelectedGroupId(itemData.accountGroupId);
  }, [isEditMode, itemData]);

  const groupOptions = useMemo(
    () => groups.map((g) => ({ label: `${g.code} - ${g.name}`, value: g.id })),
    [groups]
  );
  const subGroupOptions = useMemo(() => {
    const group = groups.find((g) => g.id === selectedGroupId);
    return (group?.subGroups ?? []).map((sg) => ({ label: `${sg.code} - ${sg.name}`, value: sg.id }));
  }, [groups, selectedGroupId]);
  const subLedgerOptions = useMemo(
    () => [NONE_OPTION, ...(subLedgerResponse?.data ?? []).map((s) => ({ label: `${s.code} - ${s.name}`, value: s.id }))],
    [subLedgerResponse, NONE_OPTION]
  );
  const costCentreOptions = useMemo(
    () => [NONE_OPTION, ...(costCentreResponse?.data ?? []).map((c) => ({ label: `${c.code} - ${c.name}`, value: c.id }))],
    [costCentreResponse, NONE_OPTION]
  );

  useEffect(() => {
    if (isEditMode && itemData) setFormKey((prev) => prev + 1);
  }, [isEditMode, itemData]);

  const formFields = getAccountForm(isEditMode, t, { groupOptions, subGroupOptions, subLedgerOptions, costCentreOptions });

  const handleFormChange = (values) => {
    if (!isEditMode && values.accountGroupId && values.accountGroupId !== selectedGroupId) {
      setSelectedGroupId(values.accountGroupId);
      formRef.current?.setValue("accountSubGroupId", "");
    }
  };

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    const common = {
      name: v.name,
      shortName: v.shortName || null,
      fullName: v.fullName || null,
      subLedgerTypeId: v.subLedgerTypeId || null,
      costCentreId: v.costCentreId || null,
      normalBalance: v.normalBalance,
      relatedAccountCode: v.relatedAccountCode || null,
      specialDescription: v.specialDescription || null,
      requiresAnalysisCode: v.requiresAnalysisCode === "1",
      requiresCostCentre: v.requiresCostCentre === "1",
      isExpenseAccount: v.isExpenseAccount === "1",
      allowInterUnit: v.allowInterUnit === "1",
      isDisplayInReports: v.isDisplayInReports !== "0",
    };

    try {
      if (isEditMode) {
        const result = await updateItem({
          id,
          ...common,
          isTransactionLocked: v.isTransactionLocked === "1",
          isPaymentStopped: v.isPaymentStopped === "1",
          isActive: v.isActive === "1",
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeChartOfAccounts.messages.updated"));
      } else {
        if (!v.accountSubGroupId) return handleApiError(t("financeChartOfAccounts.messages.selectSubGroup"));
        const result = await createItem({
          prefix: v.prefix,
          accountSubGroupId: v.accountSubGroupId,
          ...common,
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeChartOfAccounts.messages.created"));
      }
      router.push("/dashboard/financeChartOfAccounts");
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
      <Link href="/dashboard/financeChartOfAccounts" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeChartOfAccounts.create.pageTitle")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{isEditMode ? t("financeChartOfAccounts.create.updateTitle") : t("financeChartOfAccounts.create.createTitle")}</CardTitle>
            <CardDescription>
              {isEditMode ? <bdi>{itemData?.code}</bdi> : t("financeChartOfAccounts.create.codeHint")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              onChange={handleFormChange}
              initialValues={
                isEditMode && itemData
                  ? {
                      name: itemData.name,
                      shortName: itemData.shortName || "",
                      fullName: itemData.fullName || "",
                      accountGroupId: itemData.accountGroupId,
                      accountSubGroupId: itemData.accountSubGroupId,
                      subLedgerTypeId: itemData.subLedgerTypeId || "",
                      costCentreId: itemData.costCentreId || "",
                      normalBalance: itemData.normalBalance,
                      relatedAccountCode: itemData.relatedAccountCode || "",
                      specialDescription: itemData.specialDescription || "",
                      requiresAnalysisCode: itemData.requiresAnalysisCode ? "1" : "0",
                      requiresCostCentre: itemData.requiresCostCentre ? "1" : "0",
                      isExpenseAccount: itemData.isExpenseAccount ? "1" : "0",
                      allowInterUnit: itemData.allowInterUnit ? "1" : "0",
                      isDisplayInReports: itemData.isDisplayInReports ? "1" : "0",
                      isTransactionLocked: itemData.isTransactionLocked ? "1" : "0",
                      isPaymentStopped: itemData.isPaymentStopped ? "1" : "0",
                      isActive: itemData.isActive ? "1" : "0",
                    }
                  : {
                      normalBalance: "Dr",
                      isDisplayInReports: "1",
                      requiresAnalysisCode: "0",
                      requiresCostCentre: "0",
                      isExpenseAccount: "0",
                      allowInterUnit: "0",
                    }
              }
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeChartOfAccounts")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger">{isEditMode ? t("financeChartOfAccounts.create.updateButton") : t("financeChartOfAccounts.create.saveButton")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountCreatePage;
