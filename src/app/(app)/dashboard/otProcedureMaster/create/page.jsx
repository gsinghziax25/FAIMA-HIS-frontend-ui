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
import React, { useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useGetSurgicalProcedureByIdQuery,
  useCreateSurgicalProcedureMutation,
  useUpdateSurgicalProcedureMutation,
} from "@/features/api/otApi";
import { useServiceMasterList } from "@/hooks/useAsyncOptions/useServiceMasterList";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getProcedureForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const ProcedureCreatePage = () => {
  const t = useT("ot");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("procedureId");
  const { data: procedureData } = useGetSurgicalProcedureByIdQuery(
    { id },
    { skip: !id }
  );
  console.log(procedureData?.data, "procedureData");
  const [createProcedure] = useCreateSurgicalProcedureMutation();
  const [updateProcedure] = useUpdateSurgicalProcedureMutation();
  const isEditMode = Boolean(id);
  const loadServices = useServiceMasterList();

  const procedureForm = getProcedureForm({
    loadServices,
    serviceId: procedureData?.data?.serviceId,
    serviceLabel: procedureData?.data
      ? `${procedureData.data.serviceName || ""}${
          procedureData.data.serviceCode
            ? ` (${procedureData.data.serviceCode})`
            : ""
        }`
      : "",
    isEditMode,
    t,
  });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      serviceId: rawValues.serviceId,
      anesthesiaType: rawValues.anesthesiaType || null,
      grade: rawValues.grade || null,
      requiresImplant: rawValues.requiresImplant === "1",
      description: rawValues.description || null,
      isActive: rawValues.isActive === "1",
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...commonPayload,
          id,
        })
      : buildCreatePayload({
          ...commonPayload,
        });

    try {
      const data = isEditMode
        ? await updateProcedure(payload)
        : await createProcedure(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("procedureMaster.messages.updated")
            : t("procedureMaster.messages.created")
        );

        router.push("/dashboard/otProcedureMaster");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/otProcedureMaster"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0">
        <Card className="shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode
                ? t("procedureMaster.create.updateTitle")
                : t("procedureMaster.create.createTitle")}
            </CardTitle>

            <CardDescription>
              {t("procedureMaster.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={
                isEditMode
                  ? procedureData
                    ? `${id}-loaded`
                    : `${id}-loading`
                  : formKey
              }
              ref={formRef}
              fields={procedureForm}
              initialValues={
                isEditMode && procedureData
                  ? {
                      serviceId: procedureData.data.serviceId,
                      anesthesiaType: procedureData.data.anesthesiaType || "",
                      grade: procedureData.data.grade || "",
                      requiresImplant: procedureData.data.requiresImplant
                        ? "1"
                        : "0",
                      description: procedureData.data.description || "",
                      isActive: procedureData.data.isActive ? "1" : "0",
                    }
                  : { requiresImplant: "0", isActive: "1" }
              }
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
                    onClick={() => router.push("/dashboard/otProcedureMaster")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isEditMode
                      ? t("procedureMaster.create.updateButton")
                      : t("procedureMaster.create.saveButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProcedureCreatePage;
