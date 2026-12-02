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
  useCreateInventoryReturnTypeMutation,
  useUpdateInventoryReturnTypeMutation,
  useGetAllInventoryPurchaseOrderQuery,
  useGetAllInventoryItemsQuery,
  useGetInventoryReturnTypeByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const InventoryReturnTypeCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryReturnTypeId");

  const [updateInventoryReturnType] = useUpdateInventoryReturnTypeMutation();
  const [createInventoryReturnType] = useCreateInventoryReturnTypeMutation();
  const { data: inventoryReturnType, refetch } =
    useGetInventoryReturnTypeByIdQuery({ id }, { skip: !id });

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
    if (inventoryReturnType === undefined) return; // still loading

    if (!inventoryReturnType) {
      router.replace("/dashboard/inventoryReturnType");
    }
  }, [isEditMode, inventoryReturnType, router]);

  const patientForm = [
    {
      name: "returnTypeCode",
      label: t("inventoryReturnType.form.returnTypeCode"),
      type: "text",
      required: true,
      gridCols: 1,
    },

    {
      name: "returnTypeName",
      label: t("inventoryReturnType.form.returnTypeName"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "maxReturnDays",
      label: t("inventoryReturnType.form.maxReturnDays"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "description",
      label: t("inventoryReturnType.form.description"),
      type: "text",
      required: true,
      gridCols: 2,
      minLength: 0,
      maxLength: 0,
      validationMessage: t("inventoryReturnType.form.descriptionLength"),
    },

    {
      name: "isPatientReturnAllowed",
      label: t("inventoryReturnType.form.patientReturnAllowed"),
      type: "radio",
      options: [
        { label: t("inventoryReturnType.status.allowed"), value: "1" },
        { label: t("inventoryReturnType.status.notAllowed"), value: "0" },
      ],
      gridCols: 1,
    },

    {
      name: "isVendorReturnAllowed",
      label: t("inventoryReturnType.form.vendorReturnAllowed"),
      type: "radio",
      options: [
        { label: t("inventoryReturnType.status.allowed"), value: "1" },
        { label: t("inventoryReturnType.status.notAllowed"), value: "0" },
      ],
      gridCols: 1,
    },

    // ✅ Only in EDIT mode
    ...(isEditMode
      ? [
          {
            name: "isActive",
            type: "radio",
            options: [
              { label: t("inventoryReturnType.status.active"), value: "1" },
              { label: t("inventoryReturnType.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
          {
            name: "isDelete",
            label: t("inventoryReturnType.form.delete"),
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
      returnTypeCode: rawValues.returnTypeCode,
      returnTypeName: rawValues.returnTypeName,
      maxReturnDays: rawValues.maxReturnDays,
      description: rawValues.description,
      isPatientReturnAllowed: rawValues.isPatientReturnAllowed === "1",
      isVendorReturnAllowed: rawValues.isVendorReturnAllowed === "1",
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
      if (isEditMode) {
        await updateInventoryReturnType({ payload }).unwrap();
      } else {
        await createInventoryReturnType({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryReturnType.messages.updated")
          : t("inventoryReturnType.messages.created")
      );
      router.push("/dashboard/inventoryReturnType");
    } catch (error) {
      // Errors are displayed centrally by baseQueryWithReauth.
      console.error("Unable to save inventory section", error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/inventoryReturnType"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Inventory ReturnType Creation
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryReturnType.create.updateTitle")
                  : t("inventoryReturnType.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryReturnType.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  inventoryReturnType?.data
                    ? {
                        returnTypeCode: inventoryReturnType.data.returnTypeCode,
                        returnTypeName: inventoryReturnType.data.returnTypeName,
                        maxReturnDays: inventoryReturnType.data.maxReturnDays,
                        description: inventoryReturnType.data.description,
                        isPatientReturnAllowed: inventoryReturnType.data
                          .isPatientReturnAllowed
                          ? "1"
                          : "0",
                        isVendorReturnAllowed: inventoryReturnType.data
                          .isVendorReturnAllowed
                          ? "1"
                          : "0",
                        isActive:
                          inventoryReturnType.data.isActive === false
                            ? "0"
                            : "1",
                        isDelete: inventoryReturnType.data.isDelete ? "1" : "2",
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
                        router.push("/dashboard/inventoryReturnType")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryReturnType.create.updateButton")
                        : t("inventoryReturnType.create.saveButton")}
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

export default InventoryReturnTypeCreatePage;
