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
  useCountryByIdQuery,
  useCountyPostMutation,
  useCountryPutMutation,
} from "@/features/api/geoApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getCountryFormvalues } from "./constants";

const CountryCreationCreatePage = () => {
  const t = useT("geo");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("countryId");
  const isEditMode = Boolean(id);
  const countryFormvalues = getCountryFormvalues(isEditMode, t);
  const [form3Key, setForm3Key] = useState(0);
  const { data: countryById } = useCountryByIdQuery({ id }, { skip: !id });
  const [countryPost] = useCountyPostMutation();
  const [countryPut] = useCountryPutMutation();

  const countryByIdData = countryById?.data;

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      countryName: rawValues.countryName,
      countryDisplayName: rawValues.countryName,
      countryDescription: rawValues.countryDescription,
      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDeleted === "1",
      isLocked: true,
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
        ? await countryPut({ payload })
        : await countryPost({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("countryCreation.messages.updated")
            : t("countryCreation.messages.created")
        );

        router.push("/dashboard/countryCreation");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  // Don't render form until we have data in edit mode
  if (isEditMode && !countryByIdData) {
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
            href="/dashboard/countryCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("countryCreation.create.updateTitle") : t("countryCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("countryCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={countryFormvalues}
                initialValues={
                  isEditMode && countryByIdData
                    ? {
                        countryName: countryByIdData.countryName,
                        countryDescription: countryByIdData.countryDescription,
                        isDeleted: countryByIdData.isDelete ? "1" : "0",
                        isActive: countryByIdData.isActive ? "1" : "0",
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
                    {!isEditMode && (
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
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/countryCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("countryCreation.create.updateButton") : t("countryCreation.create.saveButton")}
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

export default CountryCreationCreatePage;
