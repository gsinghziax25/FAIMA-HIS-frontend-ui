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
  useGetRoomByIdQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useGetWardsQuery,
} from "@/features/api/ipdApi";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getRoomForm } from "../constants";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
import { useSpecialityMasterByIdQuery } from "@/features/api/serviceMaster";

const RoomCreatePage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("roomId");
  const { data: roomData } = useGetRoomByIdQuery({ id }, { skip: !id });
  const [createRoom] = useCreateRoomMutation();
  const [updateRoom] = useUpdateRoomMutation();
  const isEditMode = Boolean(id);

  const editRoomData = isEditMode && roomData ? roomData?.data : null;
  const specialtyId = editRoomData?.specialtyId;
  const specialtyName =
    editRoomData?.specialityName || editRoomData?.specialtyName;
  const { currentData: savedSpeciality } = useSpecialityMasterByIdQuery(
    { id: specialtyId },
    { skip: !specialtyId || Boolean(specialtyName) }
  );

  // Wards feed the required Ward dropdown — a Room must belong to a Ward.
  const { data: wardsData } = useGetWardsQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const loadSpecialityOptions = useSpecialityList();
  const wardOptions = useMemo(
    () =>
      (wardsData?.data ?? [])
        .filter((ward) => ward.isActive === true)
        .map((ward) => ({
          label: `${ward.wardCode} - ${ward.wardName}`,
          value: ward.id,
        })),
    [wardsData]
  );

  const roomForm = getRoomForm({
    wardOptions,
    isEditMode,
    t,
    editRoomData: editRoomData
      ? {
          ...editRoomData,
          specialityName:
            specialtyName || savedSpeciality?.data?.specialityName,
        }
      : null,
    loadSpecialityOptions,
  });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      wardId: rawValues.wardId,
      roomCode: rawValues.roomCode,
      roomName: rawValues.roomName,
      roomType: rawValues.roomType || null,
      capacity:
        rawValues.capacity !== "" && rawValues.capacity !== undefined
          ? Number(rawValues.capacity)
          : 0,

      occupancyLimit:
        rawValues.occupancyLimit !== "" &&
        rawValues.occupancyLimit !== undefined
          ? Number(rawValues.occupancyLimit)
          : 0,

      specialtyId: rawValues.specialtyId || null,
      genderRestriction: rawValues.genderRestriction || null,
      isolationCapable: rawValues.isolationCapable === "1",
      operationalStatus: rawValues.operationalStatus || null,
      description: rawValues.description || null,
      isActive: rawValues.isActive === "1",
    };

    console.log("commonPayload", commonPayload);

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
        ? await updateRoom(payload)
        : await createRoom(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("roomMaster.messages.updated")
            : t("roomMaster.messages.created")
        );

        router.push("/dashboard/ipdRoomMaster");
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
            href="/dashboard/ipdRoomMaster"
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
                {isEditMode
                  ? t("roomMaster.create.updateTitle")
                  : t("roomMaster.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("roomMaster.create.description")}qwdrfr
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
                fields={roomForm}
                // initialValues={
                //   isEditMode && roomData
                //     ? {
                //         wardId: roomData.data.wardId,
                //         roomCode: roomData.data.roomCode,
                //         roomName: roomData.data.roomName,
                //         roomType: roomData.data.roomType || "",
                //         description: roomData.data.description || "",
                //         isActive: roomData.data.isActive ? "1" : "0",
                //       }
                //     : { isActive: "1" }
                // }
                initialValues={
                  isEditMode && roomData
                    ? {
                        wardId: roomData.data.wardId || "",
                        roomCode: roomData.data.roomCode || "",
                        roomName: roomData.data.roomName || "",
                        roomType: roomData.data.roomType || "",
                        capacity: roomData.data.capacity ?? 0,
                        occupancyLimit: roomData.data.occupancyLimit ?? 0,
                        specialtyId: roomData.data.specialtyId || "",
                        genderRestriction:
                          roomData.data.genderRestriction || "",

                        isolationCapable: roomData.data.isolationCapable
                          ? "1"
                          : "0",

                        operationalStatus:
                          roomData.data.operationalStatus || "",

                        description: roomData.data.description || "",

                        isActive: roomData.data.isActive ? "1" : "0",
                      }
                    : {
                        capacity: 0,
                        occupancyLimit: 0,
                        specialtyId: "",
                        genderRestriction: "",
                        isolationCapable: "0",
                        operationalStatus: "Open",
                        isActive: "1",
                      }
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
                      onClick={() => router.push("/dashboard/ipdRoomMaster")}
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

export default RoomCreatePage;
