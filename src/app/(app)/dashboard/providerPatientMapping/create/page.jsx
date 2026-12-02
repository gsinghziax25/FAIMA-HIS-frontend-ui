"use client";
import {
  useCreateProviderPatientMappingMutation,
  useGetProviderPatientMappingByIdQuery,
  useGetProviderProfilesQuery,
  useUpdateProviderPatientMappingMutation,
} from "@/features/api/providerProfile";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { GoArrowLeft } from "react-icons/go";
import { getProviderPatientMappingForm } from "../constants";
import { useRef } from "react";
import { useState } from "react";
import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useAuth } from "@/hooks/useAuth";
import { handleApiSuccess } from "@/utils/alertServices";
import { usePatientList } from "@/hooks/usePatientList";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const ProviderPatientMappingCreatePage = () => {
  const t = useT("provider");
  const { user } = useAuth();
  const userId = user?.userData?.user?.id;
  const router = useRouter();
  const userName =
    `${user?.userData?.user?.firstname || ""} ${user?.userData?.user?.lastname || ""}`.trim();

  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const { data: initialData } = useGetProviderPatientMappingByIdQuery(id, {
    skip: !id,
  });
  const mappingData = initialData?.data;
  const { data: provider } = useGetProviderProfilesQuery();
  const [createProviderPatientMapping] = useCreateProviderPatientMappingMutation();
  const [updateProviderPatientMapping] = useUpdateProviderPatientMappingMutation();

  const loadPatients = usePatientList()
  const loadProvider = useProviderMasterList()

  const providerOptions =
    provider?.data
      ?.filter((p) => p.isActive === true)
      ?.map((p) => ({
        label: p.userFullName,
        value: p.id,
      })) || [];


  const assignmentTypeOptions = [
    {
      label: t(`providerPatientMapping.assignmentType.${keySlug("Primary")}`, {
        defaultValue: "Primary",
      }),
      value: "Primary",
    },
    {
      label: t(`providerPatientMapping.assignmentType.${keySlug("Secondary")}`, {
        defaultValue: "Secondary",
      }),
      value: "Secondary",
    },
    {
      label: t(`providerPatientMapping.assignmentType.${keySlug("Emergency")}`, {
        defaultValue: "Emergency",
      }),
      value: "Emergency",
    },
  ];
  
  function handlePatientChange(selectedOption, details) {
    formRef.current?.setValue("patientMRN", details?.mrnNumber || null);
  }

  const fields = getProviderPatientMappingForm(
    isEditMode,
    providerOptions,
    assignmentTypeOptions,
    loadPatients,
    mappingData,
    handlePatientChange,
    t
  );

  useEffect(() => {
    if (
      isEditMode &&
      mappingData &&
      providerOptions.length 
    ) {
      setFormKey((p) => p + 1);
    }
  }, [
    isEditMode,
    mappingData,
    providerOptions.length,
  ]);

  const handleSubmit = async () => {
    console.log("handle submit");
    const valid = await formRef.current?.validate();

    if (!valid) return;

    const values = formRef.current.getValues();

    const commonPayload = {
      providerId: values.providerId,
      // providerType: values.providerType,
      patientId: values.patientId,
      patientMRN: values.patientMRN,
      assignmentType: values.assignmentType,
      notes: values.notes || null,
      isActive: values.isActive === "yes",
      isDelete: false,
      assignedBy: userId,
      assignedByName: userName,
      assignedOn: new Date().toISOString(),
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...mappingData,
          ...commonPayload,
        });

        const response = await updateProviderPatientMapping(
          payload,
        ).unwrap();

        if (response) {
          handleApiSuccess(t("providerPatientMapping.messages.updated"));
          router.push("/dashboard/providerPatientMapping");
        }

      } else {
        const payload = buildCreatePayload(commonPayload);

        const response = await createProviderPatientMapping(payload).unwrap();

        if (response) {
          handleApiSuccess(t("providerPatientMapping.messages.created"));
          router.push("/dashboard/providerPatientMapping");
        }
      }
    } catch (error) {
      // handleApiError(
      //   error?.data?.message ||
      //     error?.data?.title ||
      //     `Failed to ${
      //       isEditMode ? "update" : "create"
      //     } Provider Patient Mapping`
      // );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex justify-between">
        <Link
          href="/dashboard/providerPatientMapping"
          className="my-5 group flex items-center gap-2 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="group-hover:-translate-x-1 transition-all rtl:rotate-180 rtl:group-hover:translate-x-1" />
          {t("common.back")}
        </Link>
      </div>

      <Card className="pt-0">
        <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("providerPatientMapping.create.updateTitle")
              : t("providerPatientMapping.create.createTitle")}
          </CardTitle>

          <CardDescription>
            {t("providerPatientMapping.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={fields}
            title=""
            initialValues={
              isEditMode
                ? {
                    providerType: mappingData?.providerType,
                    providerId: mappingData?.providerId,
                    patientId: mappingData?.patientId,
                    patientMRN: mappingData?.patientMRN,
                    assignmentType: mappingData?.assignmentType,
                    notes: mappingData?.notes || "",
                    isActive: mappingData?.isActive ? "yes" : "no",
                  }
                : {
                    assignmentType: "Primary",
                    isActive: "yes",
                  }
            }
            onSubmit={handleSubmit}
            actions={
              <>
                {!isEditMode && (
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => {
                      formRef.current?.reset();
                      setFormKey((p) => p + 1);
                    }}
                  >
                    {t("common.reset")}
                  </Button>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    router.push("/dashboard/providerPatientMapping")
                  }
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit" variant="danger">
                  {isEditMode
                    ? t("providerPatientMapping.create.updateButton")
                    : t("providerPatientMapping.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ProviderPatientMappingCreatePage;
