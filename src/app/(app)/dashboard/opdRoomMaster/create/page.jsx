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
import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useGetByIDRoomMasterQuery,
  useAddRoomMasterMutation,
  useUpdateRoomMasterMutation,
} from "@/features/api/opdMasterApi";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getRoomMasterForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const RoomMasterCreatePage = () => {
  const t = useT("opd");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("roomId");
  const { data: roomData } = useGetByIDRoomMasterQuery({ id }, { skip: !id });
  const [addRoomMaster] = useAddRoomMasterMutation();
  const [updateRoomMaster] = useUpdateRoomMasterMutation();
  const isEditMode = Boolean(id);

  const { data: departmentsData } = useSpecialityMasterQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const departmentOptions = useMemo(
    () =>
      (departmentsData?.data ?? []).map((dept) => ({
        label: dept.specialityName,
        value: dept.id,
      })),
    [departmentsData]
  );

  const roomMasterForm = getRoomMasterForm({
    departmentOptions,
    isEditMode,
    t,
  });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      roomNumber: rawValues.roomNumber,
      roomName: rawValues.roomName || null,
      departmentId: rawValues.departmentId || null,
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
        ? await updateRoomMaster(payload)
        : await addRoomMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        const successMessage = isEditMode
          ? t("roomMaster.messages.updated")
          : t("roomMaster.messages.created");
        handleApiSuccess({ en: successMessage, ar: successMessage });

        router.push("/dashboard/opdRoomMaster");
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
            href="/dashboard/opdRoomMaster"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("roomMaster.create.updateTitle")
                  : t("roomMaster.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("roomMaster.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? roomData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : formKey
                }
                ref={formRef}
                fields={roomMasterForm}
                initialValues={
                  isEditMode && roomData
                    ? {
                        roomNumber: roomData.data.roomNumber,
                        roomName: roomData.data.roomName || "",
                        departmentId: roomData.data.departmentId || "",
                        isActive: roomData.data.isActive ? "1" : "0",
                      }
                    : { isActive: "1" }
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
                      onClick={() => router.push("/dashboard/opdRoomMaster")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("roomMaster.create.updateButton")
                        : t("roomMaster.create.saveButton")}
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

export default RoomMasterCreatePage;
