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
  useVitalTypeByIdQuery,
  useAddVitalTypeMutation,
  useUpdateVitalTypeMutation,
} from "@/features/api/vitalApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import { getVitalTypeForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const VitalTypeCreatePage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("vitalTypeId");
  const { data: vitalTypeData, refetch } = useVitalTypeByIdQuery(
    { id },
    { skip: !id }
  );
  const [addVitalType] = useAddVitalTypeMutation();
  const [updateVitalType] = useUpdateVitalTypeMutation();
  const isEditMode = Boolean(id);
  const vitalTypeForm = getVitalTypeForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,
      unit: rawValues.unit,
      referenceRangeMin: parseFloat(rawValues.referenceRangeMin),
      referenceRangeMax: parseFloat(rawValues.referenceRangeMax),
      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDeleted === "1",
      isRequired: rawValues.isRequired === "1",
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
        ? await updateVitalType(payload)
        : await addVitalType(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("vitalTypeCreation.messages.updated")
            : t("vitalTypeCreation.messages.created")
        );

        router.push("/dashboard/vitalTypeCreation");
      }

      refetch();
    } catch (error) {
      console.log("error", error);
      // handleApiError(error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/vitalTypeCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Vital Type Form</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("vitalTypeCreation.create.updateTitle") : t("vitalTypeCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("vitalTypeCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={vitalTypeForm}
                initialValues={
                  isEditMode && vitalTypeData
                    ? {
                        code: vitalTypeData.data.code,
                        name: vitalTypeData.data.name,
                        unit: vitalTypeData.data.unit,
                        referenceRangeMin: vitalTypeData.data.referenceRangeMin,
                        referenceRangeMax: vitalTypeData.data.referenceRangeMax,
                        isActive: vitalTypeData.data.isActive ? "1" : "0",
                        isDeleted: vitalTypeData.data.isDeleted ? "1" : "0",
                        isRequired: vitalTypeData.data.isRequired ? "1" : "0"
                      }
                    : {}
                }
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
                      onClick={() =>
                        router.push("/dashboard/vitalTypeCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("vitalTypeCreation.create.updateButton") : t("vitalTypeCreation.create.saveButton")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default VitalTypeCreatePage;
