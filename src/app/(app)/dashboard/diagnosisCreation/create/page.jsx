"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useDiagnosisByIdQuery,
  useAddDiagnosisMutation,
  useUpdateDiagnosisMutation,
} from "@/features/api/diagnosisApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const DiagnosisCreatePage = () => {
  const router = useRouter();
  const t = useT("clinical");
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("diagnosisId");
  const { data: diagnosisData } = useDiagnosisByIdQuery({ id }, { skip: !id });
  const [addDiagnosis] = useAddDiagnosisMutation();
  const [updateDiagnosis] = useUpdateDiagnosisMutation();
  const isEditMode = Boolean(id);
  const diagnosisRecord = useMemo(
    () => diagnosisData?.data ?? diagnosisData ?? null,
    [diagnosisData]
  );

  const diagnosisForm = [
    {
      name: "icdCode",
      label: t("diagnosisCreation.form.icdCode"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "name",
      label: t("diagnosisCreation.form.name"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("diagnosisCreation.form.active"),
            type: "radio",
            options: [
              { label: t("diagnosisCreation.status.active"), value: "1" },
              { label: t("diagnosisCreation.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
          // {
          //   name: "isDelete",
          //   label: "Delete",
          //   type: "radio",
          //   options: [
          //     { label: "Yes", value: "1" },
          //     { label: "No", value: "0" },
          //   ],
          //   gridCols: 1,
          // },
        ]
      : []),
  ];

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      icdCode: rawValues.icdCode,
      name: rawValues.name,

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",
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
        ? await updateDiagnosis(payload)
        : await addDiagnosis(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("diagnosisCreation.messages.updated")
            : t("diagnosisCreation.messages.created")
        );

        router.push("/dashboard/diagnosisCreation");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/diagnosisCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">
          {isEditMode ? "Update Diagnosis" : "Diagnosis Creation"}
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("diagnosisCreation.create.updateTitle")
                  : t("diagnosisCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("diagnosisCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? diagnosisRecord
                      ? id
                      : `${id}-loading`
                    : "create"
                }
                ref={form3Ref}
                fields={diagnosisForm}
                initialValues={
                  isEditMode && diagnosisRecord
                    ? {
                        icdCode:
                          diagnosisRecord.icdCode ??
                          diagnosisRecord.diagnosisCode ??
                          "",
                        name:
                          diagnosisRecord.name ??
                          diagnosisRecord.diagnosisName ??
                          "",
                        isActive: diagnosisRecord.isActive ? "1" : "0",
                        isDelete: diagnosisRecord.isDelete ? "1" : "0",
                      }
                    : { isActive: "1", isDelete: "0" }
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
                        router.push("/dashboard/diagnosisCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("diagnosisCreation.create.updateButton")
                        : t("diagnosisCreation.create.saveButton")}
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

export default DiagnosisCreatePage;
