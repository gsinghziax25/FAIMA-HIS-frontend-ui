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
  useCreateInventoryItemBatchMutation,
  useUpdateInventoryItemBatchMutation,
  useGetInventoryItemBatchByIdQuery,
  useGetAllInventoryItemsQuery,
} from "@/features/api/inventoryApi";
import { handleApiSuccess } from "@/utils/alertServices";
import { getInventoryBatchForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

const offsetDate = (value, days) => {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return undefined;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const InventoryItemBatchCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryItemBatchId");
  const { data: inventoryItemBatch } = useGetInventoryItemBatchByIdQuery(
    { id },
    { skip: !id }
  );
  const [updateInventoryItemBatch] = useUpdateInventoryItemBatchMutation();
  const [createInventoryItemBatch] = useCreateInventoryItemBatchMutation();
  const isEditMode = Boolean(id);

  const { data: inventoryItemsData } = useGetAllInventoryItemsQuery();

  const itemOptions =
    inventoryItemsData?.data?.map((item) => ({
      label: `${item.itemName} (${item.itemCode})`,
      value: item.id,
    })) || [];

  const formFields = getInventoryBatchForm(isEditMode, itemOptions, t).map(
    (field) => {
      if (field.name === "purchaseRate") {
        return { ...field, deps: ["mrp"] };
      }
      if (field.name === "mrp") {
        return {
          ...field,
          validate: (value, values) =>
            !Number.isFinite(Number(values.purchaseRate)) ||
            value >= Number(values.purchaseRate) ||
            t("inventoryItemBatch.messages.mrpBelowPurchaseRate"),
        };
      }
      if (field.name === "manufactureDate") {
        return {
          ...field,
          deps: ["expiryDate"],
          max: () => offsetDate(form3Ref.current?.getValues()?.expiryDate, -1),
        };
      }
      if (field.name === "expiryDate") {
        return {
          ...field,
          deps: ["manufactureDate"],
          min: () =>
            offsetDate(form3Ref.current?.getValues()?.manufactureDate, 1),
        };
      }
      return field;
    }
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      itemId: rawValues.itemId,
      batchNo: rawValues.batchNo,
      manufactureDate: rawValues.manufactureDate,
      expiryDate: rawValues.expiryDate,
      purchaseRate: parseFloat(rawValues.purchaseRate) || 0,
      mrp: parseFloat(rawValues.mrp) || 0,
      gstPercent: parseFloat(rawValues.gstPercent) || 0,
      availableQty: parseFloat(rawValues.availableQty) || 0,
      isExpired: rawValues.isExpired === "1",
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
        await updateInventoryItemBatch({ payload }).unwrap();
      } else {
        await createInventoryItemBatch({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryItemBatch.messages.updated")
          : t("inventoryItemBatch.messages.created")
      );
      router.push("/dashboard/inventoryItemBatch");
    } catch (error) {
      console.error("Unable to save inventory section", error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/inventoryItemBatch"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Inventory ItemBatch Creation
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryItemBatch.create.updateTitle")
                  : t("inventoryItemBatch.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryItemBatch.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={formFields}
                initialValues={
                  inventoryItemBatch?.data
                    ? {
                        itemId: inventoryItemBatch.data.itemId,
                        batchNo: inventoryItemBatch.data.batchNo,
                        manufactureDate: inventoryItemBatch.data.manufactureDate
                          ? inventoryItemBatch.data.manufactureDate.split(
                              "T"
                            )[0]
                          : "",
                        expiryDate: inventoryItemBatch.data.expiryDate
                          ? inventoryItemBatch.data.expiryDate.split("T")[0]
                          : "",
                        purchaseRate: inventoryItemBatch.data.purchaseRate,
                        mrp: inventoryItemBatch.data.mrp,
                        gstPercent: inventoryItemBatch.data.gstPercent,
                        availableQty: inventoryItemBatch.data.availableQty,
                        isExpired: inventoryItemBatch.data.isExpired
                          ? "1"
                          : "0",
                        description: inventoryItemBatch.data.description,
                        isActive: inventoryItemBatch.data.isActive ? "1" : "0",
                        isDelete: inventoryItemBatch.data.isDelete ? "1" : "0",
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
                        router.push("/dashboard/inventoryItemBatch")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryItemBatch.create.updateButton")
                        : t("inventoryItemBatch.create.saveButton")}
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

export default InventoryItemBatchCreatePage;
