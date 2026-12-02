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
  useCreateInventoryItemVendorMutation,
  useUpdateInventoryItemVendorMutation,
  useGetInventoryItemVendorByIdQuery,
  useGetAllInventoryVendorMasterQuery,
  useGetAllInventoryItemsQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getItemVendorForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const InventoryItemVendorCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryItemVendorId");

  const [updateInventoryItemVendor] = useUpdateInventoryItemVendorMutation();
  const [createInventoryItemVendor] = useCreateInventoryItemVendorMutation();
  const { data: inventoryVendors } = useGetAllInventoryVendorMasterQuery();

  const { data: inventoryItemVendor, refetch } =
    useGetInventoryItemVendorByIdQuery({ id }, { skip: !id });
  const { data: inventoryItemsData } = useGetAllInventoryItemsQuery();

  const vendorOptions =
    inventoryVendors?.data?.map((v) => ({
      label: v.vendorName,
      value: v.id,
    })) || [];

  const itemOptions =
    inventoryItemsData?.data?.map((item) => ({
      label: `${item.itemName} (${item.itemCode})`,
      value: item.id,
    })) || [];
  const isEditMode = Boolean(id);
  const formFields = getItemVendorForm(
    isEditMode,
    itemOptions,
    vendorOptions,
    t
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      itemId: rawValues.itemId,
      vendorId: rawValues.vendorId,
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
        ? await updateInventoryItemVendor({ payload })
        : await createInventoryItemVendor({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryItemVendor.messages.updated")
            : t("inventoryItemVendor.messages.created")
        );
        router.push("/dashboard/inventoryItemVendor");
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
            href="/dashboard/inventoryItemVendor"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className=" shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryItemVendor.create.updateTitle")
                  : t("inventoryItemVendor.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryItemVendor.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={formFields}
                initialValues={
                  inventoryItemVendor?.data
                    ? {
                        itemId: inventoryItemVendor.data.itemId,
                        vendorId: inventoryItemVendor.data.vendorId,
                        isActive: inventoryItemVendor.data.isActive ? "1" : "0",
                        isDelete: inventoryItemVendor.data.isDelete ? "1" : "0",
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
                        router.push("/dashboard/inventoryItemVendor")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryItemVendor.create.updateButton")
                        : t("inventoryItemVendor.create.saveButton")}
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

export default InventoryItemVendorCreatePage;
