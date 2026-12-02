"use client";
import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoArrowLeft } from "react-icons/go";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useGetNurseModuleMappingByIdQuery,
  useCreateNurseModuleMappingMutation,
  useUpdateNurseModuleMappingMutation,
} from "@/features/api/providerNurseApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useIpdWardMasterList } from "@/hooks/useAsyncOptions/useIpdWardMasterList";
import { useTheatreList } from "@/hooks/useAsyncOptions/useTheatreList";
import { useEDZoneMasterList } from "@/hooks/useAsyncOptions/useEDZoneMasterList";
import {
  getNurseModuleFormValues,
  LOCATION_FIELD_BY_MODULE,
} from "../constants";
import { useGetNursesQuery } from "@/features/api/doctorApi";
import { useNurseList } from "@/hooks/useAsyncOptions/useNurseList";

const LIST_ROUTE = "/dashboard/nurseModuleMapping";
const LOCATION_FIELDS = ["wardId", "theatreId", "zoneId"];

const NurseModuleMappingForm = () => {
  const t = useT("provider");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const [selectedModule, setSelectedModule] = useState(null);

  const id = useSearchParams().get("mappingId");
  const isEditMode = Boolean(id);

  const { data: mappingById, isFetching } = useGetNurseModuleMappingByIdQuery(
    id,
    {
      skip: !id,
    }
  );
  const mappingData = mappingById?.data;

  const { data: nurses } = useGetNursesQuery();
  console.log("nurses", nurses);

  const [createMapping, { isLoading: isCreating }] =
    useCreateNurseModuleMappingMutation();
  const [updateMapping, { isLoading: isUpdating }] =
    useUpdateNurseModuleMappingMutation();
  const isSubmitting = isCreating || isUpdating;

  const loadProviderOptions = useNurseList();
  const loadWardOptions = useIpdWardMasterList();
  const loadTheatreOptions = useTheatreList();
  const loadZoneOptions = useEDZoneMasterList();

  const moduleType = selectedModule ?? mappingData?.moduleType ?? "IPD";

  const loadLocationOptions = {
    IPD: loadWardOptions,
    ICU: loadWardOptions,
    OT: loadTheatreOptions,
    ED: loadZoneOptions,
  }[moduleType];

  const fields = getNurseModuleFormValues({
    isEditMode,
    moduleType,
    onModuleChange: setSelectedModule,
    loadProviderOptions,
    loadLocationOptions,
    mappingData,
    t,
  });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const values = formRef.current.getValues();
    const locationField = LOCATION_FIELD_BY_MODULE[values.moduleType];

    const common = {
      providerId: values.providerId,
      moduleType: values.moduleType,
      isActive: isEditMode ? values.isActive === "1" : true,
      isDelete: false,
    };

    let payload;
    if (isEditMode) {
      // Update contract has all three ids: send the active one, null the others
      const locations = Object.fromEntries(
        LOCATION_FIELDS.map((f) => [f, f === locationField ? values[f] : null])
      );
      payload = buildUpdatePayload({
        ...common,
        ...locations,
        id,
        providerName: mappingData.providerName,
      });
    } else {
      payload = buildCreatePayload({
        ...common,
        [locationField]: values[locationField],
      });
    }

    try {
      const res = isEditMode
        ? await updateMapping(payload)
        : await createMapping(payload);

      if (res?.error) {
        handleApiError(res?.error?.data?.message);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("nurseModuleMapping.messages.updated")
          : t("nurseModuleMapping.messages.created")
      );
      router.push(LIST_ROUTE);
    } catch (error) {
      handleApiError(error);
    }
  };

  if (isEditMode && (isFetching || !mappingData)) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  const initialValues = isEditMode
    ? {
        providerId: mappingData.providerId,
        moduleType: mappingData.moduleType,
        [LOCATION_FIELD_BY_MODULE[mappingData.moduleType]]:
          mappingData[LOCATION_FIELD_BY_MODULE[mappingData.moduleType]],
        isActive: mappingData.isActive ? "1" : "2",
      }
    : { moduleType: "IPD", isActive: "1" };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link
        href={LIST_ROUTE}
        className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
        {t("common.back")}
      </Link>

      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 border-b border-gray-300">
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("nurseModuleMapping.create.updateTitle")
              : t("nurseModuleMapping.create.createTitle")}
          </CardTitle>

          <CardDescription>
            {t("nurseModuleMapping.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={fields}
            initialValues={initialValues}
            onSubmit={handleSubmit}
            title=""
            actions={
              <>
                {!isEditMode && (
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => {
                      formRef.current?.reset();
                      setSelectedModule(null);
                      setFormKey((k) => k + 1);
                    }}
                  >
                    {t("common.reset")}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(LIST_ROUTE)}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" variant="danger" disabled={isSubmitting}>
                  {isSubmitting
                    ? t("common.saving")
                    : isEditMode
                    ? t("nurseModuleMapping.create.updateButton")
                    : t("nurseModuleMapping.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

const Page = () => (
  <Suspense fallback={null}>
    <NurseModuleMappingForm />
  </Suspense>
);

export default Page;
