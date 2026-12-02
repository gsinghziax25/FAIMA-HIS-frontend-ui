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
  useGetProviderNurseMappingByIdQuery,
  useCreateProviderNurseMappingMutation,
  useUpdateProviderNurseMappingMutation,
} from "@/features/api/providerNurseApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getProviderNurseFormValues } from "../constants";
import { useDoctorList } from "@/hooks/useAsyncOptions/useDoctorList";
import { useNurseList } from "@/hooks/useAsyncOptions/useNurseList";

const LIST_ROUTE = "/dashboard/providerNurseMapping";

const ProviderNurseMappingForm = () => {
  const t = useT("provider");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const id = useSearchParams().get("mappingId");
  const isEditMode = Boolean(id);

  const { data: mappingById, isFetching } = useGetProviderNurseMappingByIdQuery(
    id,
    {
      skip: !id,
    }
  );
  const mappingData = mappingById?.data;

  const [createMapping, { isLoading: isCreating }] =
    useCreateProviderNurseMappingMutation();
  const [updateMapping, { isLoading: isUpdating }] =
    useUpdateProviderNurseMappingMutation();
  const isSubmitting = isCreating || isUpdating;

  const loadDoctorOptions = useDoctorList();
  const loadNurseOptions = useNurseList();

  const fields = getProviderNurseFormValues(
    isEditMode,
    loadDoctorOptions,
    loadNurseOptions,
    mappingData,
    t
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const { doctorId, nurseId, isActive } = formRef.current.getValues();

    const common = {
      doctorId,
      nurseId,
      isActive: isEditMode ? isActive === "1" : true,
      isDelete: false,
    };

    const payload = isEditMode
      ? buildUpdatePayload({ ...common, id })
      : buildCreatePayload(common);

    try {
      // These mutations take the body directly (query: (payload) => ...)
      const res = isEditMode
        ? await updateMapping(payload)
        : await createMapping(payload);

      if (res?.error) {
        handleApiError(res.error.data || res.error);
        return;
      }

      if (res?.data?.success === false || res?.data?.isSuccess === false) {
        handleApiError(res.data);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("providerNurseMapping.messages.updated")
          : t("providerNurseMapping.messages.created")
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
              ? t("providerNurseMapping.create.updateTitle")
              : t("providerNurseMapping.create.createTitle")}
          </CardTitle>
          <CardDescription>
            {t("providerNurseMapping.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={fields}
            initialValues={
              isEditMode
                ? {
                    doctorId: mappingData.doctorId,
                    nurseId: mappingData.nurseId,
                    isActive: mappingData.isActive ? "1" : "2",
                  }
                : { isActive: "1" }
            }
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
                    ? t("providerNurseMapping.create.updateButton")
                    : t("providerNurseMapping.create.saveButton")}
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
    <ProviderNurseMappingForm />
  </Suspense>
);

export default Page;
