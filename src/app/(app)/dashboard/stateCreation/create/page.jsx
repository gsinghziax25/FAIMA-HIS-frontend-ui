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
  useStateByIdQuery,
  useStatePostMutation,
  useStatePutMutation,
} from "@/features/api/geoApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getStateFormValues } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useCountryList } from "@/hooks/useAsyncOptions/useCountryList";

const StateCreationCreatePage = () => {
  const t = useT("geo");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("stateId");
  const { data: stateById } = useStateByIdQuery({ id }, { skip: !id });
  const [addState] = useStatePostMutation();
  const [updateState] = useStatePutMutation();
  const isEditMode = Boolean(id);
  const stateByIdData = stateById?.data;

  const loadCountryOptions = useCountryList();

  const stateFormvalues = getStateFormValues(
    isEditMode,
    loadCountryOptions,
    stateByIdData,
    t
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      stateDisplayName: rawValues.stateName,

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
        ? await updateState({ payload })
        : await addState({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("stateCreation.messages.updated")
            : t("stateCreation.messages.created")
        );

        router.push("/dashboard/stateCreation");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  // Don't render form until we have country options in edit mode
  if (isEditMode && !stateByIdData) {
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
            href="/dashboard/stateCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">State Creation</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("stateCreation.create.updateTitle")
                  : t("stateCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("stateCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={stateFormvalues}
                initialValues={
                  isEditMode && stateByIdData
                    ? {
                        stateName: stateByIdData.stateName,
                        stateDescription: stateByIdData.stateDescription,
                        countryId: stateByIdData.countryId,
                        isDeleted: stateByIdData.isDeleted ? "1" : "2",
                        isActive: stateByIdData.isActive ? "1" : "2",
                      }
                    : {
                        isActive: "1",
                        isDeleted: "2",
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
                      onClick={() => router.push("/dashboard/stateCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("stateCreation.create.updateButton")
                        : t("stateCreation.create.saveButton")}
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

export default StateCreationCreatePage;
