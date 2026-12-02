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
  useGetByIDInvestigationCategoryMasterQuery,
  useAddInvestigationCategoryMasterMutation,
  useUpdateInvestigationCategoryMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getInvestigationCategoryForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const InvestigationCategoryPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("investigationCategoryId");
  const { data: investigationCategoryByIdData } =
    useGetByIDInvestigationCategoryMasterQuery({ id }, { skip: !id });
  const [addInvestigationCategory, { isLoading: isAddLoading }] =
    useAddInvestigationCategoryMasterMutation();
  const [updateInvestigationCategory, { isLoading: isUpdateLoading }] =
    useUpdateInvestigationCategoryMasterMutation();
  const isEditMode = Boolean(id);

  const investigationCategoryForm = getInvestigationCategoryForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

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
        ? await updateInvestigationCategory(payload)
        : await addInvestigationCategory(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("investigationCategory.messages.updated")
            : t("investigationCategory.messages.created")
        );

        router.push("/dashboard/investigationCategory");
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
            href="/dashboard/investigationCategory"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">
          Investigation Category Creation Form
        </h1> */}
        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("investigationCategory.create.updateTitle")
                  : t("investigationCategory.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("investigationCategory.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={investigationCategoryForm}
                initialValues={
                  isEditMode && investigationCategoryByIdData
                    ? {
                        name: investigationCategoryByIdData.data.name,
                        code: investigationCategoryByIdData.data.code,
                        type: investigationCategoryByIdData.data.type,

                        isActive: investigationCategoryByIdData.data.isActive
                          ? "1"
                          : "0",
                        isDelete:
                          investigationCategoryByIdData.data.isDelete === true
                            ? "1"
                            : "0",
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
                        router.push("/dashboard/investigationCategory")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("investigationCategory.create.updateButton")
                        : t("investigationCategory.create.saveButton")}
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
export default InvestigationCategoryPage;
