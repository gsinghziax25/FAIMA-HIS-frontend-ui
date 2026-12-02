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
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useCreateInventoryHSNCodeMutation,
  useUpdateInventoryHSNCodeMutation,
  useGetInventoryHSNCodeByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getHsnCodeForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const InventoryHSNCodeCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryHSNCodeId");
  const { data: inventoryHSNCode, refetch } = useGetInventoryHSNCodeByIdQuery(
    { id },
    { skip: !id }
  );
  const [updateInventoryHSNCode] = useUpdateInventoryHSNCodeMutation();
  const [createInventoryHSNCode] = useCreateInventoryHSNCodeMutation();
  const isEditMode = Boolean(id);

  const formFields = getHsnCodeForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();
    const commonPayload = {
      hsnName: rawValues.inventoryHSNCodeName,
      hsnCode: rawValues.inventoryHSNCodeCode,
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
          isActive: true,
          isDelete: false,
        });

    try {
      if (isEditMode) {
        await updateInventoryHSNCode({ payload }).unwrap();
      } else {
        await createInventoryHSNCode({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryHSNCode.messages.updated")
          : t("inventoryHSNCode.messages.created")
      );
      router.push("/dashboard/inventoryHSNCode");

      if (isEditMode) {
        refetch();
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
            href="/dashboard/inventoryHSNCode"
            className="my-5 hsn flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform hsn-hover:-translate-x-1 rtl:rotate-180 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryHSNCode.create.updateTitle")
                  : t("inventoryHSNCode.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("inventoryHSNCode.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : "create"}
                ref={form3Ref}
                fields={formFields}
                initialValues={
                  inventoryHSNCode?.data
                    ? {
                        inventoryHSNCodeName: inventoryHSNCode.data.hsnName,
                        inventoryHSNCodeCode: inventoryHSNCode.data.hsnCode,
                        description: inventoryHSNCode.data.description,
                        effectiveFrom:
                          inventoryHSNCode.data.effectiveFrom?.split("T")[0],
                        effectiveTo:
                          inventoryHSNCode.data.effectiveTo?.split("T")[0],
                        isActive: inventoryHSNCode.data.isActive ? "1" : "0",
                        isDelete: inventoryHSNCode.data.isDelete ? "1" : "0",
                      }
                    : {}
                }
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => form3Ref.current?.reset()}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/inventoryHSNCode")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryHSNCode.create.updateButton")
                        : t("inventoryHSNCode.create.saveButton")}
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

export default InventoryHSNCodeCreatePage;
