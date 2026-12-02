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
  useGetWardByIdQuery,
  useCreateWardMutation,
  useUpdateWardMutation,
} from "@/features/api/ipdApi";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getWardForm } from "../constants";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";

const WardCreatePage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("wardId");
  const { data: wardData } = useGetWardByIdQuery({ id }, { skip: !id });
  const [createWard] = useCreateWardMutation();
  const [updateWard] = useUpdateWardMutation();
  const isEditMode = Boolean(id);

  const loadSpecialityOptions = useSpecialityList();

  const editWardData = isEditMode && wardData ? wardData?.data : null;

  const wardForm = getWardForm(
    isEditMode,
    t,
    loadSpecialityOptions,
    editWardData
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      wardCode: rawValues.wardCode,
      wardName: rawValues.wardName,
      wardType: rawValues.wardType,
      floor: rawValues.floor || null,
      building: rawValues.building || null,
      description: rawValues.description || null,

      licensedBeds:
        rawValues.licensedBeds !== "" && rawValues.licensedBeds !== undefined
          ? Number(rawValues.licensedBeds)
          : 0,

      operationalBeds:
        rawValues.operationalBeds !== "" &&
        rawValues.operationalBeds !== undefined
          ? Number(rawValues.operationalBeds)
          : 0,

      temporarilyUnavailableBeds:
        rawValues.temporarilyUnavailableBeds !== "" &&
        rawValues.temporarilyUnavailableBeds !== undefined
          ? Number(rawValues.temporarilyUnavailableBeds)
          : 0,

      specialtyId: rawValues.specialtyId || null,
      genderRestriction: rawValues.genderRestriction || null,
      patientTypeRestriction: rawValues.patientTypeRestriction || null,
      isolationCapable: rawValues.isolationCapable === "1",
      placementConstraints: rawValues.placementConstraints || null,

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
        ? await updateWard(payload)
        : await createWard(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("wardMaster.messages.updated")
            : t("wardMaster.messages.created")
        );

        router.push("/dashboard/ipdWardMaster");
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
            href="/dashboard/ipdWardMaster"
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
                  ? t("wardMaster.create.updateTitle")
                  : t("wardMaster.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("wardMaster.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? wardData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : formKey
                }
                ref={formRef}
                fields={wardForm}
                initialValues={
                  isEditMode && wardData
                    ? {
                        wardCode: wardData.data.wardCode || "",
                        wardName: wardData.data.wardName || "",
                        wardType: wardData.data.wardType || "",

                        floor: wardData.data.floor || "",
                        building: wardData.data.building || "",
                        description: wardData.data.description || "",

                        // New fields
                        licensedBeds: wardData.data.licensedBeds ?? 0,

                        operationalBeds: wardData.data.operationalBeds ?? 0,

                        temporarilyUnavailableBeds:
                          wardData.data.temporarilyUnavailableBeds ?? 0,

                        specialtyId: wardData.data.specialtyId || "",

                        genderRestriction:
                          wardData.data.genderRestriction || "",

                        patientTypeRestriction:
                          wardData.data.patientTypeRestriction || "",

                        isolationCapable: wardData.data.isolationCapable
                          ? "1"
                          : "0",

                        placementConstraints:
                          wardData.data.placementConstraints || "",

                        isActive: wardData.data.isActive ? "1" : "0",
                      }
                    : {
                        licensedBeds: 0,
                        operationalBeds: 0,
                        temporarilyUnavailableBeds: 0,

                        specialtyId: "",

                        genderRestriction: "",
                        patientTypeRestriction: "",

                        isolationCapable: "0",

                        placementConstraints: "",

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
                      onClick={() => router.push("/dashboard/ipdWardMaster")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("wardMaster.create.updateButton")
                        : t("wardMaster.create.saveButton")}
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

export default WardCreatePage;
