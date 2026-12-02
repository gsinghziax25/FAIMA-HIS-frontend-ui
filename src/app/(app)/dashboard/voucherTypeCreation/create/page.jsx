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
  useVoucherTypeByIdQuery,
  useVoucherTypePostMutation,
  useVoucherTypePutMutation,
} from "@/features/api/invoiceApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const VoucherTypeCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("voucherId");
  const { data: voucherTypeById } = useVoucherTypeByIdQuery(
    { id },
    { skip: !id }
  );
  const [voucherTypePost] = useVoucherTypePostMutation();
  const [voucherTypePut] = useVoucherTypePutMutation();
  const isEditMode = Boolean(id);
  const voucherTypeByIdData = voucherTypeById?.data;
  useEffect(() => {
    if (isEditMode && voucherTypeByIdData === undefined) return; // wait for API

    if (isEditMode && !voucherTypeByIdData) {
      router.push("/dashboard/voucherTypeCreation");
    }
  }, [isEditMode, voucherTypeByIdData, router]);
  const voucherTypeForm = [
    {
      name: "voucherTypeName",
      label: t("voucherTypeCreation.form.voucherType"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "voucherTypeDisplayName",
      label: t("voucherTypeCreation.form.displayName"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("voucherTypeCreation.form.active"),
            type: "radio",
            options: [
              { label: t("common.yes"), value: "1" },
              { label: t("common.no"), value: "0" },
            ],
            gridCols: 1,
          },
          {
            name: "isDelete",
            label: t("voucherTypeCreation.form.delete"),
            type: "radio",
            options: [
              { label: t("common.yes"), value: "1" },
              { label: t("common.no"), value: "0" },
            ],
            gridCols: 1,
          },
        ]
      : []),
    {
      name: "voucherTypeDescription",
      label: t("voucherTypeCreation.form.description"),
      type: "textarea",
      required: true,
      gridCols: 3,
      minLength: 0,
      maxLength: 500,
      validationMessage: t("voucherTypeCreation.form.descriptionLength"),
    },
  ];

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      voucherTypeName: rawValues.voucherTypeName,
      voucherTypeDisplayName: rawValues.voucherTypeDisplayName,
      voucherTypeDescription: rawValues.voucherTypeDescription,

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",

      isLocked: false,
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
        ? await voucherTypePut({ payload })
        : await voucherTypePost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("voucherTypeCreation.messages.updated")
            : t("voucherTypeCreation.messages.created")
        );

        router.push("/dashboard/voucherTypeCreation");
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
            href="/dashboard/voucherTypeCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>

          {/* <Link
                        href="/dashboard"
                        className="my-5 flex items-center gap-2 group duration-300
                            hover:text-(--primary-red)"
                    >
                        <GiExitDoor className="transition-transform group-hover:-translate-x-1 w-5 h-5" />
                        Exit
                    </Link> */}
        </div>
        <h1 className="text-2xl font-bold mb-6">{t("voucherTypeCreation.create.heading")}</h1>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("voucherTypeCreation.create.updateTitle")
                  : t("voucherTypeCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("voucherTypeCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={voucherTypeForm}
                initialValues={
                  isEditMode && voucherTypeByIdData
                    ? {
                        voucherTypeName: voucherTypeByIdData.voucherTypeName,
                        voucherTypeDisplayName:
                          voucherTypeByIdData.voucherTypeDisplayName,
                        isDelete:
                          voucherTypeByIdData.isDelete === true ? "1" : "0",
                        isActive:
                          voucherTypeByIdData.isActive === true ? "1" : "0",
                        voucherTypeDescription:
                          voucherTypeByIdData.voucherTypeDescription,
                      }
                    : {
                        isDelete: "0",
                        isActive: "1",
                      }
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
                        router.push("/dashboard/voucherTypeCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("voucherTypeCreation.create.updateButton")
                        : t("voucherTypeCreation.create.saveButton")}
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

export default VoucherTypeCreatePage;
