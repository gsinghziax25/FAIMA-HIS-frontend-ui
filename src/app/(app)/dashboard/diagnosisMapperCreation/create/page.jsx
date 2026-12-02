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
import { useRouter, useSearchParams } from "next/navigation";
import { diagnosisMapperForm } from "../constants";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import {
  useDiagnosisCreationMutation,
  useDiagnosisMapperByIdQuery,
  useDiagnosisUpdateMutation,
  useGetDiagnosisMasterQuery,
} from "@/features/api/diagnosisApi";
import { useGetOPDOPVisitListQuery } from "@/features/api/visitApi";

const DiagnosisMapperCreatePage = () => {
  const router = useRouter();
  const t = useT("clinical");
  const searchParams = useSearchParams();
  const [addDiagnosis, { isLoading: isAdding }] =
    useDiagnosisCreationMutation();
  const [updateDiagnosis, { isLoading: isUpdating }] =
    useDiagnosisUpdateMutation();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const id =
    searchParams.get("diagnosisMapperId") || searchParams.get("diagnosisId");
  const isEditMode = Boolean(id);
  const { data: diagnosisMapperById, isLoading: isMapperLoading } =
    useDiagnosisMapperByIdQuery({ id }, { skip: !isEditMode });
  const { data: diagnosesList, isLoading: diagnosesLoading } =
    useGetDiagnosisMasterQuery();
  const { data: visitList, isLoading: visitLoading } =
    useGetOPDOPVisitListQuery();
  const diagnosisMapperByIdData = diagnosisMapperById?.data;

  const diagnosisOptions = useMemo(
    () =>
      diagnosesList?.data
        ?.filter((d) => d.isActive === true)
        ?.map((diagnosis) => ({
          label: diagnosis.name || diagnosis.icdCode || diagnosis.id,
          value: diagnosis.id,
        })) || [],
    [diagnosesList]
  );

  const visitOptions = useMemo(
    () =>
      visitList?.data
        ?.filter((d) => d.isActive === true)
        ?.map((row) => ({
          label:
            row.visitNumber || row.opVisitNumber || row.patientName || row.id,
          value: row.id,
        })) || [],
    [visitList]
  );

  const diagnosismapperForm = diagnosisMapperForm(
    visitOptions,
    diagnosisOptions,
    isEditMode,
    t
  );

  const initialValues =
    isEditMode && diagnosisMapperByIdData
      ? {
          visit: diagnosisMapperByIdData.opVisitId,
          diagnosis: diagnosisMapperByIdData.diagnosisId,
          diagnosisType: diagnosisMapperByIdData.diagnosisType,
          isPrimary: diagnosisMapperByIdData.isPrimary ? "yes" : "no",
          isActive: diagnosisMapperByIdData.isActive ? "yes" : "no",
        }
      : { isPrimary: "yes", isActive: "yes" };

  const getSelectId = (value) => value?.value ?? value;

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();
    const opVisitId = getSelectId(rawValues?.visit);
    const diagnosisId = getSelectId(rawValues?.diagnosis);

    const commonPayload = {
      opVisitId,
      diagnosisId,
      diagnosisType: rawValues?.diagnosisType,
      isPrimary: rawValues?.isPrimary === "yes",
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...commonPayload,
          id,
          isActive: rawValues?.isActive === "yes",
        })
      : buildCreatePayload({
          ...commonPayload,
        });

    try {
      const data = isEditMode
        ? await updateDiagnosis(payload)
        : await addDiagnosis(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("diagnosisMapperCreation.messages.updated")
            : t("diagnosisMapperCreation.messages.created")
        );

        router.push("/dashboard/diagnosisMapperCreation");
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/diagnosisMapperCreation"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("diagnosisMapperCreation.create.updateTitle")
                  : t("diagnosisMapperCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("diagnosisMapperCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? diagnosisMapperByIdData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : form3Key
                }
                ref={form3Ref}
                fields={diagnosismapperForm}
                initialValues={initialValues}
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => {
                        form3Ref.current?.reset();
                        setForm3Key((prev) => prev + 1);
                      }}
                    >
                      {t("common.reset")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/diagnosisMapperCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button
                      type="submit"
                      variant="danger"
                      disabled={
                        isAdding ||
                        isUpdating ||
                        diagnosesLoading ||
                        visitLoading ||
                        isMapperLoading
                      }
                    >
                      {isAdding || isUpdating
                        ? isEditMode
                          ? t("diagnosisMapperCreation.create.updating")
                          : t("diagnosisMapperCreation.create.saving")
                        : isEditMode
                          ? t("diagnosisMapperCreation.create.updateButton")
                          : t("diagnosisMapperCreation.create.saveButton")}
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

export default DiagnosisMapperCreatePage;
