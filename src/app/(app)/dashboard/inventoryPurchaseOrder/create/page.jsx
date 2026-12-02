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
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  useCreatePurchaseOrderMutation,
  useGetPurchaseOrderByIdQuery,
  useUpdatePurchaseOrderMutation,
} from "@/features/api/inventoryTransactionsApi";
import { useT } from "@/lib/i18n/useT";
import { getPurchaseOrderForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const InventoryPurchaseOrderCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryPurchaseOrderId");
  console.log(id, "id");
  const { data: inventoryPurchaseOrder, refetch } =
    useGetPurchaseOrderByIdQuery(id, { skip: !id });
  const [updateInventoryPurchaseOrder] = useUpdatePurchaseOrderMutation();
  const [createInventoryPurchaseOrder] = useCreatePurchaseOrderMutation();
  const isEditMode = Boolean(id);

  const formFields = getPurchaseOrderForm(isEditMode, t);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      poNumber: rawValues.poNumber,
      poDate: rawValues.poDate,
      expectedDate: rawValues.expectedDate,
      status: rawValues.status,
      totalAmount: rawValues.totalAmount,
      discount: rawValues.discount,
      taxAmount: rawValues.taxAmount,
      netAmount: rawValues.netAmount,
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
        });

    try {
      const data = isEditMode
        ? await updateInventoryPurchaseOrder(payload)
        : await createInventoryPurchaseOrder(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryPurchaseOrder.messages.updated")
            : t("inventoryPurchaseOrder.messages.created")
        );
        router.push("/dashboard/inventoryPurchaseOrder");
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
            href="/dashboard/inventoryPurchaseOrder"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryPurchaseOrder.create.updateTitle")
                  : t("inventoryPurchaseOrder.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryPurchaseOrder.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={formFields}
                initialValues={
                  inventoryPurchaseOrder?.data
                    ? {
                        poNumber: inventoryPurchaseOrder.data.poNumber,
                        poDate:
                          inventoryPurchaseOrder.data.poDate?.split("T")[0],
                        expectedDate:
                          inventoryPurchaseOrder.data.expectedDate?.split(
                            "T"
                          )[0],
                        status: inventoryPurchaseOrder.data.status,
                        totalAmount: inventoryPurchaseOrder.data.totalAmount,
                        discount: inventoryPurchaseOrder.data.discount,
                        taxAmount: inventoryPurchaseOrder.data.taxAmount,
                        netAmount: inventoryPurchaseOrder.data.netAmount,
                        isActive: inventoryPurchaseOrder.data.isActive
                          ? "1"
                          : "0",
                        isDelete: inventoryPurchaseOrder.data.isDelete
                          ? "1"
                          : "0",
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
                        router.push("/dashboard/inventoryPurchaseOrder")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryPurchaseOrder.create.updateButton")
                        : t("inventoryPurchaseOrder.create.saveButton")}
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

export default InventoryPurchaseOrderCreatePage;
