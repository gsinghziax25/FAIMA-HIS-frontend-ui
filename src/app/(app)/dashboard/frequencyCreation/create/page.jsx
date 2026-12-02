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
  useGetByIDFrequencyMasterQuery,
  useAddFrequencyMasterMutation,
  useUpdateFrequencyMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const FrequencyCreationPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("frequencyId");
  const { data: frequencyById } = useGetByIDFrequencyMasterQuery(
    { id },
    { skip: !id }
  );
  const [addFrequencyMaster] = useAddFrequencyMasterMutation();
  const [updateFrequencyMaster] = useUpdateFrequencyMasterMutation();

  const isEditMode = Boolean(id);
  const frequencyByIdData = frequencyById?.data;

  const frequencyForm = [
    {
      name: "code",
      label: t("frequencyCreation.form.code"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "name",
      label: t("frequencyCreation.form.name"),
      type: "text",
      required: true,
      gridCols: 1,
    },

    {
      name: "abbreviation",
      label: t("frequencyCreation.form.abbreviation"),
      minLength: 3,
      maxLength: 10,
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "timesPerDay",
      label: t("frequencyCreation.form.timesPerDay"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "hourInterval",
      label: t("frequencyCreation.form.hourInterval"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("frequencyCreation.form.active"),
            type: "radio",
            defaultValue: "1",
            options: [
              { label: t("common.yes"), value: "1" },
              { label: t("common.no"), value: "0" },
            ],
            gridCols: 1,
          },
          // {
          //   name: "isDelete",
          //   label: "Delete",
          //   type: "radio",
          //   defaultValue: "0",
          //   options: [
          //     { label: "Yes", value: "1" },
          //     { label: "No", value: "0" },
          //   ],
          //   gridCols: 1,
          // },
        ]
      : []),
  ];

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      abbreviation: rawValues.abbreviation,
      timesPerDay: rawValues.timesPerDay,
      hourInterval: rawValues.hourInterval,

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",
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
        ? await updateFrequencyMaster(payload)
        : await addFrequencyMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("frequencyCreation.messages.updated")
            : t("frequencyCreation.messages.created")
        );

        router.push("/dashboard/frequencyCreation");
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
            href="/dashboard/frequencyCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Frequency Creation Form</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("frequencyCreation.create.updateTitle") : t("frequencyCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("frequencyCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={frequencyForm}
                initialValues={
                  isEditMode && frequencyByIdData
                    ? {
                        name: frequencyByIdData.name,
                        code: frequencyByIdData.code,
                        abbreviation: frequencyByIdData.abbreviation,
                        timesPerDay: frequencyByIdData.timesPerDay,
                        hourInterval: frequencyByIdData.hourInterval,
                        isActive:
                          frequencyByIdData.isActive === true ? "1" : "0",
                        isDelete:
                          frequencyByIdData.isDelete === true ? "1" : "0",
                      }
                    : { isActive: "1", isDelete: "0" }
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
                        router.push("/dashboard/frequencyCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("frequencyCreation.create.updateButton") : t("frequencyCreation.create.saveButton")}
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
export default FrequencyCreationPage;
