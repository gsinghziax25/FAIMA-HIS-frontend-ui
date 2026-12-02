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
  useTaxByIdQuery,
  useTaxPostMutation,
  useTaxPutMutation,
} from "@/features/api/taxApi";
import { useCountryQuery } from "@/features/api/geoApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getTaxForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useCountryList } from "@/hooks/useAsyncOptions/useCountryList";

const TaxCreatePage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("taxId");
  const { data: taxById } = useTaxByIdQuery({ id }, { skip: !id });
  const [taxMasterPost] = useTaxPostMutation();
  const [taxMasterPut] = useTaxPutMutation();
  const isEditMode = Boolean(id);
  const taxByIdData = taxById?.data;


  const loadCountryOptions = useCountryList();

  const taxForm = getTaxForm(isEditMode, loadCountryOptions, taxByIdData, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      taxName: rawValues.taxName,
      taxDisplayName: rawValues.taxDisplayName,
      taxRate: rawValues.taxRate,
      countryId: rawValues.countryId,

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
        ? await taxMasterPut({ payload })
        : await taxMasterPost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("taxCreation.messages.updated")
            : t("taxCreation.messages.created")
        );

        router.push("/dashboard/taxCreation");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  // Don't render form until we have country options in edit mode
  if (isEditMode && (!taxByIdData)) {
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
            href="/dashboard/taxCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Tax Form</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("taxCreation.create.updateTitle")
                  : t("taxCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("taxCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={taxForm}
                initialValues={
                  isEditMode && taxByIdData
                    ? {
                        taxName: taxByIdData.taxName,
                        taxDisplayName: taxByIdData.taxDisplayName,
                        taxRate: taxByIdData.taxRate,
                        countryId: taxByIdData.countryId,
                        isActive: taxByIdData.isActive ? "1" : "0",
                        isDeleted: taxByIdData.isDeleted ? "1" : "0",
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
                      onClick={() => router.push("/dashboard/taxCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("taxCreation.create.updateButton")
                        : t("taxCreation.create.saveButton")}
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

export default TaxCreatePage;
