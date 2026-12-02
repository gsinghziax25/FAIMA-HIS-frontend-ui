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
  useCreateInventoryTypeMutation,
  useUpdateInventoryTypeMutation,
  useGetInventoryTypeByIdQuery,
  useGetAllInventoryGroupQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const InventoryTypeCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryTypeId");
  const isEditMode = Boolean(id);
  const [localUser, setLocalUser] = useState(null);

  const [updateInventoryType] = useUpdateInventoryTypeMutation();
  const [createInventoryType] = useCreateInventoryTypeMutation();
  const { data: inventoryType, refetch } = useGetInventoryTypeByIdQuery(
    { id },
    { skip: !id }
  );
  const { data } = useGetAllInventoryGroupQuery();
  const savedGroupId = inventoryType?.data?.groupId;
  const savedGroup = data?.data?.find(
    (group) => String(group.id) === String(savedGroupId)
  );
  const savedGroupName =
    savedGroup?.groupName || inventoryType?.data?.groupName;
  const inventoryGroupOptions =
    data?.data
      ?.filter((group) => group.isActive !== false)
      .map((group) => ({
        label: group.groupName,
        value: group.id,
      })) || [];

  useEffect(() => {
    if (id) {
      refetch();
    }
  }, [id]);

  useEffect(() => {
    if (!isEditMode) return;
    if (inventoryType === undefined) return;

    if (!inventoryType) {
      router.replace("/dashboard/inventoryType");
    }
  }, [isEditMode, inventoryType, router]);

  const patientForm = [
    {
      name: "TypeCode",
      label: t("inventoryType.form.typeCode"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "TypeName",
      label: t("inventoryType.form.typeName"),
      type: "text",
      gridCols: 1,
    },
    {
      name: "groupId",
      label: t("inventoryType.form.groupId"),
      type: "select",
      options: inventoryGroupOptions,
      selectedOption:
        savedGroupId && savedGroupName
          ? { value: savedGroupId, label: savedGroupName }
          : undefined,
      gridCols: 1,
    },

    ...(isEditMode
      ? [
          {
            name: "isActive",
            type: "radio",
            label: t("inventoryType.form.active"),
            options: [
              { label: t("inventoryType.status.active"), value: "1" },
              { label: t("inventoryType.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
        ]
      : []),

    {
      name: "description",
      label: t("inventoryType.form.description"),
      type: "textarea",
      gridCols: 2,
      minLength: 0,
      maxLength: 0,
      validationMessage: t("inventoryType.form.descriptionLength"),
    },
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
      TypeCode: rawValues.TypeCode,
      TypeName: rawValues.TypeName,
      description: rawValues.description,
      groupId: rawValues.groupId,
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
        ? await updateInventoryType({ payload })
        : await createInventoryType({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }
      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("inventoryType.messages.updated")
            : t("inventoryType.messages.created")
        );
        router.push("/dashboard/inventoryType");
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
            href="/dashboard/inventoryType"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
                    Inventory Type Creation
                </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryType.create.updateTitle")
                  : t("inventoryType.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryType.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  inventoryType?.data
                    ? {
                        TypeCode: inventoryType.data.typeCode,
                        TypeName: inventoryType.data.typeName,
                        groupId: inventoryType.data.groupId ?? "",
                        description: inventoryType.data.description,
                        isActive:
                          inventoryType.data.isActive === false ? "0" : "1",
                        isDelete: inventoryType.data.isDelete ? "1" : "2",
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
                      onClick={() => router.push("/dashboard/inventoryType")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryType.create.updateButton")
                        : t("inventoryType.create.saveButton")}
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

export default InventoryTypeCreatePage;
