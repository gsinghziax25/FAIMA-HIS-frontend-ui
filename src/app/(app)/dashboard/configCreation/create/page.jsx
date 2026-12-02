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
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useAddConfigMutation,
  useConfigByIdQuery,
  useConfigTypeQuery,
  useEditConfigMutation,
} from "@/features/api/configApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getConfigCreationForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const toBooleanRadioValue = (value) =>
  value === true ||
  value === 1 ||
  String(value).trim().toLowerCase() === "true" ||
  String(value).trim() === "1";

const ConfigCreationCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("configId");

  const {
    data: configById,
    isLoading: configByIdLoading,
    isFetching: configByIdFetching,
  } = useConfigByIdQuery({ id }, { skip: !id });

  const {
    data: configType,
    isLoading: configTypeLoading,
    isError: configTypeError,
  } = useConfigTypeQuery();

  const [addConfig] = useAddConfigMutation();
  const [editConfig] = useEditConfigMutation();
  const isEditMode = Boolean(id);

  useEffect(() => {
    if (isEditMode && configById === undefined) return;

    if (isEditMode && configById === false) {
      router.push("/dashboard/configCreation");
    }
  }, [isEditMode, configById, router]);

  const configTypeOptions = useMemo(
    () =>
      configType?.data
        ?.filter((type) => type.isActive === true)
        ?.map((e) => ({
          label: e.configTypeName,
          value: e.id,
        })) || [],
    [configType]
  );

  const formFields = useMemo(
    () => getConfigCreationForm(configTypeOptions, isEditMode, t),
    [configTypeOptions, isEditMode, t]
  );

  const initialValues = useMemo(() => {
    if (!configById?.data) return {};

    return {
      configName: configById.data.configMasterDisplayName,
      configType: configById.data.configTypeId,
      isMaster: toBooleanRadioValue(configById.data.isMaster),
      isAccount: toBooleanRadioValue(configById.data.isAccount),
      isTran: toBooleanRadioValue(configById.data.isTran),
      isPolicy: toBooleanRadioValue(configById.data.isPolicy),
      isInventory: toBooleanRadioValue(configById.data.isInventory),
      isReport: toBooleanRadioValue(configById.data.isReport),
      active: toBooleanRadioValue(configById.data.isActive),
      delete: toBooleanRadioValue(configById.data.isDelete),
      description: configById.data.configMasterDescription,
    };
  }, [configById]);

  const isFormReady =
    !isEditMode ||
    (!configByIdLoading && !configByIdFetching && configById?.data);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const values = form3Ref.current.getValues();

    const commonPayload = {
      configMasterName: values.configName,
      configMasterDisplayName: values.configName,
      configMasterDescription: values.description,
      configTypeId: values.configType,
      isMaster: toBooleanRadioValue(values.isMaster),
      isAccount: toBooleanRadioValue(values.isAccount),
      isTran: toBooleanRadioValue(values.isTran),
      isPolicy: toBooleanRadioValue(values.isPolicy),
      isInventory: toBooleanRadioValue(values.isInventory),
      isReport: toBooleanRadioValue(values.isReport),
      isActive: toBooleanRadioValue(values.active),
      isDelete: toBooleanRadioValue(values.delete),
    };

    const payload = isEditMode
      ? buildUpdatePayload({ ...commonPayload, id })
      : buildCreatePayload({ ...commonPayload });

    console.log("FINAL PAYLOAD:", payload);

    const data = isEditMode
      ? await editConfig({ payload })
      : await addConfig({ payload });

    if (data?.error) {
      handleApiError(data?.error?.data?.title);
      return;
    }

    if (data) {
      handleApiSuccess(
        isEditMode
          ? t("configCreation.messages.updated")
          : t("configCreation.messages.created")
      );

      router.push("/dashboard/configCreation");
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/configCreation"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">
          Add Configuration Creation Form
        </h1> */}

        <div className="border-0 shadow-lg pt-0">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("configCreation.create.updateTitle")
                  : t("configCreation.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("configCreation.create.description")}</CardDescription>
            </CardHeader>

            <CardContent className="px-0">
              {!isFormReady ? (
                <div className="p-6 text-center text-muted-foreground">
                  {t("common.loading")}
                </div>
              ) : (
                <FormMaster
                  key={isEditMode ? `edit-${id}` : `create-${form3Key}`}
                  ref={form3Ref}
                  fields={formFields}
                  initialValues={initialValues}
                  onSubmit={handleTab3Submit}
                  title=""
                  actions={
                    <>
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => form3Ref.current?.reset()}
                      >
                        {t("common.reset")}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push("/dashboard/configCreation")}
                      >
                        {t("common.cancel")}
                      </Button>

                      <Button type="submit" variant="danger">
                        {isEditMode
                          ? t("configCreation.create.updateButton")
                          : t("configCreation.create.saveButton")}
                      </Button>
                    </>
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default ConfigCreationCreatePage;
