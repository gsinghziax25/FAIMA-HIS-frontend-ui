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
import React, { useRef } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateIndentMasterMutation,
  useGetIndentMasterByIdQuery,
  useUpdateIndentMasterMutation,
} from "@/features/api/inventoryTransactionsApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getIndentMasterFormFields } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const IndentMasterPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const searchParams = useSearchParams();
  const formRef = useRef(null);
  const id = searchParams.get("indentMasterId");
  const isEditMode = Boolean(id);
  const formFields = getIndentMasterFormFields(isEditMode, t);

  // API
  const { data: indentMasterById } = useGetIndentMasterByIdQuery(id, {
    skip: !id,
  });

  const indentMaster = indentMasterById?.data;

  const [createIndentMaster] = useCreateIndentMasterMutation();
  const [updateIndentMaster] = useUpdateIndentMasterMutation();

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const values = formRef.current.getValues();

    const commonPayload = {
      indentNo: values.indentNo,
      indentDate: new Date(values.indentDate).toISOString(),
      isShow: values.isShow === "1",
      isActive: values.isActive === "1",
      isDelete: values.isDelete === "1",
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
      const res = isEditMode
        ? await updateIndentMaster({ payload })
        : await createIndentMaster({ payload });

      if (res?.error) {
        handleApiError(res.error?.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("indentMaster.messages.updated")
          : t("indentMaster.messages.created")
      );

      router.push("/dashboard/indentMaster");
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      {/* BACK */}
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard/indentMaster"
          className="my-5 flex items-center gap-2"
        >
          <GoArrowLeft className="w-5 h-5 rtl:rotate-180" /> {t("common.back")}
        </Link>
      </div>

      <Card className=" shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("indentMaster.create.updateTitle")
              : t("indentMaster.create.createTitle")}
          </CardTitle>
          <CardDescription>
            {t("indentMaster.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            ref={formRef}
            fields={formFields}
            title=""
            initialValues={
              indentMaster
                ? {
                    indentNo: indentMaster.indentNo,
                    indentDate: indentMaster.indentDate?.split("T")[0],
                    isShow: indentMaster.isShow ? "1" : "0",
                    isActive: indentMaster.isActive ? "1" : "0",
                    isDelete: indentMaster.isDelete ? "1" : "2",
                  }
                : {
                    isShow: "1",
                  }
            }
            onSubmit={handleSubmit}
            actions={
              <>
                {!isEditMode && (
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => formRef.current?.reset()}
                  >
                    {t("common.reset")}
                  </Button>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/indentMaster")}
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit" variant="danger">
                  {isEditMode
                    ? t("indentMaster.create.updateButton")
                    : t("indentMaster.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default IndentMasterPage;
