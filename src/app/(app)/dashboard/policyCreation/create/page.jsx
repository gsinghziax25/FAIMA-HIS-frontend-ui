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
  usePolicyMasterByIdQuery,
  usePolicyMasterPostMutation,
  usePolicyMasterPutMutation,
} from "@/features/api/serviceCreationApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { formatDateForInput, getPolicyForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const PolicyCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("policyId");
  const { data: policyById } = usePolicyMasterByIdQuery({ id }, { skip: !id });
  const [policyMasterPost] = usePolicyMasterPostMutation();
  const [policyMasterPut] = usePolicyMasterPutMutation();
  const isEditMode = Boolean(id);
  const policyByIdData = policyById?.data;
  const policyForm = getPolicyForm(isEditMode, form3Ref, policyByIdData, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      policyCode: rawValues.policyCode,
      policyName: rawValues.policyName,
      description: rawValues.description,
      effectiveFrom: rawValues.effectiveFrom,
      effectiveTo: rawValues.effectiveTo,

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
      const response = isEditMode
        ? await policyMasterPut({ payload })
        : await policyMasterPost({ payload });

      if (response?.error) {
        handleApiError(response?.error?.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("policyCreation.messages.updated")
          : t("policyCreation.messages.created")
      );

      router.push("/dashboard/policyCreation");
    } catch (error) {
      console.error("error", error);
      handleApiError(error);
    }
  };
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/policyCreation"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Policy Creation Form</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("policyCreation.create.updateTitle")
                  : t("policyCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("policyCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={policyForm}
                initialValues={
                  isEditMode && policyByIdData
                    ? {
                        policyName: policyByIdData.policyName,
                        policyCode: policyByIdData.policyCode,
                        effectiveFrom: formatDateForInput(
                          policyByIdData.effectiveFrom
                        ),
                        effectiveTo: formatDateForInput(
                          policyByIdData.effectiveTo
                        ),
                        isDelete: policyByIdData.isDelete === true ? "1" : "0",
                        isActive: policyByIdData.isActive === true ? "1" : "0",
                        description: policyByIdData.description,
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
                      onClick={() => router.push("/dashboard/policyCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("policyCreation.create.updateButton")
                        : t("policyCreation.create.saveButton")}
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

export default PolicyCreatePage;
