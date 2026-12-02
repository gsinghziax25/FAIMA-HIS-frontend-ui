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
import React, { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useTenantsByIdQuery,
  useTenantPostMutation,
  useTenantPUTMutation,
} from "@/features/api/tenantApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { showAlert } from "@/utils/sweetalert";
import { getTenantForm } from "../constants";
import { toBool } from "@/utils/helpers";
import { useT } from "@/lib/i18n/useT";

const TenantCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const id = useSearchParams().get("id");
  const isEditMode = Boolean(id);
  const tenantForm = useMemo(() => getTenantForm(isEditMode, t), [isEditMode, t]);

  const { data: tenantById } = useTenantsByIdQuery({ id }, { skip: !id });
  const [tenantPost, { error: createError }] = useTenantPostMutation();
  const [tenantPUT, { error: updateError }] = useTenantPUTMutation();
  const tenantByIdData = tenantById?.data;
  const isEditDataLoading = isEditMode && tenantByIdData === undefined;

  const initialFormValues = useMemo(
    () =>
      isEditMode && tenantByIdData
        ? {
            tenantName: tenantByIdData.tenantName,
            isActive: toBool(tenantByIdData.isActive),
            isDelete: toBool(tenantByIdData.isDelete),
          }
        : { tenantName: "", isActive: true, isDelete: false },
    [isEditMode, tenantByIdData]
  );

  useEffect(() => {
    if (isEditMode && tenantByIdData === undefined) return;
    if (isEditMode && !tenantByIdData) router.push("/dashboard/tenant");
  }, [isEditMode, tenantByIdData, router]);

  useEffect(() => {
    if (createError) {
      showAlert(
        "error",
        createError?.data?.message || t("tenant.messages.alreadyExists")
      );
    }
    if (updateError) {
      showAlert(
        "error",
        updateError?.data?.message || t("tenant.messages.updateFailed")
      );
    }
  }, [createError, updateError, t]);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const { tenantName, isActive, isDelete } = formRef.current.getValues();

    const payload = isEditMode
      ? buildUpdatePayload({
          tenantName,
          id,
          createdFrom: new Date().toISOString(),
          entityId: null,
          isActive: toBool(isActive),
          isDelete: toBool(isDelete),
        })
      : buildCreatePayload({
          createdFrom: new Date().toISOString(),
          tenantName,
        });

    try {
      const response = isEditMode
        ? await tenantPUT({ payload }).unwrap()
        : await tenantPost({ payload }).unwrap();

      if (response) {
        router.push("/dashboard/tenant");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link
        href="/dashboard/tenant"
        className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
        {t("common.back")}
      </Link>

      {/* <h1 className="text-2xl font-bold mb-6">Tenant Form</h1> */}

      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl">
            {isEditMode ? t("tenant.create.updateTitle") : t("tenant.create.createTitle")}
          </CardTitle>
          <CardDescription>{t("tenant.create.description")}</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {isEditDataLoading ? (
            <div className="px-6 py-8 text-sm text-gray-500">{t("common.loading")}</div>
          ) : (
            <FormMaster
              key={isEditMode ? `${id}-${tenantByIdData?.id}` : formKey}
              ref={formRef}
              fields={tenantForm}
              initialValues={initialFormValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  {!isEditMode && (
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => formRef.current?.reset()}
                    >
                      {t("common.reset")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/tenant")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isEditMode ? t("tenant.create.updateButton") : t("tenant.create.saveButton")}
                  </Button>
                </>
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TenantCreatePage;
