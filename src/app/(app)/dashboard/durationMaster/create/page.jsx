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
  useGetByIDDurationMasterQuery,
  useAddDurationMasterMutation,
  useUpdateDurationMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getDurationForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const DurationMasterPage = () => {
  const t = useT("clinical");
  const tx = useT("opd");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("durationMasterId");
  const { data: durationByIdData } = useGetByIDDurationMasterQuery(
    { id },
    { skip: !id }
  );
  const [addDurationMaster, { isLoading: isAddLoading }] =
    useAddDurationMasterMutation();
  const [updateDurationMaster, { isLoading: isUpdateLoading }] =
    useUpdateDurationMasterMutation();
  const isEditMode = Boolean(id);

  const durationForm = getDurationForm(isEditMode, t, tx);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      days: rawValues.days,
      unit: rawValues.unit || "Days",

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
        ? await updateDurationMaster(payload)
        : await addDurationMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("durationMaster.messages.updated")
            : t("durationMaster.messages.created")
        );

        router.push("/dashboard/durationMaster");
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
            href="/dashboard/durationMaster"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Duration Creation Form</h1> */}
        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("durationMaster.create.updateTitle") : t("durationMaster.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("durationMaster.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={durationForm}
                initialValues={
                  isEditMode && durationByIdData
                    ? {
                        name: durationByIdData.data.name,
                        code: durationByIdData.data.code,
                        days: durationByIdData.data.days,
                        unit: durationByIdData.data.unit || "Days",
                        isActive:
                          durationByIdData.data.isActive === true ? "1" : "0",
                        isDelete:
                          durationByIdData.data.isDelete === true ? "1" : "0",
                      }
                    : { isActive: "1", isDelete: "0", unit: "Days" }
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
                      onClick={() => router.push("/dashboard/durationMaster")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("durationMaster.create.updateButton") : t("durationMaster.create.saveButton")}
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
export default DurationMasterPage;
