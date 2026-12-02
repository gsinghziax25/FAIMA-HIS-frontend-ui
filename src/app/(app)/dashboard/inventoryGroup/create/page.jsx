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
  useCreateInventoryGroupMutation,
  useUpdateInventoryGroupMutation,
  useGetInventoryGroupByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getGroupFormFields } from "../constants";
import { useT } from "@/lib/i18n/useT";

const InventoryGroupCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryGroupId");
  const { data: inventoryGroup, refetch } = useGetInventoryGroupByIdQuery(
    { id },
    { skip: !id }
  );
  const [updateInventoryGroup] = useUpdateInventoryGroupMutation();
  const [createInventoryGroup] = useCreateInventoryGroupMutation();
  const isEditMode = Boolean(id);

  const formFields = getGroupFormFields(isEditMode, t);
  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      groupName: rawValues.inventoryGroupName,
      groupCode: rawValues.inventoryGroupCode,
      description: rawValues.description,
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
          isActive: true,
          isDelete: false,
        });

    try {
      if (isEditMode) {
        await updateInventoryGroup({ payload }).unwrap();
      } else {
        await createInventoryGroup({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryGroup.messages.updated")
          : t("inventoryGroup.messages.created")
      );

      router.push("/dashboard/inventoryGroup");
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }

    if (isEditMode) {
      refetch();
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/inventoryGroup"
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
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryGroup.create.updateTitle")
                  : t("inventoryGroup.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("inventoryGroup.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={formFields}
                initialValues={
                  inventoryGroup?.data
                    ? {
                        inventoryGroupName: inventoryGroup.data.groupName,
                        inventoryGroupCode: inventoryGroup.data.groupCode,
                        description: inventoryGroup.data.description,
                        isActive:
                          inventoryGroup.data.isActive === false ? "0" : "1",
                        isDelete: inventoryGroup.data.isDelete ? "1" : "2",
                      }
                    : {}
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
                      onClick={() => router.push("/dashboard/inventoryGroup")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryGroup.create.updateButton")
                        : t("inventoryGroup.create.saveButton")}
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

export default InventoryGroupCreatePage;
