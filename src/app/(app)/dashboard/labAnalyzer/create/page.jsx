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
  useGetByIDLabAnalyzerMasterQuery,
  useAddLabAnalyzerMasterMutation,
  useUpdateLabAnalyzerMasterMutation,
} from "@/features/api/labMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getLabAnalyzerForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const LabAnalyzerPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("labAnalyzerId");
  const { data: labAnalyzerByIdData } = useGetByIDLabAnalyzerMasterQuery(
    { id },
    { skip: !id }
  );
  const [addLabAnalyzer, { isLoading: isAddLoading }] =
    useAddLabAnalyzerMasterMutation();
  const [updateLabAnalyzer, { isLoading: isUpdateLoading }] =
    useUpdateLabAnalyzerMasterMutation();
  const isEditMode = Boolean(id);

  const labAnalyzerForm = getLabAnalyzerForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,
      department: rawValues.department,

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
        ? await updateLabAnalyzer(payload)
        : await addLabAnalyzer(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("analyzer.messages.updated")
            : t("analyzer.messages.created")
        );

        router.push("/dashboard/labAnalyzer");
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
            href="/dashboard/labAnalyzer"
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
                  ? t("analyzer.create.updateTitle")
                  : t("analyzer.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("analyzer.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : formKey}
                ref={formRef}
                fields={labAnalyzerForm}
                initialValues={
                  isEditMode && labAnalyzerByIdData
                    ? {
                        name: labAnalyzerByIdData.data.name,
                        code: labAnalyzerByIdData.data.code,
                        department: labAnalyzerByIdData.data.department,

                        isActive: labAnalyzerByIdData.data.isActive
                          ? "1"
                          : "0",
                        isDelete:
                          labAnalyzerByIdData.data.isDelete === true
                            ? "1"
                            : "0",
                      }
                    : { isActive: "1", isDelete: "0" }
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
                      onClick={() => router.push("/dashboard/labAnalyzer")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("analyzer.create.updateButton")
                        : t("analyzer.create.saveButton")}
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
export default LabAnalyzerPage;
