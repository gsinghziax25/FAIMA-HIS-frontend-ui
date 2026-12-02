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
  useGetByIDAllergenTypeMasterQuery,
  useUpdateAllergenTypeMasterMutation,
  useAddAllergenTypeMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getAllergenTypeForm } from "../constants";

const AllergenTypeCreationPage = () => {
  const router = useRouter();
  const t = useT("clinical");
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("allergenTypeId");
  const { data: allergenTypeById } = useGetByIDAllergenTypeMasterQuery(
    { id },
    { skip: !id }
  );
  const [updateAllergenTypeMaster] = useUpdateAllergenTypeMasterMutation();
  const [addAllergenTypeMaster] = useAddAllergenTypeMasterMutation();
  const isEditMode = Boolean(id);
  const allergenTypeByIdData = allergenTypeById?.data;
  const allergenTypeForm = getAllergenTypeForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      name: rawValues.name,
      code: rawValues.code,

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
        ? await updateAllergenTypeMaster(payload)
        : await addAllergenTypeMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("allergenType.messages.updated")
            : t("allergenType.messages.created")
        );

        router.push("/dashboard/allergenType");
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
            href="/dashboard/allergenType"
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
                  ? t("allergenType.create.updateTitle")
                  : t("allergenType.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("allergenType.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? allergenTypeByIdData
                      ? id
                      : `${id}-loading`
                    : "create"
                }
                ref={form3Ref}
                fields={allergenTypeForm}
                initialValues={
                  isEditMode && allergenTypeByIdData
                    ? {
                        name: allergenTypeByIdData.name,
                        code: allergenTypeByIdData.code,
                        isActive:
                          allergenTypeByIdData.isActive === true ? "1" : "0",
                        isDelete:
                          allergenTypeByIdData.isDelete === true ? "1" : "0",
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
                      {t("common.reset")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/allergenType")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("allergenType.create.updateButton")
                        : t("allergenType.create.saveButton")}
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
export default AllergenTypeCreationPage;
