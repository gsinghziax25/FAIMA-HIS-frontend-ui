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
  useGetIndentLedgerByIdQuery,
  useCreateIndentLedgerMutation,
  useUpdateIndentLedgerMutation,
  useGetIndentLedgersQuery,
} from "@/features/api/inventoryTransactionsApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getQuotationMasterForm } from "../constants";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useGetIndentMastersQuery } from "@/features/api/inventoryTransactionsApi";
import { useT } from "@/lib/i18n/useT";

const QuotationMaster = () => {
  const t = useT("inventory");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("indentLedgerId") || searchParams.get("id");
  const [selectedIndentId, setSelectedIndentId] = useState(null);

  const { data: indentLedger, isLoading: isEditDataLoading } =
    useGetIndentLedgerByIdQuery(id, { skip: !id });
  const [createIndentLedger] = useCreateIndentLedgerMutation();
  const [updateIndentLedger] = useUpdateIndentLedgerMutation();

  const { data } = useGetIndentMastersQuery({});

  const isEditMode = Boolean(id);
  const indentLedgerData = indentLedger?.data;
  console.log(indentLedgerData, "indentLedgerData??");

  const indentMasterOptions =
    data?.data?.data?.map((m) => ({
      label: m.indentNo,
      value: m.id,
    })) || [];
  console.log(data?.data?.data, "data");
  console.log(indentMasterOptions, "indentMasterOptions");

  // const { data: ledgerMasterData, isLoading } = useGetIndentLedgersQuery({});
  // const ledgerMasterOptions =
  //   ledgerMasterData?.data?.data?.map((m) => ({
  //     label: m.indentNumber,
  //     value: m.id,
  //   })) || [];

  // console.log(ledgerMasterOptions, "ledgerMasterOptions");

  const formFields = getQuotationMasterForm(
    isEditMode,
    t,
    indentMasterOptions
    // ledgerMasterOptions
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      indentId: rawValues.indentId,
      indentNumber: rawValues.indentNumber,
      isShow: rawValues.isShow === "1",
      isActive: rawValues.isActive === "1",
      isDelete: false,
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
        ? await updateIndentLedger(payload)
        : await createIndentLedger(payload);

      if (response?.error) {
        handleApiError(response.error?.data?.title || t("quotationMaster.messages.error"));
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("quotationMaster.messages.updated")
          : t("quotationMaster.messages.created")
      );
      router.push("/dashboard/indentLedger");
    } catch (error) {
      console.log("error", error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/indentLedger"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl text-primary">
              {isEditMode
                ? t("quotationMaster.create.updateTitle")
                : t("quotationMaster.create.createTitle")}
            </CardTitle>
            <CardDescription>
              {t("quotationMaster.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {isEditMode && isEditDataLoading ? (
              <div className="px-6 py-8 text-sm text-gray-500">{t("common.loading")}</div>
            ) : (
              <FormMaster
                key={isEditMode ? `${id}-${indentLedgerData?.id}` : formKey}
                // onChange={(data) => {
                //   if (data.indentId && data.indentId !== selectedIndentId) {
                //     setSelectedIndentId(data.indentId);
                //     const matchedIndent = indentMastersData?.data?.data?.find(
                //       (m) => m.id === data.indentId
                //     );
                //     if (matchedIndent) {
                //       formRef.current?.setValue(
                //         "indentNumber",
                //         matchedIndent.indentNo || ""
                //       );
                //     }
                //   }
                // }}
                ref={formRef}
                fields={formFields}
                // initialValues={
                //   isEditMode && indentLedgerData
                //     ? {
                //         indentId: indentLedgerData.indentId,
                //         indentNumber: indentLedgerData.indentNumber,
                //         isShow: indentLedgerData.isShow ? "1" : "0",
                //         isActive: indentLedgerData.isActive ? "1" : "0",
                //       }
                //     : {
                //         isShow: "1",
                //       }
                // }
                onSubmit={handleSubmit}
                title=""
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
                      onClick={() => router.push("/dashboard/indentLedger")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("quotationMaster.create.updateButton")
                        : t("quotationMaster.create.saveButton")}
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
};

export default QuotationMaster;
