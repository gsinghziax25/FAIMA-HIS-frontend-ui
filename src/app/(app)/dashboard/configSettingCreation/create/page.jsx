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
  useAddConfigSettingsMutation,
  useConfigSettingsByIdQuery,
  useEditConfigSettingsMutation,
  useConfigsQuery,
} from "@/features/api/configApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getConfigmasterFormFields } from "../constants";
import { useT } from "@/lib/i18n/useT";

const toBooleanValue = (value) =>
  value === true ||
  value === 1 ||
  String(value).trim().toLowerCase() === "true" ||
  String(value).trim() === "1";

const toRadioOptionValue = (value) => (toBooleanValue(value) ? "1" : "0");

const ConfigSettingsCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("configSettingsId");
  const isEditMode = Boolean(id);
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const { data: configSettingsById } = useConfigSettingsByIdQuery(
    { id },
    { skip: !id }
  );

  const { data: configMasters } = useConfigsQuery();

  const [addConfigSettings] = useAddConfigSettingsMutation();
  const [editConfigSettings] = useEditConfigSettingsMutation();

  // ✅ CONFIG MASTER OPTIONS
  const configMasterOptions = useMemo(
    () =>
      configMasters?.data?.map((item) => ({
        label: item.configMasterDisplayName,
        value: item.id,
      })) || [],
    [configMasters]
  );

  const formFields = useMemo(
    () => getConfigmasterFormFields(isEditMode, configMasterOptions, t),
    [isEditMode, configMasterOptions, t]
  );

  const initialValues = useMemo(
    () =>
      configSettingsById?.data
        ? {
            configMasterId: configSettingsById.data.configMasterId,
            prefix: configSettingsById.data.prefix,
            sufix: configSettingsById.data.sufix || "",
            beginFrom: configSettingsById.data.beginFrom,
            codeLength: configSettingsById.data.codeLength,
            isPrefillZero: toRadioOptionValue(
              configSettingsById.data.isPrefillZero
            ),
            startDate: configSettingsById.data.startDate?.split("T")[0],
            endDate: configSettingsById.data.endDate?.split("T")[0],
            isActive: toRadioOptionValue(configSettingsById.data.isActive),
            isDelete: configSettingsById.data.isDelete ? "1" : "2",
          }
        : {},
    [configSettingsById]
  );

  useEffect(() => {
    if (configSettingsById?.data) {
      setFormKey((prev) => prev + 1);
    }
  }, [configSettingsById]);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const raw = formRef.current.getValues();

    const rawUser = localStorage.getItem("hisuser");
    const user = rawUser ? JSON.parse(rawUser) : null;

    const payload = {
      configMasterId: raw.configMasterId,
      prefix: raw.prefix,
      sufix: raw.sufix,
      beginFrom: Number(raw.beginFrom),
      codeLength: Number(raw.codeLength),

      isPrefillZero: toBooleanValue(raw.isPrefillZero),

      startDate: new Date(raw.startDate).toISOString(),
      endDate: new Date(raw.endDate).toISOString(),

      isActive: toBooleanValue(raw.isActive),
      isDelete: raw.isDelete === "1",

      tenantId: user?.userData?.user?.tenantId,
      entityId: user?.userData?.user?.selectedEntityId,

      ...(isEditMode
        ? {
            id: id,
            modifyBy: user?.userData?.user?.id,
            modifyOn: new Date().toISOString(),
          }
        : {
            createdBy: user?.userData?.user?.id,
            createdOn: new Date().toISOString(),
          }),
    };

    try {
      const res = isEditMode
        ? await editConfigSettings({ payload })
        : await addConfigSettings({ payload });

      if (res?.error) {
        handleApiError(res?.error?.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("configSettingCreation.messages.updated")
          : t("configSettingCreation.messages.created")
      );

      router.push("/dashboard/configSettingCreation");
    } catch (err) {
      console.error(err);
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard/configSettingCreation"
          className="my-5 flex items-center gap-2"
        >
          <GoArrowLeft className="w-5 h-5 rtl:rotate-180" /> {t("common.back")}
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-6 text-primary">
        {isEditMode ? t("configSettingCreation.create.updateTitle") : t("configSettingCreation.create.createTitle")}
      </h1>

      <Card className="border-2 border-primary shadow-lg">
        <CardHeader>
          <CardTitle>
            {isEditMode ? t("configSettingCreation.create.updateTitle") : t("configSettingCreation.create.addTitle")}
          </CardTitle>
          <CardDescription>{t("configSettingCreation.create.description")}</CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={formFields}
            initialValues={initialValues}
            onSubmit={handleSubmit}
            title=""
            actions={
              <>
                <Button
                  type="button"
                  variant="dangerOutline"
                  onClick={() => formRef.current?.reset()}
                >
                  {t("common.reset")}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    router.push("/dashboard/configSettingCreation")
                  }
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit" variant="danger">
                  {isEditMode
                    ? t("configSettingCreation.create.updateButton")
                    : t("configSettingCreation.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ConfigSettingsCreatePage;
