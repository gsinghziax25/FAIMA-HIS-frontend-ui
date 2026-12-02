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
import { useEntityQuery, useTenantsQuery } from "@/features/api/tenantApi";
import {
  useInvoiceTypeQuery,
  useInvoiceFormatQuery,
  useInvoiceSequenceByIdQuery,
  useInvoiceSequencePostMutation,
  useInvoiceSequencePutMutation,
} from "@/features/api/invoiceApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getInvoiceSequenceForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const InvoiceSequenceCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("invoiceSeqId");
  const { data: invoiceSequenceById } = useInvoiceSequenceByIdQuery(
    { id },
    { skip: !id }
  );
  const { data: entity } = useEntityQuery();
  const { data: tenants } = useTenantsQuery();
  const [invoiceSequencePost] = useInvoiceSequencePostMutation();
  const [invoiceSequencePut] = useInvoiceSequencePutMutation();
  const { data: invoiceType } = useInvoiceTypeQuery();
  const { data: invoiceFormat } = useInvoiceFormatQuery();
  const isEditMode = Boolean(id);
  const invoiceSequenceByIdData = invoiceSequenceById?.data;
  const tenantOptions =
    tenants?.data?.map((tn) => ({
      label: tn.tenantName,
      value: tn.id, // ✅ correct
    })) || [];
  const entityOptions =
    entity?.data?.map((e) => ({
      label: e.entityName, // 👈 visible name
      value: e.id, // 👈 stored value
    })) || [];
  const invoiceTypeOptions =
    invoiceType?.data
      ?.filter((ty) => ty.isActive === true)
      ?.map((c) => ({
        label: c.invoiceTypeName,
        value: c.id,
      })) || [];
  const invoiceFormatOptions =
    invoiceFormat?.data
      ?.filter((f) => f.isActive === true)
      ?.map((c) => ({
        label: c.invoiceFormatName,
        value: c.id,
      })) || [];

  const baseForm = getInvoiceSequenceForm(
    isEditMode,
    t,
    invoiceFormatOptions,
    invoiceTypeOptions,
    entityOptions,
    tenantOptions
  );

  const invoiceSequenceForm = baseForm.map((field) => {
    if (field.name === "invoiceFormatId") {
      return {
        ...field,
        disabled: true,
      };
    }
    if (field.name === "invoiceTypeId") {
      return {
        ...field,
        onChange: (typeId) => {
          if (typeId && invoiceFormat?.data) {
            const matchedFormat = invoiceFormat.data.find(
              (f) =>
                f.isActive !== false && String(f.invoiceTypeId) === String(typeId)
            );
            if (matchedFormat) {
              form3Ref.current?.setValue("invoiceFormatId", matchedFormat.id);
            } else {
              form3Ref.current?.setValue("invoiceFormatId", "");
            }
          } else {
            form3Ref.current?.setValue("invoiceFormatId", "");
          }
        },
      };
    }
    return field;
  });

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      invoiceTypeId: rawValues.invoiceTypeId,
      invoiceFormatId: rawValues.invoiceFormatId,

      invoiceNo: rawValues.invoiceNo,
      invoiceSeqNo: rawValues.invoiceSeqNo,

      prefix: rawValues.prefix,
      sufix: rawValues.sufix,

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

    console.log("payload", payload);

    try {
      const data = isEditMode
        ? await invoiceSequencePut({ payload })
        : await invoiceSequencePost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("invoiceSequenceCreation.messages.updated")
            : t("invoiceSequenceCreation.messages.created")
        );

        router.push("/dashboard/invoiceSequenceCreation");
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
            href="/dashboard/invoiceSequenceCreation"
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
        {/* <h1 className="text-2xl font-bold mb-6">
          Invoice Sequence Creation Form
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("invoiceSequenceCreation.create.updateTitle")
                  : t("invoiceSequenceCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("invoiceSequenceCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={invoiceSequenceForm}
                initialValues={
                  isEditMode && invoiceSequenceByIdData
                    ? {
                        invoiceTypeId: invoiceSequenceByIdData.invoiceTypeId,
                        invoiceFormatId:
                          invoiceSequenceByIdData.invoiceFormatId,
                        invoiceNo: invoiceSequenceByIdData.invoiceNo,
                        invoiceSeqNo: invoiceSequenceByIdData.invoiceSeqNo,
                        prefix: invoiceSequenceByIdData.prefix,
                        sufix: invoiceSequenceByIdData.sufix,
                        isActive:
                          invoiceSequenceByIdData.isActive === true ? "1" : "0",
                        isDelete:
                          invoiceSequenceByIdData.isDelete === true ? "1" : "0",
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
                        router.push("/dashboard/invoiceSequenceCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("invoiceSequenceCreation.create.updateButton")
                        : t("invoiceSequenceCreation.create.saveButton")}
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

export default InvoiceSequenceCreatePage;
