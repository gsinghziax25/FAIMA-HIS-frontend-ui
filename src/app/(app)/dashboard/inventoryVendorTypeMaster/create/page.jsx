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
import { useRouter, useSearchParams } from "next/navigation";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  useCreateInventoryVendorTypeMasterMutation,
  useGetInventoryVendorTypeMasterByIdQuery,
  useUpdateInventoryVendorTypeMasterMutation,
} from "@/features/api/inventoryApi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useT } from "@/lib/i18n/useT";
import { getFormFields } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const VendorTypeCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryVendorTypeMasterId");
  const isEditMode = Boolean(id);
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const formFields = getFormFields(isEditMode, t);

  const { data: vendorTypeById } = useGetInventoryVendorTypeMasterByIdQuery(
    { id },
    { skip: !id }
  );

  const [addVendorType, { isLoading: isCreating }] =
    useCreateInventoryVendorTypeMasterMutation();
  const [editVendorType, { isLoading: isUpdate }] =
    useUpdateInventoryVendorTypeMasterMutation();

  useEffect(() => {
    if (vendorTypeById?.data) {
      setFormKey((prev) => prev + 1);
    }
  }, [vendorTypeById]);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const raw = formRef.current.getValues();

    const commonPayload = {
      vendorTypeName: raw.vendorTypeName,
      vendorTypeCode: raw.vendorTypeCode,
      description: raw.description,
      isActive: raw.isActive === "1",
      isDelete: raw.isDelete === "1",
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
      const res = isEditMode
        ? await editVendorType({ payload })
        : await addVendorType({ payload });

      if (res?.error) {
        handleApiError(res?.error?.data?.message);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryVendorTypeMaster.messages.updated")
          : t("inventoryVendorTypeMaster.messages.created")
      );

      router.push("/dashboard/inventoryVendorTypeMaster");
    } catch (err) {
      console.error(err);
      handleApiError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      {/* BACK */}
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard/inventoryVendorTypeMaster"
          className="my-5 flex items-center gap-2"
        >
          <GoArrowLeft className="w-5 h-5 rtl:rotate-180" /> {t("common.back")}
        </Link>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("inventoryVendorTypeMaster.create.updateTitle")
              : t("inventoryVendorTypeMaster.create.createTitle")}
          </CardTitle>
          <CardDescription>
            {t("inventoryVendorTypeMaster.create.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            key={formKey}
            ref={formRef}
            fields={formFields}
            initialValues={
              vendorTypeById?.data
                ? {
                    vendorTypeName: vendorTypeById.data.vendorTypeName,
                    vendorTypeCode: vendorTypeById.data.vendorTypeCode,
                    description: vendorTypeById.data.description || "",

                    isActive: vendorTypeById.data.isActive ? "1" : "0",
                    isDelete: vendorTypeById.data.isDelete ? "1" : "0",
                  }
                : {}
            }
            onSubmit={handleSubmit}
            title=""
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
                  onClick={() =>
                    router.push("/dashboard/inventoryVendorTypeMaster")
                  }
                >
                  {t("common.cancel")}
                </Button>

                <Button
                  type="submit"
                  variant="danger"
                  disabled={isCreating || isUpdate}
                >
                  {isCreating ||
                    (isUpdate && (
                      <AiOutlineLoading3Quarters className="animate-spin w-5 h-5" />
                    ))}
                  {isEditMode
                    ? t("inventoryVendorTypeMaster.create.updateButton")
                    : t("inventoryVendorTypeMaster.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorTypeCreatePage;
