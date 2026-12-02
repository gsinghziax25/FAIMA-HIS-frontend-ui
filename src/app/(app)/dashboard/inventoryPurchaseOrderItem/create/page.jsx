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
import { useGetAllInventoryItemsQuery } from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import {
  useCreatePurchaseOrderItemMutation,
  useGetPurchaseOrderItemByIdQuery,
  useGetPurchaseOrdersQuery,
  useUpdatePurchaseOrderItemMutation,
} from "@/features/api/inventoryTransactionsApi";

const InventoryPurchaseOrderItemCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryPurchaseOrderItemId");

  const [updateInventoryPurchaseOrderItem] =
    useUpdatePurchaseOrderItemMutation();
  const [createInventoryPurchaseOrderItem] =
    useCreatePurchaseOrderItemMutation();
  const { data: inventoryPurchaseOrderItem, refetch } =
    useGetPurchaseOrderItemByIdQuery(id, { skip: !id });

  const { data: purchaseOrders } = useGetPurchaseOrdersQuery();

  const purchaseOrderOptions =
    purchaseOrders?.data?.data?.map((p) => ({
      label: p.poNumber,
      value: p.id,
    })) || [];

  const isEditMode = Boolean(id);
  const [localUser, setLocalUser] = useState(null);

  // Fetch all inventory items for the dropdown
  const { data: inventoryItemsData } = useGetAllInventoryItemsQuery();

  // Build dropdown options from the items list
  const itemOptions =
    inventoryItemsData?.data?.map((item) => ({
      label: `${item.itemName} (${item.itemCode})`,
      value: item.id,
    })) || [];

  useEffect(() => {
    if (!isEditMode) return;
    if (inventoryPurchaseOrderItem === undefined) return; // still loading

    if (!inventoryPurchaseOrderItem) {
      router.replace("/dashboard/inventoryPurchaseOrderItem");
    }
  }, [isEditMode, inventoryPurchaseOrderItem, router]);

  const patientForm = [
    // Item dropdown
    {
      name: "itemId",
      label: t("inventoryPurchaseOrderItem.form.item"),
      type: "select",
      required: true,
      options: itemOptions,
      gridCols: 1,
    },

    {
      name: "purchaseOrderId",
      label: t("inventoryPurchaseOrderItem.form.purchaseOrder"),
      type: "select",
      required: true,
      options: purchaseOrderOptions,
      gridCols: 1,
    },
    // {
    //   name: "itemId",
    //   label: "Inventory Item",
    //   type: "select",
    //   required: true,
    //   options: itemOptions,
    //   gridCols: 1,
    // },

    // MRP
    {
      name: "qty",
      label: t("inventoryPurchaseOrderItem.form.quantity"),
      type: "number",
      required: true,
      gridCols: 1,
    },

    {
      name: "purchaseRate",
      label: t("inventoryPurchaseOrderItem.form.purchaseRate"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "gstPercent",
      label: t("inventoryPurchaseOrderItem.form.gstPercent"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "amount",
      label: t("inventoryPurchaseOrderItem.form.amount"),
      type: "number",
      required: true,
      gridCols: 1,
    },

    // ✅ Only in EDIT mode
    ...(isEditMode
      ? [
          {
            name: "isActive",
            type: "radio",
            options: [
              {
                label: t("inventoryPurchaseOrderItem.status.active"),
                value: "1",
              },
              {
                label: t("inventoryPurchaseOrderItem.status.inactive"),
                value: "0",
              },
            ],
            gridCols: 1,
          },
          {
            name: "isDelete",
            label: t("inventoryPurchaseOrderItem.form.delete"),
            type: "radio",
            options: [
              { label: t("common.yes"), value: "1" },
              { label: t("common.no"), value: "2" },
            ],
            gridCols: 1,
          },
        ]
      : []),
  ];

  useEffect(() => {
    const rawData = localStorage.getItem("hisuser");
    if (rawData) {
      setLocalUser(JSON.parse(rawData));
    }
  }, []);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const payload = {
      itemId: rawValues.itemId,
      purchaseOrderId: rawValues.purchaseOrderId,
      qty: rawValues.qty,
      purchaseRate: rawValues.purchaseRate,
      itemId: rawValues.itemId,
      gstPercent: rawValues.gstPercent,
      amount: rawValues.amount,
      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",
      tenantId: localUser?.userData?.user?.tenantId,
      entityId: localUser?.userData?.user?.selectedEntityId,
      ...(isEditMode
        ? {
            id: id,
            modifyBy: localUser?.userData?.user?.id,
            modifyOn: new Date().toISOString(),
          }
        : {
            createdBy: localUser?.userData?.user?.id,
            createdOn: new Date().toISOString(),
          }),
    };

    try {
      const data = isEditMode
        ? await updateInventoryPurchaseOrderItem(payload)
        : await createInventoryPurchaseOrderItem(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryPurchaseOrderItem.messages.updated")
            : t("inventoryPurchaseOrderItem.messages.created")
        );
        router.push("/dashboard/inventoryPurchaseOrderItem");
      }
    } catch (error) {
      console.log("error", error);
      // handleApiError(error);
    }
    refetch();
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/inventoryPurchaseOrderItem"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Inventory PurchaseOrderItem Creation
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryPurchaseOrderItem.create.updateTitle")
                  : t("inventoryPurchaseOrderItem.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryPurchaseOrderItem.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  inventoryPurchaseOrderItem?.data
                    ? {
                        itemId: inventoryPurchaseOrderItem.data.itemId,
                        purchaseOrderId:
                          inventoryPurchaseOrderItem.data.purchaseOrderId,
                        qty: inventoryPurchaseOrderItem.data.qty,
                        purchaseRate:
                          inventoryPurchaseOrderItem.data.purchaseRate,
                        gstPercent: inventoryPurchaseOrderItem.data.gstPercent,
                        amount: inventoryPurchaseOrderItem.data.amount,
                        isActive:
                          inventoryPurchaseOrderItem.data.isActive === false
                            ? "0"
                            : "1",
                        isDelete: inventoryPurchaseOrderItem.data.isDelete
                          ? "1"
                          : "2",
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
                        router.push("/dashboard/inventoryPurchaseOrderItem")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryPurchaseOrderItem.create.updateButton")
                        : t("inventoryPurchaseOrderItem.create.saveButton")}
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

export default InventoryPurchaseOrderItemCreatePage;
