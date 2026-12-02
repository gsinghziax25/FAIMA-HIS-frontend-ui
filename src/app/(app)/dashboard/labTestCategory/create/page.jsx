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
  useGetByIDLabTestCategoryMasterQuery,
  useAddLabTestCategoryMasterMutation,
  useUpdateLabTestCategoryMasterMutation,
} from "@/features/api/labMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getLabTestCategoryForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const LabTestCategoryPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("labTestCategoryId");
  const { data: labTestCategoryByIdData } =
    useGetByIDLabTestCategoryMasterQuery({ id }, { skip: !id });
  const [addLabTestCategory, { isLoading: isAddLoading }] =
    useAddLabTestCategoryMasterMutation();
  const [updateLabTestCategory, { isLoading: isUpdateLoading }] =
    useUpdateLabTestCategoryMasterMutation();
  const isEditMode = Boolean(id);

  const labTestCategoryForm = getLabTestCategoryForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,
      type: rawValues.type,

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
        ? await updateLabTestCategory(payload)
        : await addLabTestCategory(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("testCategory.messages.updated")
            : t("testCategory.messages.created")
        );

        router.push("/dashboard/labTestCategory");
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
            href="/dashboard/labTestCategory"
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
                  ? t("testCategory.create.updateTitle")
                  : t("testCategory.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("testCategory.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : formKey}
                ref={formRef}
                fields={labTestCategoryForm}
                initialValues={
                  isEditMode && labTestCategoryByIdData
                    ? {
                        name: labTestCategoryByIdData.data.name,
                        code: labTestCategoryByIdData.data.code,
                        type: labTestCategoryByIdData.data.type,

                        isActive: labTestCategoryByIdData.data.isActive
                          ? "1"
                          : "0",
                        isDelete:
                          labTestCategoryByIdData.data.isDelete === true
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
                      onClick={() => router.push("/dashboard/labTestCategory")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("testCategory.create.updateButton")
                        : t("testCategory.create.saveButton")}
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
export default LabTestCategoryPage;
