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
import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useClinicTypeByIdQuery,
  useUpdateClinicTypeMutation,
  useCreateClinicTypeMutation,
} from "@/features/api/clinicTypeApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getPatientForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const ClinicTypeMasterCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("clinicTypeId");
  const { data: clinicType } = useClinicTypeByIdQuery(
    { id },
    { skip: !id, refetchOnMountOrArgChange: true }
  );
  const [updateClinicType] = useUpdateClinicTypeMutation();
  const [createClinicType] = useCreateClinicTypeMutation();
  const isEditMode = Boolean(id);
  const clinicTypeData = clinicType?.data;
  const patientForm = getPatientForm(isEditMode, t);
  const isEditDataLoading = isEditMode && clinicTypeData === undefined;
  const toStatusValue = (value) =>
    value === true || value === "true" || value === 1 || value === "1"
      ? "1"
      : "2";

  useEffect(() => {
    if (!isEditMode) return;
    if (clinicType === undefined) return; // still loading

    if (!clinicTypeData) {
      router.replace("/dashboard/clinicTypeMaster");
    }
  }, [isEditMode, clinicType, clinicTypeData, router]);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,
      clinicTypeName: rawValues.clinicTypeName,
      clinicTypeDisplayName: rawValues.clinicTypeName,
      clinicTypeCode: rawValues.clinicTypeCode,
      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",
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
      await (isEditMode
        ? updateClinicType({ payload }).unwrap()
        : createClinicType({ payload }).unwrap());

      handleApiSuccess(
        isEditMode
          ? t("clinicTypeMaster.messages.updated")
          : t("clinicTypeMaster.messages.created")
      );

      router.replace("/dashboard/clinicTypeMaster");
    } catch (error) {
      console.error(error);

      handleApiError(
        error?.data?.title || error?.data?.message || t("clinicTypeMaster.messages.error")
      );
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/clinicTypeMaster"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Clinic Type Creation
        </h1> */}

        <div className="border-0">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode ? t("clinicTypeMaster.create.updateTitle") : t("clinicTypeMaster.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("clinicTypeMaster.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              {isEditDataLoading ? (
                <div className="px-6 py-8 text-sm text-gray-500">
                  {t("common.loading")}
                </div>
              ) : (
                <FormMaster
                  key={isEditMode ? `${id}-${clinicTypeData?.id}` : "create"}
                  ref={form3Ref}
                  fields={patientForm}
                  initialValues={
                    clinicTypeData
                      ? {
                          clinicTypeName: clinicTypeData.clinicTypeName,
                          clinicTypeCode: clinicTypeData.clinicTypeCode,
                          description: clinicTypeData.description,
                          isActive: toStatusValue(clinicTypeData.isActive),
                          isDelete: toStatusValue(clinicTypeData.isDelete),
                        }
                      : {
                          clinicTypeName: "",
                          clinicTypeCode: "",
                          description: "",
                          isActive: "1",
                          isDelete: "2",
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
                          onClick={() => form3Ref.current?.reset()}
                        >
                          {t("common.reset")}
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          router.push("/dashboard/clinicTypeMaster")
                        }
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button type="submit" variant="danger">
                        {isEditMode ? t("clinicTypeMaster.create.updateButton") : t("clinicTypeMaster.create.saveButton")}
                      </Button>
                    </>
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default ClinicTypeMasterCreatePage;
