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
import React, { useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  useGetByIDAssessmentMasterQuery,
  useAddAssessmentMasterMutation,
  useUpdateAssessmentMasterMutation,
} from "@/features/api/opdMasterApi";
import { getAssessmentForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const toRadioBoolean = (value, trueValue = "1", falseValue = "0") => {
  if (value === true) return trueValue;
  if (value === false) return falseValue;
  if (value === 1 || value === "1") return trueValue;
  if (value === 0 || value === "0") return falseValue;

  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();
  return normalized === "true" || normalized === "yes" ? trueValue : falseValue;
};

const AssessmentCreationPage = () => {
  const router = useRouter();
  const t = useT("clinical");
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("assessmentCreationId");
  const { data: assessmentById } = useGetByIDAssessmentMasterQuery(
    { id },
    { skip: !id }
  );
  console.log("assessmentById", assessmentById);
  const [addAssessmentMaster] = useAddAssessmentMasterMutation();
  const [updateAssessmentMaster] = useUpdateAssessmentMasterMutation();
  const isEditMode = Boolean(id);
  const assessmentByIdData = assessmentById?.data;
  const assessmentForm = getAssessmentForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      category: rawValues.category,
      displayOrder: rawValues.displayOrder,

      description: rawValues.description,
      normalFindings: rawValues.normalFindings,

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
        ? await updateAssessmentMaster(payload)
        : await addAssessmentMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("assessmentCreation.messages.updated")
            : t("assessmentCreation.messages.created")
        );

        router.push("/dashboard/assessmentCreation");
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
            href="/dashboard/assessmentCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("assessmentCreation.create.updateTitle")
                  : t("assessmentCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("assessmentCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? assessmentByIdData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : form3Key
                }
                ref={form3Ref}
                fields={assessmentForm}
                initialValues={
                  isEditMode && assessmentByIdData
                    ? {
                        name: assessmentByIdData.name,
                        code: assessmentByIdData.code,
                        category: assessmentByIdData.category,
                        displayOrder: assessmentByIdData.displayOrder,
                        description: assessmentByIdData.description,
                        normalFindings: assessmentByIdData.normalFindings,
                        isActive: toRadioBoolean(assessmentByIdData.isActive),
                        isDelete: toRadioBoolean(assessmentByIdData.isDelete),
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
                        router.push("/dashboard/assessmentCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("assessmentCreation.create.updateButton")
                        : t("assessmentCreation.create.saveButton")}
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
export default AssessmentCreationPage;
