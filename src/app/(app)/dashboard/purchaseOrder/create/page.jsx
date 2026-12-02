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
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateInventoryPurchaseOrderMutation,
  useGetInventoryPurchaseOrderByIdQuery,
  useUpdateInventoryPurchaseOrderMutation,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const PurchaseOrderCreatePage = () => {
  const t = useT("stock");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("purchaseOrderId");

  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const isEditMode = Boolean(id);

  const { data } = useGetInventoryPurchaseOrderByIdQuery({ id }, { skip: !id });

  const purchaseData = data?.data;

  const [createPO] = useCreateInventoryPurchaseOrderMutation();
  const [updatePO] = useUpdateInventoryPurchaseOrderMutation();

  const PurchaseOrderForm = [
    {
      name: "poNumber",
      label: t("purchaseOrder.create.form.poNumber"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "poDate",
      label: t("purchaseOrder.create.form.poDate"),
      type: "date",
      required: true,
      gridCols: 1,
    },
    {
      name: "expectedDate",
      label: t("purchaseOrder.create.form.expectedDate"),
      type: "date",
      required: false,
      gridCols: 1,
    },
    {
      name: "status",
      label: t("purchaseOrder.create.form.status"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "totalAmount",
      label: t("purchaseOrder.create.form.totalAmount"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "discount",
      label: t("purchaseOrder.create.form.discount"),
      type: "number",
      gridCols: 1,
    },
    {
      name: "taxAmount",
      label: t("purchaseOrder.create.form.taxAmount"),
      type: "number",
      gridCols: 1,
    },
    {
      name: "netAmount",
      label: t("purchaseOrder.create.form.netAmount"),
      type: "number",
      required: true,
      gridCols: 1,
    },

    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("purchaseOrder.create.form.active"),
            type: "radio",
            options: [
              { label: t("purchaseOrder.create.form.active"), value: "1" },
              { label: t("purchaseOrder.create.form.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
          {
            name: "isDelete",
            label: t("purchaseOrder.create.form.delete"),
            type: "radio",
            options: [
              { label: t("common.yes"), value: "1" },
              { label: t("common.no"), value: "0" },
            ],
            gridCols: 1,
          },
        ]
      : []),
  ];

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const values = formRef.current.getValues();

    const rawUser = localStorage.getItem("hisuser");
    const user = rawUser ? JSON.parse(rawUser) : null;

    const payload = {
      id: isEditMode ? id : crypto.randomUUID(),

      poNumber: values.poNumber,
      poDate: values.poDate,
      expectedDate: values.expectedDate || null,
      status: values.status,

      totalAmount: Number(values.totalAmount),
      discount: Number(values.discount || 0),
      taxAmount: Number(values.taxAmount || 0),
      netAmount: Number(values.netAmount),

      tenantId: user?.userData?.user?.tenantId,
      entityId: user?.userData?.user?.selectedEntityId,

      ...(isEditMode
        ? {
            modifyBy: user?.userData?.user?.id,
            modifyOn: new Date().toISOString(),
            isActive: values.isActive === "1",
            isDelete: values.isDelete === "1",
          }
        : {
            createdBy: user?.userData?.user?.id,
            createdOn: new Date().toISOString(),
            isActive: true,
            isDelete: false,
          }),
    };

    try {
      const res = isEditMode
        ? await updatePO({ payload })
        : await createPO({ payload });

      if (res?.error) {
        handleApiError(res.error.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("purchaseOrder.create.messages.updated")
          : t("purchaseOrder.create.messages.created")
      );

      router.push("/dashboard/purchaseOrder");
    } catch (err) {
      handleApiError(err.message);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      {/* Back */}
      <Link
        href="/dashboard/purchaseOrder"
        className="flex items-center gap-2 mb-4"
      >
        <GoArrowLeft className="rtl:rotate-180" /> {t("common.back")}
      </Link>

      <h1 className="text-2xl font-bold mb-6">
        {isEditMode
          ? t("purchaseOrder.create.titleUpdate")
          : t("purchaseOrder.create.titleCreate")}
      </h1>

      <Card className="border-2  shadow-lg">
        <CardHeader>
          <CardTitle>
            {isEditMode
              ? t("purchaseOrder.create.titleUpdate")
              : t("purchaseOrder.create.cardAdd")}
          </CardTitle>
          <CardDescription>
            {t("purchaseOrder.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={isEditMode ? id : formKey}
            ref={formRef}
            fields={PurchaseOrderForm}
            initialValues={
              purchaseData
                ? {
                    poNumber: purchaseData.poNumber,
                    poDate: purchaseData.poDate,
                    expectedDate: purchaseData.expectedDate,
                    status: purchaseData.status,
                    totalAmount: purchaseData.totalAmount,
                    discount: purchaseData.discount,
                    taxAmount: purchaseData.taxAmount,
                    netAmount: purchaseData.netAmount,
                    isActive: purchaseData.isActive ? "1" : "0",
                    isDelete: purchaseData.isDelete ? "1" : "0",
                  }
                : {}
            }
            title=""
            onSubmit={handleSubmit}
            actions={
              <>
                <Button
                  type="button"
                  variant="dangerOutline"
                  onClick={() => formRef.current?.reset()}
                >
                  {t("common.reset")}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/purchaseOrder")}
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit" variant="danger">
                  {isEditMode
                    ? t("purchaseOrder.create.update")
                    : t("common.save")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchaseOrderCreatePage;
