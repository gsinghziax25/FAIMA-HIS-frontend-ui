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
  useCreateInventoryStockTypeMutation,
  useUpdateInventoryStockTypeMutation,
  useGetInventoryStockTypeByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getStockTypeForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const InventoryStockTypeCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryStockTypeId");

  const [updateInventoryStockType] = useUpdateInventoryStockTypeMutation();
  const [createInventoryStockType] = useCreateInventoryStockTypeMutation();
  const { data: inventoryStockType } = useGetInventoryStockTypeByIdQuery(
    { id },
    { skip: !id }
  );

  const isEditMode = Boolean(id);
  const stockTypeForm = getStockTypeForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      stockTypeCode: rawValues.stockTypeCode,
      stockTypeName: rawValues.stockTypeName,
      description: rawValues.description,
      isExpirable: rawValues.isExpirable === "1",
      isReusable: rawValues.isReusable === "1",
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
        ? await updateInventoryStockType({ payload })
        : await createInventoryStockType({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryStockType.messages.updated")
            : t("inventoryStockType.messages.created")
        );
        router.push("/dashboard/inventoryStockType");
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
            href="/dashboard/inventoryStockType"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
                    Inventory StockType Creation
                </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryStockType.create.updateTitle")
                  : t("inventoryStockType.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryStockType.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={stockTypeForm}
                initialValues={
                  inventoryStockType?.data
                    ? {
                        stockTypeCode: inventoryStockType.data.stockTypeCode,
                        stockTypeName: inventoryStockType.data.stockTypeName,
                        description: inventoryStockType.data.description,
                        isExpirable: inventoryStockType.data.isExpirable
                          ? "1"
                          : "0",
                        isReusable: inventoryStockType.data.isReusable
                          ? "1"
                          : "0",
                        isActive:
                          inventoryStockType.data.isActive === false
                            ? "0"
                            : "1",
                        isDelete: inventoryStockType.data.isDelete ? "1" : "2",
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
                        router.push("/dashboard/inventoryStockType")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryStockType.create.updateButton")
                        : t("inventoryStockType.create.saveButton")}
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

export default InventoryStockTypeCreatePage;
