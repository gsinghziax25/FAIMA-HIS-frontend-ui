"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoArrowLeft } from "react-icons/go";

import PageWrapper from "@/components/layout/PageWrapper";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDelegationModuleForm } from "./constant";
import { buildCreatePayload, buildUpdatePayload } from "@/utils/buildPayloadMeta";
import {
  useDelegationModuleByIdQuery,
  useDelegationModulePostMutation,
  useDelegationModulePutMutation,
} from "@/features/api/delegationApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const masterPath = "/dashboard/delegationModuleMaster";

const Page = () => {
  const t = useT("access");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);
  const formRef = useRef(null);

  const {
    data: delegationModuleById,
    error,
    isLoading: isDelegationModuleLoading,
  } = useDelegationModuleByIdQuery({ id }, { skip: !id });

  const [createDelegationModule, { isLoading: isCreating }] =
    useDelegationModulePostMutation();
  const [updateDelegationModule, { isLoading: isUpdating }] =
    useDelegationModulePutMutation();

  useEffect(() => {
    if (isEditMode && error?.status === 404) router.replace(masterPath);
  }, [error, isEditMode, router]);

  useEffect(() => {
    if (
      isEditMode &&
      !isDelegationModuleLoading &&
      delegationModuleById &&
      !delegationModuleById.data
    ) {
      router.replace(masterPath);
    }
  }, [delegationModuleById, isDelegationModuleLoading, isEditMode, router]);

  const handleSubmit = async () => {
    const isValid = await formRef.current?.validate();
    if (!isValid) return;

    const values = formRef.current?.getValues();
    const commonPayload = {
      delegationName: values.delegationName?.trim(),
      tableName: values.tableName?.trim(),
      delegationCode: values.delegationCode?.trim(),
      isActive: values.isActive === "1",
      isDelete: false,
    };

    try {
      const response = isEditMode
        ? await updateDelegationModule(buildUpdatePayload({ ...commonPayload, id }))
        : await createDelegationModule(buildCreatePayload(commonPayload));

      if (response?.error) {
        handleApiError(
          response.error?.data?.message ||
            response.error?.data?.title ||
            response.error?.error ||
            t("workflow.common.error")
        );
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("workflow.module.messages.updated")
          : t("workflow.module.messages.created")
      );
      router.push(masterPath);
    } catch (submitError) {
      handleApiError(
        submitError?.data?.message || submitError?.message || t("workflow.common.error")
      );
    }
  };

  const moduleData = delegationModuleById?.data;
  const initialValues = moduleData
    ? {
        delegationName: moduleData.delegationName || "",
        tableName: moduleData.tableName || "",
        delegationCode: moduleData.delegationCode || "",
        isActive: moduleData.isActive ? "1" : "0",
      }
    : {
        delegationName: "",
        tableName: "",
        delegationCode: "",
        isActive: "1",
      };

  if (isEditMode && isDelegationModuleLoading) {
    return (
      <PageWrapper>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-sm text-gray-500">
            {t("workflow.module.create.loading")}
          </p>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div>
        <Link
          href={masterPath}
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
          {t("common.back")}
        </Link>

        <Card className="pt-0">
          <CardHeader className="overflow-hidden rounded-t-lg border-b border-gray-300 p-6">
            <CardTitle className="text-2xl">
              {isEditMode
                ? t("workflow.module.create.updateTitle")
                : t("workflow.module.create.createTitle")}
            </CardTitle>
            <CardDescription>
              {t("workflow.module.create.description")}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-0">
            <FormMaster
              ref={formRef}
              fields={getDelegationModuleForm(isEditMode, t)}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button type="button" variant="dangerOutline" onClick={() => formRef.current?.reset()} disabled={isCreating || isUpdating}>
                    {t("common.reset")}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.push(masterPath)} disabled={isCreating || isUpdating}>
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger" disabled={isCreating || isUpdating}>
                    {isCreating || isUpdating
                      ? t("common.saving")
                      : isEditMode
                      ? t("workflow.module.create.updateButton")
                      : t("workflow.module.create.saveButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default Page;
