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
  useGetByIDAppointmentTypeMasterQuery,
  useAddAppointmentTypeMasterMutation,
  useUpdateAppointmentTypeMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getAppointmentTypeForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const AppointmentTypeCreationPage = () => {
  const router = useRouter();
  const t = useT("appointment");
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("appointmentType");
  const { data: appointmentTypeById } = useGetByIDAppointmentTypeMasterQuery(
    { id },
    { skip: !id }
  );
  const isEditMode = Boolean(id);
  const appointmentTypeByIdData = appointmentTypeById?.data;
  const [updateAppointmentTypeMaster, { isLoading: isUpdating }] =
    useUpdateAppointmentTypeMasterMutation();
  const [addAppointmentTypeMaster, { isLoading: isAdding }] =
    useAddAppointmentTypeMasterMutation();

  const appointmentTypeForm = getAppointmentTypeForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      colorCode: rawValues.colorCode,
      defaultDurationMinutes: rawValues.defaultDurationMinutes,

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
        ? await updateAppointmentTypeMaster(payload)
        : await addAppointmentTypeMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("appointmentType.messages.updated")
            : t("appointmentType.messages.created")
        );

        router.push("/dashboard/appointmentTypeCreation");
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
            href="/dashboard/appointmentTypeCreation"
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

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("appointmentType.form.updateTitle")
                  : t("appointmentType.form.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("appointmentType.form.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? appointmentTypeByIdData
                      ? id
                      : `${id}-loading`
                    : "create"
                }
                ref={form3Ref}
                fields={appointmentTypeForm}
                initialValues={
                  isEditMode && appointmentTypeByIdData
                    ? {
                        code: appointmentTypeByIdData.code,
                        name: appointmentTypeByIdData.name,
                        colorCode: appointmentTypeByIdData.colorCode,
                        defaultDurationMinutes:
                          appointmentTypeByIdData.defaultDurationMinutes,
                        isDelete:
                          appointmentTypeByIdData.isDelete === true ? "1" : "0",
                        isActive:
                          appointmentTypeByIdData.isActive === true ? "1" : "0",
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
                      {t("appointmentType.form.reset")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/appointmentTypeCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("appointmentType.form.update")
                        : t("appointmentType.form.save")}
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

export default AppointmentTypeCreationPage;
