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
  useFinancialByIdQuery,
  useFinancialPostMutation,
  useFinancialPutMutation,
} from "@/features/api/financialApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getFinancialForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const FinancialCreationCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("financialId");
  const { data: financialById } = useFinancialByIdQuery({ id }, { skip: !id });
  const [financialPost] = useFinancialPostMutation();
  const [financialPut] = useFinancialPutMutation();
  const isEditMode = Boolean(id);

  const financialByIdData = financialById?.data;

  const formatDateForInput = (dateStr) => {
    if (!dateStr) return "";
    return dateStr.split("T")[0]; // "2025-04-01"
  };

  // Force re-render when data is loaded in edit mode
  useEffect(() => {
    if (isEditMode && financialByIdData) {
      setForm3Key((prev) => prev + 1);
    }
  }, [isEditMode, financialByIdData]);

  const financialForm = getFinancialForm(isEditMode, t, form3Ref);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    if (
      rawValues.startDate &&
      rawValues.endDate &&
      rawValues.startDate > rawValues.endDate
    ) {
      handleApiError(t("financialCreation.messages.dateRange"));
      return;
    }

    const commonPayload = {
      ...rawValues,

      yearName: rawValues.yearName,

      fromDate: rawValues.startDate,
      toDate: rawValues.endDate,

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
        ? await financialPut({ payload })
        : await financialPost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("financialCreation.messages.updated")
            : t("financialCreation.messages.created")
        );

        router.push("/dashboard/financialCreation");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }

    console.log(payload);
  };

  // Don't render form until we have data in edit mode
  if (isEditMode && !financialByIdData) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/financialCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Financial Creation</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("financialCreation.create.updateTitle")
                  : t("financialCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("financialCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={financialForm}
                initialValues={
                  isEditMode && financialByIdData
                    ? {
                        yearName: financialByIdData.yearName,
                        startDate: formatDateForInput(
                          financialByIdData.fromDate
                        ),
                        endDate: formatDateForInput(financialByIdData.toDate),
                        isDeleted: financialByIdData.isDelete ? "1" : "0",
                        isActive: financialByIdData.isActive ? "1" : "0",
                      }
                    : {
                        isActive: "1",
                        isDeleted: "0",
                      }
                }
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => {
                        form3Ref.current?.reset();
                        setForm3Key((prev) => prev + 1);
                      }}
                    >
                      {t("common.reset")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/financialCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("financialCreation.create.updateButton")
                        : t("financialCreation.create.saveButton")}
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

export default FinancialCreationCreatePage;
