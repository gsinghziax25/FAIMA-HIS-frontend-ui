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
import {
  useCreateInventoryUnitMutation,
  useUpdateInventoryUnitMutation,
  useGetAllInventoryItemsQuery,
  useGetAllInventoryUnitQuery,
  useGetAllInventoryItemBatchQuery,
  useGetInventoryUnitByIdQuery,
  useGetAllInventorySectionQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const InventoryUnitCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryUnitId");

  const [updateInventoryUnit] = useUpdateInventoryUnitMutation();
  const [createInventoryUnit] = useCreateInventoryUnitMutation();
  const { data: inventoryUnit, refetch } = useGetInventoryUnitByIdQuery(
    { id },
    { skip: !id }
  );

  const { data: inventoryItemsData } = useGetAllInventoryItemsQuery();
  const { data: inventoryUnitData } = useGetAllInventoryUnitQuery();
  const { data: inventoryItemBatchData } = useGetAllInventoryItemBatchQuery();
  const { data: inventorySectionData } = useGetAllInventorySectionQuery();

  useEffect(() => {
    if (id) {
      refetch();
    }
  }, [id]);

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
    inventoryItemBatchData?.data?.map((batch) => ({
      label: batch.batchNo,
      value: batch.id,
    })) || [];

  const sectionOptions =
    inventorySectionData?.data?.map((section) => ({
      label: section.sectionName,
      value: section.id,
    })) || [];

  const isEditMode = Boolean(id);
  const [localUser, setLocalUser] = useState(null);

  // Fetch all inventory items for the dropdown

  useEffect(() => {
    if (!isEditMode) return;
    if (inventoryUnit === undefined) return; // still loading

    if (!inventoryUnit) {
      router.replace("/dashboard/inventoryUnit");
    }
  }, [isEditMode, inventoryUnit, router]);

  const patientForm = [
    {
      name: "UnitCode",
      label: t("inventoryUnit.form.unitCode"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "UnitName",
      label: t("inventoryUnit.form.unitName"),
      type: "text",
      gridCols: 1,
    },

    {
      name: "description",
      label: t("inventoryUnit.form.description"),
      type: "text",
      gridCols: 2,
      minLength: 0,
      maxLength: 0,
      validationMessage: t("inventoryUnit.form.descriptionValidation"),
    },

    ...(isEditMode
      ? [
          {
            name: "isActive",
            type: "radio",
            options: [
              { label: t("inventoryUnit.status.active"), value: "1" },
              { label: t("inventoryUnit.status.inactive"), value: "0" },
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
      unitCode: rawValues.UnitCode,
      unitName: rawValues.UnitName,
      description: rawValues.description,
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
        ? await updateInventoryUnit({ payload })
        : await createInventoryUnit({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryUnit.messages.updated")
            : t("inventoryUnit.messages.created")
        );
        router.push("/dashboard/inventoryUnit");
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
            href="/dashboard/inventoryUnit"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
                    Inventory Unit Creation
                </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryUnit.create.updateTitle")
                  : t("inventoryUnit.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("inventoryUnit.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  inventoryUnit?.data
                    ? {
                        UnitCode: inventoryUnit.data.unitCode,
                        UnitName: inventoryUnit.data.unitName,
                        description: inventoryUnit.data.description,
                        isActive:
                          inventoryUnit.data.isActive === false ? "0" : "1",
                        isDelete: inventoryUnit.data.isDelete ? "1" : "2",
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
                      onClick={() => router.push("/dashboard/inventoryUnit")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryUnit.create.updateButton")
                        : t("inventoryUnit.create.saveButton")}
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

export default InventoryUnitCreatePage;
