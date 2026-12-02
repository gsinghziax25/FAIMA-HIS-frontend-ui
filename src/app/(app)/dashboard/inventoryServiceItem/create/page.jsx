"use client";

import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import {
  useAddInventoryServiceItemMutation,
  useEditInventoryServiceItemMutation,
  useGetInventoryServiceItemByIdQuery,
  useGetAllInventoryItemsQuery,
} from "@/features/api/inventoryApi";

import { useSubServiceMasterQuery } from "@/features/api/serviceMaster";

import { handleApiError, handleApiSuccess } from "@/utils/alertServices";

import { useRouter, useSearchParams } from "next/navigation";
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useT } from "@/lib/i18n/useT";

const InventoryServiceItemCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const searchParams = useSearchParams();

  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const [localUser, setLocalUser] = useState(null);

  // APIs
  const { data } = useGetInventoryServiceItemByIdQuery(
    { id },
    { skip: !id }
  );

  // Service-item mapping endpoints (api/InventoryServiceItem) — the same rows the
  // procedure master's Kit editor reads and writes.
  const [createInventoryItem] = useAddInventoryServiceItemMutation();
  const [editInventoryItem] = useEditInventoryServiceItemMutation();

  const { data: inventoryItems } = useGetAllInventoryItemsQuery();
  const { data: subServices } = useSubServiceMasterQuery();

  // Dropdown options
  const inventoryOptions =
    inventoryItems?.data?.map((item) => ({
      label: item.itemName,
      value: item.id,
    })) || [];

  const subServiceOptions =
    subServices?.data?.map((item) => ({
      label: item.subServiceName,
      value: item.id,
    })) || [];

  // Load user
  useEffect(() => {
    const raw = localStorage.getItem("hisuser");
    if (raw) {
      setLocalUser(JSON.parse(raw));
    }
  }, []);

  // Form Fields
  const formFields = [
    {
      name: "subServiceId",
      label: t("inventoryServiceItem.form.subService"),
      type: "select",
      options: subServiceOptions,
      required: true,
      gridCols: 1,
    },
    {
      name: "inventoryItemId",
      label: t("inventoryServiceItem.form.inventoryItem"),
      type: "select",
      options: inventoryOptions,
      required: true,
      gridCols: 1,
    },
    {
      name: "quantity",
      label: t("inventoryServiceItem.form.quantity"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "itemRole",
      label: t("inventoryServiceItem.form.role"),
      type: "radio",
      options: [
        { label: t("inventoryServiceItem.role.Default"), value: "Default" },
        { label: t("inventoryServiceItem.role.AddOn"), value: "AddOn" },
      ],
      required: true,
      gridCols: 1,
    },
    {
      name: "isBundled",
      label: t("inventoryServiceItem.form.bundled"),
      type: "radio",
      options: [
        { label: t("inventoryServiceItem.bundled.yes"), value: "1" },
        { label: t("inventoryServiceItem.bundled.no"), value: "0" },
      ],
      required: true,
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            type: "radio",
            options: [
              { label: t("inventoryServiceItem.status.active"), value: "1" },
              { label: t("inventoryServiceItem.status.inactive"), value: "0" },
            ],
          },
        ]
      : []),
  ];

  // Submit Handler
  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const values = formRef.current.getValues();

    const payload = {
      subServiceId: values.subServiceId,
      inventoryItemId: values.inventoryItemId,
      quantity: Number(values.quantity),
      itemRole: values.itemRole === "AddOn" ? "AddOn" : "Default",
      isBundled: values.isBundled === "1",
      // Order is managed from the procedure Kit editor; keep it untouched on edit.
      ...(isEditMode ? { displayOrder: data?.data?.displayOrder ?? null } : {}),

      // New mappings are created active; the status radio only exists in edit mode.
      isActive: isEditMode ? values.isActive === "1" : true,
      isDelete: false,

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
      const res = isEditMode
        ? await editInventoryItem({ payload })
        : await createInventoryItem({ payload });

      if (res?.error) {
        handleApiError(res?.error?.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryServiceItem.messages.updated")
          : t("inventoryServiceItem.messages.created")
      );

      router.push("/dashboard/inventoryServiceItem");
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 mt-18">
      
      {/* Back */}
      <Link
        href="/dashboard/inventoryServiceItem"
        className="flex items-center gap-2 mb-4 hover:text-red-500"
      >
        <GoArrowLeft className="rtl:rotate-180" /> {t("common.back")}
      </Link>

      <Card className="border-2 border-primary shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("inventoryServiceItem.create.updateTitle")
              : t("inventoryServiceItem.create.createTitle")}
          </CardTitle>
          <CardDescription>
            {t("inventoryServiceItem.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FormMaster
            key={isEditMode ? id : formKey}
            ref={formRef}
            fields={formFields}
            initialValues={
              data?.data
                ? {
                    subServiceId: data.data.subServiceId,
                    inventoryItemId: data.data.inventoryItemId,
                    quantity: data.data.quantity,
                    itemRole: data.data.itemRole === "AddOn" ? "AddOn" : "Default",
                    isBundled: data.data.isBundled ? "1" : "0",
                    isActive: data.data.isActive ? "1" : "0",
                  }
                : { itemRole: "Default", isBundled: "0" }
            }
            onSubmit={handleSubmit}
            title=""
            actions={
              <>
                {!isEditMode && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => formRef.current?.reset()}
                  >
                    {t("common.reset")}
                  </Button>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    router.push("/dashboard/inventoryServiceItem")
                  }
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit">
                  {isEditMode
                    ? t("inventoryServiceItem.create.updateButton")
                    : t("inventoryServiceItem.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default InventoryServiceItemCreatePage;