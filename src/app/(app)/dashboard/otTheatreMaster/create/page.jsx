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
  useGetTheatreByIdQuery,
  useCreateTheatreMutation,
  useUpdateTheatreMutation,
} from "@/features/api/otApi";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getTheatreForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const TheatreCreatePage = () => {
  const t = useT("ot");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("theatreId");
  const { data: theatreData } = useGetTheatreByIdQuery({ id }, { skip: !id });
  const [createTheatre] = useCreateTheatreMutation();
  const [updateTheatre] = useUpdateTheatreMutation();
  const isEditMode = Boolean(id);
  const theatreForm = getTheatreForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      theatreCode: rawValues.theatreCode,
      theatreName: rawValues.theatreName,
      theatreType: rawValues.theatreType || null,
      status: rawValues.status || "Available",
      floor: rawValues.floor || null,
      building: rawValues.building || null,
      description: rawValues.description || null,
      isActive: rawValues.isActive === "1",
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
        ? await updateTheatre(payload)
        : await createTheatre(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("theatreMaster.messages.updated")
            : t("theatreMaster.messages.created")
        );

        router.push("/dashboard/otTheatreMaster");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/otTheatreMaster"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode ? t("theatreMaster.create.updateTitle") : t("theatreMaster.create.createTitle")}
            </CardTitle>
            <CardDescription>{t("theatreMaster.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={
                isEditMode
                  ? theatreData
                    ? `${id}-loaded`
                    : `${id}-loading`
                  : formKey
              }
              ref={formRef}
              fields={theatreForm}
              initialValues={
                isEditMode && theatreData
                  ? {
                      theatreCode: theatreData.data.theatreCode,
                      theatreName: theatreData.data.theatreName,
                      theatreType: theatreData.data.theatreType || "",
                      status: theatreData.data.status || "Available",
                      floor: theatreData.data.floor || "",
                      building: theatreData.data.building || "",
                      description: theatreData.data.description || "",
                      isActive: theatreData.data.isActive ? "1" : "0",
                    }
                  : { status: "Available", isActive: "1" }
              }
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => formRef.current?.reset()}
                  >
                    {t("common.reset")}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/otTheatreMaster")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isEditMode ? t("theatreMaster.create.updateButton") : t("theatreMaster.create.saveButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TheatreCreatePage;
