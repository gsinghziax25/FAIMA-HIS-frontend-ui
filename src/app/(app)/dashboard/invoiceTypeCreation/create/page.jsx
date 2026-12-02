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
import { useEntityQuery, useTenantsQuery } from "@/features/api/tenantApi";
import {
  useInvoiceTypeByIdQuery,
  useInvoiceTypePostMutation,
  useInvoiceTypePutMutation,
} from "@/features/api/invoiceApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getInvoiceTypeForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const toRadioBoolean = (value, trueValue = "1", falseValue = "0") => {
  if (value === true) return trueValue;
  if (value === false) return falseValue;
  if (value === 1 || value === "1") return trueValue;
  if (value === 0 || value === "0") return falseValue;

  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();
  return normalized === "true" || normalized === "yes" ? trueValue : falseValue;
};

const InvoiceTypeCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("invoiceTypeId");
  const { data: invoiceTypeById } = useInvoiceTypeByIdQuery(
    { id },
    { skip: !id }
  );
  const { data: entity } = useEntityQuery();
  const { data: tenants } = useTenantsQuery();
  const [invoiceTypePost] = useInvoiceTypePostMutation();
  const [invoiceTypePut] = useInvoiceTypePutMutation();
  const isEditMode = Boolean(id);
  const invoiceTypeByIdData = invoiceTypeById?.data;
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

  const invoiceTypeForm = getInvoiceTypeForm(
    isEditMode,
    t,
    tenantOptions,
    entityOptions
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      invoiceTypeName: rawValues.invoiceTypeName,
      invoiceTypeDisplayName: rawValues.invoiceTypeDisplayName,
      invoiceTypeDescription: rawValues.invoiceTypeDescription,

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
        ? await invoiceTypePut({ payload })
        : await invoiceTypePost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("invoiceTypeCreation.messages.updated")
            : t("invoiceTypeCreation.messages.created")
        );

        router.push("/dashboard/invoiceTypeCreation");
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
            href="/dashboard/invoiceTypeCreation"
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
        <h1 className="text-2xl font-bold mb-6">{t("invoiceTypeCreation.create.heading")}</h1>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("invoiceTypeCreation.create.updateTitle")
                  : t("invoiceTypeCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("invoiceTypeCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? invoiceTypeByIdData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : form3Key
                }
                ref={form3Ref}
                fields={invoiceTypeForm}
                initialValues={
                  isEditMode && invoiceTypeByIdData
                    ? {
                        invoiceTypeName: invoiceTypeByIdData.invoiceTypeName,
                        invoiceTypeDisplayName:
                          invoiceTypeByIdData.invoiceTypeDisplayName,
                        isDelete: toRadioBoolean(invoiceTypeByIdData.isDelete),
                        isActive: toRadioBoolean(invoiceTypeByIdData.isActive),
                        invoiceTypeDescription:
                          invoiceTypeByIdData.invoiceTypeDescription,
                      }
                    : {
                        isActive: "1",
                        isDelete: "0",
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
                        router.push("/dashboard/invoiceTypeCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("invoiceTypeCreation.create.updateButton")
                        : t("invoiceTypeCreation.create.saveButton")}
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

export default InvoiceTypeCreatePage;
