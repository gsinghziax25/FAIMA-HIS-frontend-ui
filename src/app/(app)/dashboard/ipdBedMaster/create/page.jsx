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
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useGetBedByIdQuery,
  useCreateBedMutation,
  useUpdateBedMutation,
  useGetWardsQuery,
  useGetRoomsByWardQuery,
  useGetRoomByIdQuery,
} from "@/features/api/ipdApi";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getBedForm } from "../constants";

const BedCreatePage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("bedId");
  const { data: bedData } = useGetBedByIdQuery({ id }, { skip: !id });
  const [createBed] = useCreateBedMutation();
  const [updateBed] = useUpdateBedMutation();
  const isEditMode = Boolean(id);

  // The Bed DTO only carries roomId, not wardId — the Ward selector here is a UI-only cascade
  // used to filter the Room dropdown, so on edit we resolve the bed's room back to its ward once.
  const [selectedWardId, setSelectedWardId] = useState("");
  const wardPrefillDone = useRef(false);
  const editingRoomId = bedData?.data?.roomId;
  const { data: editingRoomData } = useGetRoomByIdQuery(
    { id: editingRoomId },
    { skip: !editingRoomId || wardPrefillDone.current }
  );

  useEffect(() => {
    if (
      isEditMode &&
      editingRoomData?.data?.wardId &&
      !wardPrefillDone.current
    ) {
      setSelectedWardId(editingRoomData.data.wardId);
      wardPrefillDone.current = true;
    }
  }, [isEditMode, editingRoomData]);

  const { data: wardsData } = useGetWardsQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const wardOptions = useMemo(
    () =>
      (wardsData?.data ?? [])
        .filter((ward) => ward?.isActive === true)
        ?.map((ward) => ({
          label: `${ward.wardCode} - ${ward.wardName}`,
          value: ward.id,
        })),
    [wardsData]
  );

  const { data: roomsByWard } = useGetRoomsByWardQuery(selectedWardId, {
    skip: !selectedWardId,
  });
  const roomOptions = useMemo(
    () =>
      (roomsByWard?.data ?? [])
        ?.filter((ward) => ward?.isActive === true)
        ?.map((room) => ({
          label: `${room.roomCode} - ${room.roomName}`,
          value: room.id,
        })),
    [roomsByWard]
  );

  const handleWardChange = (wardId) => {
    setSelectedWardId(wardId);
    formRef.current?.setValue("roomId", "");
  };

  const bedForm = getBedForm({
    wardOptions,
    roomOptions,
    isEditMode,
    onWardChange: handleWardChange,
    t,
    currentStatus: isEditMode ? bedData?.data?.status : "Vacant",
  });

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      roomId: rawValues.roomId,
      bedCode: rawValues.bedCode,
      bedType: rawValues.bedType,
      dailyRate:
        rawValues.dailyRate !== undefined &&
        rawValues.dailyRate !== null &&
        rawValues.dailyRate !== ""
          ? Number(rawValues.dailyRate)
          : null,
      description: rawValues.description || null,
      isolationCapable: rawValues.isolationCapable === "1",
      levelOfCare: rawValues.levelOfCare || null,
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
        ? await updateBed(payload)
        : await createBed(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("bedMaster.messages.updated")
            : t("bedMaster.messages.created")
        );

        router.push("/dashboard/ipdBedMaster");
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
            href="/dashboard/ipdBedMaster"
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
                  ? t("bedMaster.create.updateTitle")
                  : t("bedMaster.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("bedMaster.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? bedData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : formKey
                }
                ref={formRef}
                fields={bedForm}
                initialValues={
                  isEditMode && bedData
                    ? {
                        wardId: selectedWardId,
                        roomId: bedData.data.roomId,
                        bedCode: bedData.data.bedCode,
                        bedType: bedData.data.bedType || "",
                        dailyRate:
                          bedData.data.dailyRate != null
                            ? String(bedData.data.dailyRate)
                            : "",
                        description: bedData.data.description || "",
                        isolationCapable: bedData.data.isolationCapable
                          ? "1"
                          : "0",
                        levelOfCare: bedData.data.levelOfCare || "",
                        isActive: bedData.data.isActive ? "1" : "0",
                      }
                    : { isActive: "1", isolationCapable: "0", levelOfCare: "" }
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
                      onClick={() => router.push("/dashboard/ipdBedMaster")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("bedMaster.create.updateButton")
                        : t("bedMaster.create.saveButton")}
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

export default BedCreatePage;
