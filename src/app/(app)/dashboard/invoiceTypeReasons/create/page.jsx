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
import Link from "next/link";
import React, { useRef } from "react";
import { GoArrowLeft } from "react-icons/go";
import { getInvoiceReasonTypeForm } from "../constants";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateInvoiceReturnMutation,
  useInvoiceReturnReasonByIdQuery,
  useInvoiceReturnReasonQuery,
  useUpdateInvoiceReturnMutation,
} from "@/features/api/invoiceApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const toStatusValue = (value) =>
  value === true || value === "true" || value === 1 || value === "1"
    ? "1"
    : "2";

export default function InvoiceTypeReasonCreatePage() {
  const t = useT("invoicing");
  const form3Ref = useRef(null);
  const [createInvoiceReturn] = useCreateInvoiceReturnMutation();
  const { data: returnsData } = useInvoiceReturnReasonQuery({});
  const [updateInvoiceReturn] = useUpdateInvoiceReturnMutation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("invoiceReturnReasonId");
  const isEditMode = Boolean(id);
  const { data: invoiceReturnReason, isLoading } =
    useInvoiceReturnReasonByIdQuery(
      { id },
      { skip: !id, refetchOnMountOrArgChange: true }
    );
  const editData = invoiceReturnReason?.data;

  const isEditDataLoading = isEditMode && (isLoading || !editData);
  const reasonForm = getInvoiceReasonTypeForm(t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();
    const commonPayload = {
      ...rawValues,
      invoiceReturnReasonDisplayName:
        rawValues.invoiceReturnReasonDisplayName ||
        rawValues.invoiceReturnReasonName,
      isActive: isEditMode ? rawValues.isActive === "1" : true,
      isDelete: rawValues.isDelete === "1",
      isLocked: true,
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...commonPayload,
          id,
        })
      : buildCreatePayload(commonPayload);

    try {
      await (isEditMode
        ? updateInvoiceReturn(payload).unwrap()
        : createInvoiceReturn(payload).unwrap());

      handleApiSuccess(
        isEditMode
          ? t("invoiceTypeReasons.messages.updated")
          : t("invoiceTypeReasons.messages.created")
      );

      router.replace("/dashboard/invoiceTypeReasons");
    } catch (error) {
      console.error(error);
      handleApiError(
        error?.data?.title || error?.data?.message || t("invoiceTypeReasons.messages.error")
      );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/invoiceTypeReasons"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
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
                ? t("invoiceTypeReasons.create.updateTitle")
                : t("invoiceTypeReasons.create.createTitle")}
            </CardTitle>
            <CardDescription>
              {t("invoiceTypeReasons.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {isEditDataLoading ? (
              <div className="px-6 py-8 text-sm text-gray-500">{t("common.loading")}</div>
            ) : (
              <FormMaster
                key={
                  isEditMode
                    ? `${id}-${editData?.id || "loaded"}-${toStatusValue(editData?.isActive)}`
                    : "create"
                }
                ref={form3Ref}
                fields={
                  isEditMode
                    ? reasonForm
                    : reasonForm.filter(
                        (field) => field.name !== "isActive"
                      )
                }
                initialValues={
                  editData
                    ? {
                        invoiceReturnReasonName:
                          editData.invoiceReturnReasonName,
                        invoiceReturnReasonDisplayName:
                          editData.invoiceReturnReasonDisplayName,
                        invoiceReturnReasonDescription:
                          editData.invoiceReturnReasonDescription,
                        isActive: toStatusValue(editData.isActive),
                        isDelete: toStatusValue(editData.isDelete),
                      }
                    : {
                        invoiceReturnReasonName: "",
                        invoiceReturnReasonDisplayName: "",
                        invoiceReturnReasonDescription: "",
                        isActive: "1",
                        isDelete: "2",
                      }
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
                      onClick={() =>
                        router.push("/dashboard/invoiceTypeReasons")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("invoiceTypeReasons.create.updateButton")
                        : t("invoiceTypeReasons.create.saveButton")}
                    </Button>
                  </>
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
