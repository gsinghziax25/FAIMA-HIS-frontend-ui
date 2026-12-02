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
  useGetByIDTriageCategoryMasterQuery,
  useAddTriageCategoryMasterMutation,
  useUpdateTriageCategoryMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getTriageCategoryForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const TriageCategoryCreatePage = () => {
  const t = useT("opd");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("triageCategoryId");
  const { data: triageCategoryByIdData, refetch } =
    useGetByIDTriageCategoryMasterQuery({ id }, { skip: !id });
  const [addTriageCategoryMaster, { isLoading: isAddLoading }] =
    useAddTriageCategoryMasterMutation();
  const [updateTriageCategoryMaster, { isLoading: isUpdateLoading }] =
    useUpdateTriageCategoryMasterMutation();
  const isEditMode = Boolean(id);

  const triageCategoryForm = getTriageCategoryForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();
    console.log(rawValues, "rawValues");

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,
      level: rawValues.level,

      colorCode: rawValues.colorCode,
      maxWaitTimeMinutes: rawValues.maxWaitTimeMinutes,
      priority: rawValues.priority,

      requiresImmediateAttention: rawValues.requiresImmediateAttention === "1",

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDeleted === "1",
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
        ? await updateTriageCategoryMaster(payload)
        : await addTriageCategoryMaster(payload);
      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        const successMessage = isEditMode
          ? t("triageCategory.messages.updated")
          : t("triageCategory.messages.created");
        handleApiSuccess({ en: successMessage, ar: successMessage });

        router.push("/dashboard/triageCategory");
      }

      refetch();
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };
  console.log(triageCategoryByIdData, "triageCategoryByIdData");
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/triageCategory"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">
          Triage Category Creation Form
        </h1> */}
        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("triageCategory.create.updateTitle")
                  : t("triageCategory.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("triageCategory.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={triageCategoryForm}
                initialValues={
                  isEditMode && triageCategoryByIdData
                    ? {
                        name: triageCategoryByIdData.data.name,
                        code: triageCategoryByIdData.data.code,
                        level: triageCategoryByIdData.data.level,
                        colorCode: triageCategoryByIdData.data.colorCode,
                        maxWaitTimeMinutes:
                          triageCategoryByIdData.data.maxWaitTimeMinutes,
                        priority: triageCategoryByIdData.data.priority,
                        requiresImmediateAttention:
                          triageCategoryByIdData.data
                            .requiresImmediateAttention,
                        isActive:
                          triageCategoryByIdData.data.isActive === true
                            ? "1"
                            : "0",
                        isDeleted:
                          triageCategoryByIdData.data.isDelete === true
                            ? "1"
                            : "0",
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
                      onClick={() => router.push("/dashboard/triageCategory")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("triageCategory.create.updateButton")
                        : t("triageCategory.create.saveButton")}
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

export default TriageCategoryCreatePage;
