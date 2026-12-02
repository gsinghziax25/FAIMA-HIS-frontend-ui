"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useUsersQuery } from "@/features/api/usersApi";
import { useDayBookTypesQuery } from "@/features/api/financeVouchersMastersApi";
import {
  useApprovalRouteByIdQuery,
  useCreateApprovalRouteMutation,
  useUpdateApprovalRouteMutation,
} from "@/features/api/financeVouchersMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getApprovalRouteForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const ApprovalRouteCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: byId } = useApprovalRouteByIdQuery(id, { skip: !id });
  const { data: dayBookTypesResponse } = useDayBookTypesQuery();
  const { data: usersData } = useUsersQuery({ refetchOnMountOrArgChange: true });
  const [createItem] = useCreateApprovalRouteMutation();
  const [updateItem] = useUpdateApprovalRouteMutation();
  const itemData = byId?.data;

  const dayBookTypeOptions = useMemo(
    () => (dayBookTypesResponse?.data ?? []).map((d) => ({ label: `${d.code} - ${d.name}`, value: d.id })),
    [dayBookTypesResponse]
  );
  const userOptions = useMemo(
    () =>
      (usersData?.data ?? []).map((u) => ({
        label: [u.salutation, u.firstname, u.lastname].filter(Boolean).join(" ") || u.userName,
        value: u.id,
      })),
    [usersData]
  );

  useEffect(() => {
    if (isEditMode && itemData) setFormKey((prev) => prev + 1);
  }, [isEditMode, itemData]);

  const formFields = getApprovalRouteForm(isEditMode, t, { dayBookTypeOptions, userOptions });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;
    const v = formRef.current.getValues();

    try {
      if (isEditMode) {
        const result = await updateItem({
          id,
          sequenceNo: Number(v.sequenceNo),
          approverUserId: v.approverUserId,
          ceilingAmount: Number(v.ceilingAmount),
          isActive: v.isActive === "1",
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeApprovalRoutes.messages.updated"));
      } else {
        const result = await createItem({
          dayBookTypeId: v.dayBookTypeId,
          sequenceNo: Number(v.sequenceNo),
          approverUserId: v.approverUserId,
          ceilingAmount: Number(v.ceilingAmount),
        });
        if (result?.error) return handleApiError(result.error?.data?.message || result.error);
        handleApiSuccess(t("financeApprovalRoutes.messages.created"));
      }
      router.push("/dashboard/financeApprovalRoutes");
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
      <Link href="/dashboard/financeApprovalRoutes" className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" /> {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">{t("financeApprovalRoutes.create.heading")}</h1>
      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{isEditMode ? t("financeApprovalRoutes.create.updateTitle") : t("financeApprovalRoutes.create.createTitle")}</CardTitle>
            <CardDescription>{t("financeApprovalRoutes.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              initialValues={
                isEditMode && itemData
                  ? {
                      dayBookTypeId: itemData.dayBookTypeId,
                      sequenceNo: itemData.sequenceNo,
                      approverUserId: itemData.approverUserId,
                      ceilingAmount: itemData.ceilingAmount,
                      isActive: itemData.isActive ? "1" : "0",
                    }
                  : {}
              }
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => { formRef.current?.reset(); setFormKey((p) => p + 1); }}>{t("common.reset")}</Button>
                  <Button type="button" variant="outline" onClick={() => router.push("/dashboard/financeApprovalRoutes")}>{t("common.cancel")}</Button>
                  <Button type="submit" variant="danger">{isEditMode ? t("financeApprovalRoutes.create.updateButton") : t("common.save")}</Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ApprovalRouteCreatePage;
