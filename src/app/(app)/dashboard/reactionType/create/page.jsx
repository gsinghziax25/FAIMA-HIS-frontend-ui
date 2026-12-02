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
  useGetByIDReactionTypeMasterQuery,
  useAddReactionTypeMasterMutation,
  useUpdateReactionTypeMasterMutation,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getReactionTypeForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const ReactionTypeCreatePage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("reactionTypeId");
  const { data: reactionTypeByIdData } = useGetByIDReactionTypeMasterQuery(
    { id },
    { skip: !id }
  );

  const [addReactionTypeMaster, { isLoading: isAddLoading }] =
    useAddReactionTypeMasterMutation();
  const [updateReactionTypeMaster, { isLoading: isUpdateLoading }] =
    useUpdateReactionTypeMasterMutation();
  const isEditMode = Boolean(id);
  const reactionTypeForm = getReactionTypeForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,
      category: rawValues.category,

      isEmergency:
        rawValues.isEmergency === true || rawValues.isEmergency === "true",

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
        ? await updateReactionTypeMaster(payload)
        : await addReactionTypeMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("reactionType.messages.updated")
            : t("reactionType.messages.created")
        );

        router.push("/dashboard/reactionType");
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
            href="/dashboard/reactionType"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Reaction Type Creation Form</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("reactionType.create.updateTitle") : t("reactionType.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("reactionType.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? reactionTypeByIdData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : form3Key
                }
                ref={form3Ref}
                fields={reactionTypeForm}
                initialValues={
                  isEditMode && reactionTypeByIdData
                    ? {
                        name: reactionTypeByIdData.data.name,
                        code: reactionTypeByIdData.data.code,
                        category: reactionTypeByIdData.data.category,
                        isEmergency:
                          reactionTypeByIdData.data.isEmergency === true
                            ? "true"
                            : "false",
                        isActive:
                          reactionTypeByIdData.data.isActive === true
                            ? "1"
                            : "0",
                        isDelete:
                          reactionTypeByIdData.data.isDelete === true
                            ? "1"
                            : "0",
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
                      onClick={() => router.push("/dashboard/reactionType")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("reactionType.create.updateButton") : t("reactionType.create.saveButton")}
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
export default ReactionTypeCreatePage;
