"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";

import PageWrapper from "@/components/layout/PageWrapper";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useConfigsQuery } from "@/features/api/configApi";
import {
    useDelegationConfigMappingByIdQuery,
  useDelegationConfigMappingPostMutation,
  useDelegationConfigMappingPutMutation,
} from "@/features/api/delegationApi";
import useDelegationModuleList from "@/hooks/useAsyncOptions/useDelegationModuleList";
import { useRouter, useSearchParams } from "next/navigation";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, buildUpdatePayload } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

const masterPath = "/dashboard/delegationConfigMapping";

const Page = () => {
  const t = useT("access");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);
  const formRef = useRef(null);
  const [selectedNames, setSelectedNames] = useState({
    delegationModuleName: "",
    configMasterName: "",
  });

  const {
    data: delegationConfigMappingById,
    error,
    isLoading: isDelegationConfigMappingLoading,
  } = useDelegationConfigMappingByIdQuery({ id }, { skip: !id });
  const mappingData = delegationConfigMappingById?.data;

  const { data: config } = useConfigsQuery({ PageNumber: 1, PageSize: 100 });
  const delegationModuleList = useDelegationModuleList();

  const [createDelegationConfigMapping, { isLoading: isCreating }] = useDelegationConfigMappingPostMutation();

  const [updateDelegationConfigMapping, { isLoading: isUpdating }] = useDelegationConfigMappingPutMutation();

  const configMasterOptions = useMemo(
    () =>
      config?.data
        ?.filter((item) => item?.isActive === true)
        .map((item) => ({
          label: item.configMasterName,
          value: item.id,
        })) ?? [],
    [config?.data]
  );

  useEffect(() => {
    if (mappingData) {
      setSelectedNames({
        delegationModuleName: mappingData.delegationModuleName || "",
        configMasterName: mappingData.configMasterName || "",
      });
    }
  }, [mappingData]);

  useEffect(() => {
    if (isEditMode && error?.status === 404) router.replace(masterPath);
  }, [error, isEditMode, router]);

  useEffect(() => {
    if (isEditMode && !isDelegationConfigMappingLoading && delegationConfigMappingById && !mappingData) {
      router.replace(masterPath);
    }
  }, [delegationConfigMappingById, isDelegationConfigMappingLoading, isEditMode, mappingData, router]);

  const formFields = useMemo(
    () => [
      {
        name: "delegationModuleId",
        label: t("workflow.configMapping.form.delegationModule"),
        type: "asyncSelect",
        loadOptions: delegationModuleList,
        getOptionValue: (option) => option.id,
        getOptionLabel: (option) => option.delegationName || option.delegationModuleName || "-",
        defaultOptions: isEditMode && mappingData ? [{
          id: mappingData.delegationModuleId,
          delegationName: mappingData.delegationModuleName,
        }] : [],
        onChange: (_, option) => setSelectedNames((current) => ({
          ...current,
          delegationModuleName: option?.delegationName || option?.delegationModuleName || "",
        })),
        required: true,
        gridCols: 1,
      },
      {
        name: "configMasterId",
        label: t("workflow.configMapping.form.configMaster"),
        type: "select",
        options: configMasterOptions,
        onChange: (_, option) => setSelectedNames((current) => ({
          ...current,
          configMasterName: option?.label || option?.configMasterName || "",
        })),
        required: true,
        gridCols: 1,
      },
      {
        name: "isDelegation",
        label: t("workflow.configMapping.form.delegation"),
        type: "radio",
        options: [{ label: t("common.yes"), value: "1" }, { label: t("common.no"), value: "0" }],
        required: true,
        gridCols: 1,
      },
      ...(isEditMode ? [{
        name: "isActive",
        label: t("workflow.configMapping.form.active"),
        type: "radio",
        options: [{ label: t("workflow.common.active"), value: "1" }, { label: t("workflow.common.inactive"), value: "0" }],
        required: true,
        gridCols: 1,
      }] : []),
    ],
    [configMasterOptions, delegationModuleList, isEditMode, mappingData, t]
  );

  const handleSubmit = async () => {
    const isValid = await formRef.current?.validate();
    if (!isValid) return;

    const values = formRef.current?.getValues();
    const commonPayload = {
      delegationModuleId: values.delegationModuleId,
      configMasterId: values.configMasterId,
      delegationModuleName: selectedNames.delegationModuleName || mappingData?.delegationModuleName || "",
      configMasterName: selectedNames.configMasterName || configMasterOptions.find((option) => option.value === values.configMasterId)?.label || mappingData?.configMasterName || "",
      isDelegation: values.isDelegation === "1",
      isActive: isEditMode ? values.isActive === "1" : true,
      isDelete: false,
    };

    try {
      const response = isEditMode
        ? await updateDelegationConfigMapping(buildUpdatePayload({ ...commonPayload, id }))
        : await createDelegationConfigMapping(buildCreatePayload(commonPayload));

      if (response?.error) {
        handleApiError(response.error?.data?.message || response.error?.data?.title || response.error?.error || t("workflow.common.error"));
        return;
      }

      handleApiSuccess(isEditMode ? t("workflow.configMapping.messages.updated") : t("workflow.configMapping.messages.created"));
      router.push(masterPath);
    } catch (submitError) {
      handleApiError(submitError?.data?.message || submitError?.message || t("workflow.common.error"));
    }
  };

  const initialValues = mappingData
    ? {
        delegationModuleId: mappingData.delegationModuleId || "",
        configMasterId: mappingData.configMasterId || "",
        isDelegation: mappingData.isDelegation ? "1" : "0",
        isActive: mappingData.isActive ? "1" : "0",
      }
    : { isDelegation: "1", isActive: "1" };

  if (isEditMode && isDelegationConfigMappingLoading) {
    return <PageWrapper><div className="flex min-h-[400px] items-center justify-center"><p className="text-sm text-gray-500">{t("workflow.configMapping.create.loading")}</p></div></PageWrapper>;
  }

  return (
    <PageWrapper>
      <div>
        <Link href={masterPath} className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)">
          <GoArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
          {t("common.back")}
        </Link>
        <Card className="pt-0">
          <CardHeader className="overflow-hidden rounded-t-lg border-b border-gray-300 p-6">
            <CardTitle className="text-2xl">{isEditMode ? t("workflow.configMapping.create.updateTitle") : t("workflow.configMapping.create.createTitle")}</CardTitle>
            <CardDescription>{t("workflow.configMapping.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              ref={formRef}
              fields={formFields}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={<>
                <Button type="button" variant="dangerOutline" onClick={() => formRef.current?.reset()} disabled={isCreating || isUpdating}>{t("common.reset")}</Button>
                <Button type="button" variant="outline" onClick={() => router.push(masterPath)} disabled={isCreating || isUpdating}>{t("common.cancel")}</Button>
                <Button type="submit" variant="danger" disabled={isCreating || isUpdating}>
                  {isCreating || isUpdating ? t("common.saving") : isEditMode ? t("workflow.configMapping.create.updateButton") : t("workflow.configMapping.create.saveButton")}
                </Button>
              </>}
            />
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default Page;
