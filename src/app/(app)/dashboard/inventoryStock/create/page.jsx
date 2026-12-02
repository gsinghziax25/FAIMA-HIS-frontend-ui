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
  useCreateInventoryStockMutation,
  useUpdateInventoryStockMutation,
  useGetAllInventoryItemsQuery,
  useGetAllInventoryUnitQuery,
  useGetAllInventoryItemBatchQuery,
  useGetInventoryStockByIdQuery,
  useGetAllInventorySectionQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getInventoryStockForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const InventoryStockCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryStockId");

  const [updateInventoryStock] = useUpdateInventoryStockMutation();
  const [createInventoryStock] = useCreateInventoryStockMutation();
  const { data: inventoryStock } = useGetInventoryStockByIdQuery(
    { id },
    { skip: !id }
  );

  const { data: inventoryItemsData } = useGetAllInventoryItemsQuery();
  const { data: inventoryUnitData } = useGetAllInventoryUnitQuery();
  const { data: inventoryItemBatchData } = useGetAllInventoryItemBatchQuery();
  const { data: inventorySectionData } = useGetAllInventorySectionQuery();
  const isEditMode = Boolean(id);
  const [selectedItemId, setSelectedItemId] = useState(null);

  const itemOptions =
    inventoryItemsData?.data?.map((item) => ({
      label: item.itemName,
      value: item.id,
    })) || [];

  const unitOptions =
    inventoryUnitData?.data?.map((unit) => ({
      label: unit.unitName,
      value: unit.id,
    })) || [];
  const batchOptions =
    inventoryItemBatchData?.data
      ?.filter((batch) => !selectedItemId || batch.itemId === selectedItemId)
      ?.map((batch) => ({
        label: batch.batchNo,
        value: batch.id,
      })) || [];

  const sectionOptions =
    inventorySectionData?.data?.map((section) => ({
      label: section.sectionName,
      value: section.id,
    })) || [];

  const formFields = getInventoryStockForm(
    isEditMode,
    itemOptions,
    batchOptions,
    unitOptions,
    sectionOptions,
    t
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      itemId: rawValues.itemId,
      batchId: rawValues.batchId,
      unitId: rawValues.unitId,
      sectionId: rawValues.sectionId,
      availableQty: rawValues.availableQty,
      reservedQty: rawValues.reservedQty,
      reorderLevel: rawValues.reorderLevel,
      minStock: rawValues.minStock,
      maxStock: rawValues.maxStock,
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
        ? await updateInventoryStock({ payload })
        : await createInventoryStock({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryStock.messages.updated")
            : t("inventoryStock.messages.created")
        );
        router.push("/dashboard/inventoryStock");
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
            href="/dashboard/inventoryStock"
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
                  ? t("inventoryStock.create.updateTitle")
                  : t("inventoryStock.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryStock.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={formFields}
                onChange={(data) => {
                  if (data.itemId !== selectedItemId) {
                    setSelectedItemId(data.itemId);
                  }
                }}
                initialValues={
                  inventoryStock?.data
                    ? {
                        itemId: inventoryStock.data.itemId,
                        batchId: inventoryStock.data.batchId,
                        unitId: inventoryStock.data.unitId,
                        sectionId: inventoryStock.data.sectionId,
                        availableQty: inventoryStock.data.availableQty,
                        reservedQty: inventoryStock.data.reservedQty,
                        reorderLevel: inventoryStock.data.reorderLevel,
                        minStock: inventoryStock.data.minStock,
                        maxStock: inventoryStock.data.maxStock,
                        isActive:
                          inventoryStock.data.isActive === false ? "0" : "1",
                        isDelete: inventoryStock.data.isDelete ? "1" : "2",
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
                      onClick={() => router.push("/dashboard/inventoryStock")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryStock.create.updateButton")
                        : t("inventoryStock.create.saveButton")}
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

export default InventoryStockCreatePage;
