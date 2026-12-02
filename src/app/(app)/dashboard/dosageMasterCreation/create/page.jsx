"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { useT } from "@/lib/i18n/useT";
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
  useGetByIDDosageMasterQuery,
  useAddDosageMasterMutation,
  useUpdateDosageMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getDosageForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const DosageMasterCreationPage = () => {
  const router = useRouter();
  const t = useT("clinical");
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("dosageMasterCreationId");
  const { data: dosageByIdData } = useGetByIDDosageMasterQuery(
    { id },
    { skip: !id }
  );
  const [addDosageMaster, { isLoading: isAddLoading }] =
    useAddDosageMasterMutation();
  const [updateDosageMaster, { isLoading: isUpdateLoading }] =
    useUpdateDosageMasterMutation();
  const isEditMode = Boolean(id);
  const dosageForm = getDosageForm(isEditMode, t);
  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      defaultRouteCode: rawValues.routeCode,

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
        ? await updateDosageMaster(payload)
        : await addDosageMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("dosageMasterCreation.messages.updated")
            : t("dosageMasterCreation.messages.created")
        );

        router.push("/dashboard/dosageMasterCreation");
      }
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }

    console.log(payload);
  };
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/dosageMasterCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Dosage Creation Form</h1> */}
        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("dosageMasterCreation.create.updateTitle")
                  : t("dosageMasterCreation.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("dosageMasterCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={dosageForm}
                initialValues={
                  isEditMode && dosageByIdData
                    ? {
                        name: dosageByIdData.data.name,
                        code: dosageByIdData.data.code,
                        routeCode: dosageByIdData.data.defaultRouteCode,
                        isActive: dosageByIdData.data.isActive ? "1" : "0",
                        isDelete: dosageByIdData.data.isDelete ? "1" : "0",
                      }
                    : {
                        isActive: "1",
                        isDelete: "0",
                      }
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
                        router.push("/dashboard/dosageMasterCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("dosageMasterCreation.create.updateButton")
                        : t("dosageMasterCreation.create.saveButton")}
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
export default DosageMasterCreationPage;
