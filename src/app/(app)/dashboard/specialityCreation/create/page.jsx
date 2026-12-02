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
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useSpecialityMasterByIdQuery,
  useSpecialityMasterPostMutation,
  useSpecialityMasterPUTMutation,
} from "@/features/api/serviceMaster";
import { getSpecialityForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useDepartmentList } from "@/hooks/useAsyncOptions/useDepartmentList";
import { useT } from "@/lib/i18n/useT";

const SpecialityCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("taxId");
  const { data: specialityById } = useSpecialityMasterByIdQuery(
    { id },
    { skip: !id }
  );
  const [specialityMasterPost] = useSpecialityMasterPostMutation();
  const [specialityMasterPUT] = useSpecialityMasterPUTMutation();

  const isEditMode = Boolean(id);
  const specialityByIdData = specialityById?.data;
  const loadDepartmentOptions = useDepartmentList();
  const specialityFormvalues = getSpecialityForm(
    isEditMode,
    loadDepartmentOptions,
    specialityByIdData,
    t
  );

  useEffect(() => {
    if (isEditMode && specialityByIdData === undefined) return;

    if (isEditMode && !specialityByIdData) {
      router.push("/dashboard/specialityCreation");
    }
  }, [isEditMode, specialityByIdData, router]);
  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const formValues = form3Ref.current.getValues();

    const commonPayload = {
      specialityCode: formValues.specialityCode,
      specialityName: formValues.specialityName,
      departmentId: formValues.departmentId,
      description: formValues.description,
      isClinical: formValues.isClinical === "yes",
      isActive: formValues.isActive === "yes",
      isDelete: formValues.isDelete === "yes",
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...commonPayload,
          id: specialityByIdData.id,
          versionNumber: specialityByIdData.versionNumber,
          externalCode: specialityByIdData.externalCode,
          hisNumber: specialityByIdData.hisNumber,
          underUserApporval: specialityByIdData.underUserApporval,
          isLocked: specialityByIdData.isLocked,
          createdBy: specialityByIdData.createdBy,
          createdOn: specialityByIdData.createdOn,
        });

        await specialityMasterPUT({ payload }).unwrap();
      } else {
        const payload = buildCreatePayload({
          ...commonPayload,
        });

        await specialityMasterPost({ payload }).unwrap();
      }

      router.push("/dashboard/specialityCreation");
    } catch (error) {
      console.log("error", error);
    }
  };
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/specialityCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Speciality Form</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("specialityCreation.create.updateTitle") : t("specialityCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("specialityCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={specialityFormvalues}
                initialValues={
                  isEditMode && specialityByIdData
                    ? {
                        specialityName: specialityByIdData.specialityName,
                        specialityCode: specialityByIdData.specialityCode,
                        departmentId: specialityByIdData?.departmentId,
                        isClinical: specialityByIdData.isClinical
                          ? "yes"
                          : "no",
                        isActive: specialityByIdData.isActive ? "yes" : "no",
                        isDelete: specialityByIdData.isDelete ? "yes" : "no",
                        description: specialityByIdData.description,
                      }
                    : {
                        isActive: "yes",
                        isDelete: "no",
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
                        router.push("/dashboard/specialityCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("specialityCreation.create.updateButton") : t("specialityCreation.create.saveButton")}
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

export default SpecialityCreatePage;
