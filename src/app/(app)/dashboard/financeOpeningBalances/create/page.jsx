"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import React, { useCallback, useRef, useState, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useAccountingPeriodsQuery } from "@/features/api/financeVouchersMastersApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import {
  useOpeningBalanceByIdQuery,
  useCreateOpeningBalanceMutation,
  useUpdateOpeningBalanceMutation,
} from "@/features/api/financeOpeningBalanceApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const OpeningBalanceCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: itemById } = useOpeningBalanceByIdQuery(id, { skip: !id });
  const { data: periodsResponse } = useAccountingPeriodsQuery();
  const [triggerSearchAccounts] = useLazySearchAccountsQuery();
  const [createOpeningBalance, { isLoading: isSaving }] = useCreateOpeningBalanceMutation();
  const [updateOpeningBalance, { isLoading: isUpdating }] = useUpdateOpeningBalanceMutation();

  const item = itemById?.data;

  const periodOptions = useMemo(
    () => (periodsResponse?.data ?? []).map((p) => ({ label: `${p.code} - ${p.name}`, value: p.id })),
    [periodsResponse]
  );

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

  const fields = [
    {
      name: "accountId",
      label: t("financeOpeningBalances.form.account"),
      type: "asyncSelect",
      required: true,
      gridCols: 1,
      loadOptions: loadAccountOptions,
      disabled: isEditMode,
    },
    {
      name: "accountingPeriodId",
      label: t("financeOpeningBalances.form.period"),
      type: "select",
      required: true,
      gridCols: 1,
      options: periodOptions,
      disabled: isEditMode,
    },
    {
      name: "drCr",
      label: t("financeOpeningBalances.form.type"),
      type: "select",
      required: true,
      gridCols: 1,
      options: [
        { label: t("financeOpeningBalances.drCr.debit"), value: "Dr" },
        { label: t("financeOpeningBalances.drCr.credit"), value: "Cr" },
      ],
    },
    { name: "amount", label: t("financeOpeningBalances.form.amount"), type: "float", required: true, gridCols: 1, min: 0.01 },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("financeOpeningBalances.form.active"),
            type: "radio",
            options: [
              { label: t("financeOpeningBalances.status.active"), value: "1" },
              { label: t("financeOpeningBalances.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
        ]
      : []),
  ];

  const handleSave = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    try {
      if (isEditMode) {
        const result = await updateOpeningBalance({
          id,
          amount: Number(v.amount),
          drCr: v.drCr,
          isActive: v.isActive === "1",
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeOpeningBalances.messages.updated"));
      } else {
        const result = await createOpeningBalance({
          accountId: v.accountId,
          accountingPeriodId: v.accountingPeriodId,
          amount: Number(v.amount),
          drCr: v.drCr,
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeOpeningBalances.messages.created"));
      }
      router.push("/dashboard/financeOpeningBalances");
    } catch (error) {
      handleApiError(error);
    }
  };

  if (isEditMode && !item) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  const initialValues = isEditMode && item
    ? {
        accountId: item.accountId,
        accountingPeriodId: item.accountingPeriodId,
        drCr: item.amount < 0 ? "Cr" : "Dr",
        amount: Math.abs(item.amount),
        isActive: item.isActive ? "1" : "0",
      }
    : { drCr: "Dr" };

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard/financeOpeningBalances" className="text-gray-400 hover:text-gray-600 shrink-0">
            <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Link>
          <h1 className="text-base font-semibold text-gray-800 truncate">
            {isEditMode ? t("financeOpeningBalances.create.updateTitle") : t("financeOpeningBalances.create.createTitle")}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push("/dashboard/financeOpeningBalances")}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleSave} disabled={isSaving || isUpdating}>
            {isEditMode ? t("financeOpeningBalances.create.updateButton") : t("financeOpeningBalances.create.saveButton")}
          </Button>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-3xl">
        <div className="rounded-md border border-gray-200 bg-white px-4 pt-3">
          <FormMaster key={item?.id ?? "new"} ref={formRef} fields={fields} initialValues={initialValues} title="" />
        </div>
      </div>
    </div>
  );
};

export default OpeningBalanceCreatePage;
