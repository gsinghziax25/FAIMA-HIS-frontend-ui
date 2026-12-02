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
  useInvoiceTypeQuery,
  useInvoiceFormatByIdQuery,
  useInvoiceFormatPostMutation,
  useInvoiceFormatPutMutation,
} from "@/features/api/invoiceApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { formatDateForInput, getInvoiceFormatForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const InvoiceFormatCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("invoiceformatId");
  const { data: invoiceFormatById } = useInvoiceFormatByIdQuery(
    { id },
    { skip: !id }
  );

  const [invoiceFormatPost] = useInvoiceFormatPostMutation();
  const [invoiceFormatPut] = useInvoiceFormatPutMutation();
  const { data: invoiceType } = useInvoiceTypeQuery();
  const isEditMode = Boolean(id);
  const invoiceFormatByIdData = invoiceFormatById?.data;

  const invoiceTypeOptions =
    invoiceType?.data?.map((c) => ({
      label: c.invoiceTypeName,
      value: c.id,
    })) || [];

  const invoiceFormatForm = getInvoiceFormatForm(
    isEditMode,
    t,
    form3Ref,
    invoiceTypeOptions
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    if (
      rawValues.startDate &&
      rawValues.endDate &&
      rawValues.startDate > rawValues.endDate
    ) {
      handleApiError(t("invoiceformatCreation.messages.dateRange"));
      return;
    }

    const commonPayload = {
      ...rawValues,

      invoiceFormatName: rawValues.invoiceFormatName,
      invoiceFormatDisplayName: rawValues.invoiceFormatDisplayName,
      invoiceFormatDescription: rawValues.invoiceFormatDescription,
      invoiceTypeId: rawValues.invoiceTypeId,
      prefix: rawValues.prefix,
      sufix: rawValues.sufix,
      beginFrom: rawValues.beginFrom,
      codeLength: rawValues.codeLength,
      prefillWithZero: rawValues.prefillWithZero === "1",
      startDate: rawValues.startDate,
      endDate: rawValues.endDate,
      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDeleted === "1",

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
        ? await invoiceFormatPut({ payload })
        : await invoiceFormatPost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("invoiceformatCreation.messages.updated")
            : t("invoiceformatCreation.messages.created")
        );

        router.push("/dashboard/invoiceformatCreation");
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
            href="/dashboard/invoiceformatCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        <h1 className="text-2xl font-bold mb-6">{t("invoiceformatCreation.create.heading")}</h1>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("invoiceformatCreation.create.updateTitle")
                  : t("invoiceformatCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("invoiceformatCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={invoiceFormatForm}
                initialValues={
                  isEditMode && invoiceFormatByIdData
                    ? {
                        invoiceFormatName:
                          invoiceFormatByIdData.invoiceFormatName,
                        invoiceFormatDisplayName:
                          invoiceFormatByIdData.invoiceFormatDisplayName,
                        isDeleted:
                          invoiceFormatByIdData.isDelete === true ? "1" : "0",
                        isActive:
                          invoiceFormatByIdData.isActive === true ? "1" : "0",
                        invoiceFormatDescription:
                          invoiceFormatByIdData.invoiceFormatDescription,
                        invoiceTypeId: invoiceFormatByIdData.invoiceTypeId,
                        prefix: invoiceFormatByIdData.prefix,
                        sufix: invoiceFormatByIdData.sufix,
                        beginFrom: invoiceFormatByIdData.beginFrom,
                        codeLength: invoiceFormatByIdData.codeLength,
                        prefillWithZero:
                          invoiceFormatByIdData.prefillWithZero === true
                            ? "1"
                            : "0",
                        startDate: formatDateForInput(
                          invoiceFormatByIdData.startDate
                        ),
                        endDate: formatDateForInput(
                          invoiceFormatByIdData.endDate
                        ),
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
                      onClick={() =>
                        router.push("/dashboard/invoiceformatCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("invoiceformatCreation.create.updateButton")
                        : t("invoiceformatCreation.create.saveButton")}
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

export default InvoiceFormatCreatePage;
