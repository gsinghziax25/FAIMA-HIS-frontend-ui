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
  useCreateInventoryCategoryMutation,
  useUpdateInventoryCategoryMutation,
  useGetInventoryCategoryByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { getCategoryFields } from "../constants";

const InventoryCategoryCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryCategoryId");
  const { data: inventoryCategory, refetch } = useGetInventoryCategoryByIdQuery(
    { id },
    { skip: !id }
  );
  const [updateInventoryCategory] = useUpdateInventoryCategoryMutation();
  const [createInventoryCategory] = useCreateInventoryCategoryMutation();
  const isEditMode = Boolean(id);

  const categoryFields = getCategoryFields(isEditMode, inventoryCategory, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      categoryName: rawValues.inventoryCategoryName,
      categoryCode: rawValues.inventoryCategoryCode,
      description: rawValues.description,
      isActive: isEditMode ? rawValues.isActive === "1" : true,
      isDelete: isEditMode ? rawValues.isDelete === "1" : false,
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
      if (isEditMode) {
        await updateInventoryCategory({ payload }).unwrap();
      } else {
        await createInventoryCategory({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryCategory.messages.updated")
          : t("inventoryCategory.messages.created")
      );

      router.push("/dashboard/inventoryCategory");

      if (isEditMode) {
        refetch();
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
            href="/dashboard/inventoryCategory"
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
                  ? t("inventoryCategory.create.updateTitle")
                  : t("inventoryCategory.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("inventoryCategory.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={categoryFields}
                initialValues={
                  inventoryCategory?.data
                    ? {
                        inventoryCategoryName:
                          inventoryCategory.data.categoryName,
                        inventoryCategoryCode:
                          inventoryCategory.data.categoryCode,
                        description: inventoryCategory.data.description,
                        isActive:
                          inventoryCategory.data.isActive === false ? "0" : "1",
                        isDelete: inventoryCategory.data.isDelete ? "1" : "2",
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
                      onClick={() =>
                        router.push("/dashboard/inventoryCategory")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryCategory.create.updateButton")
                        : t("inventoryCategory.create.saveButton")}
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

export default InventoryCategoryCreatePage;
