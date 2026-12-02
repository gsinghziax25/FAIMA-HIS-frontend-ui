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
  useCreateInventorySectionMutation,
  useUpdateInventorySectionMutation,
  useGetInventorySectionByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const InventorySectionCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventorySectionId");

  const [updateInventorySection] = useUpdateInventorySectionMutation();
  const [createInventorySection] = useCreateInventorySectionMutation();
  const { data: inventorySection } = useGetInventorySectionByIdQuery(
    { id },
    { skip: !id }
  );

  const isEditMode = Boolean(id);
  const [localUser, setLocalUser] = useState(null);

  useEffect(() => {
    if (!isEditMode) return;
    if (inventorySection === undefined) return; // still loading

    if (!inventorySection) {
      router.replace("/dashboard/inventorySection");
    }
  }, [isEditMode, inventorySection, router]);

  const patientForm = [
    {
      name: "sectionCode",
      label: t("inventorySection.form.sectionCode"),
      type: "text",
      required: true,
      gridCols: 1,
    },

    {
      name: "sectionName",
      label: t("inventorySection.form.sectionName"),
      type: "text",
      required: true,
      gridCols: 1,
    },

    {
      name: "description",
      label: t("inventorySection.form.description"),
      type: "text",
      required: true,
      gridCols: 2,
      minLength: 0,
      maxLength: 0,
      validationMessage: t("inventorySection.form.descriptionValidation"),
    },

    // ✅ Only in EDIT mode
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("inventorySection.form.active"),
            type: "radio",
            options: [
              { label: t("inventorySection.status.active"), value: "1" },
              { label: t("inventorySection.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
          {
            name: "isDelete",
            label: t("inventorySection.form.delete"),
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
      sectionCode: rawValues.sectionCode,
      sectionName: rawValues.sectionName,
      description: rawValues.description,
      isActive: isEditMode ? rawValues.isActive === "1" : true,
      isDelete: isEditMode ? rawValues.isDelete === "1" : false,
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
        await updateInventorySection({ payload }).unwrap();
      } else {
        await createInventorySection({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventorySection.messages.updated")
          : t("inventorySection.messages.created")
      );
      router.push("/dashboard/inventorySection");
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
            href="/dashboard/inventorySection"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          Inventory Section Creation
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventorySection.create.updateTitle")
                  : t("inventorySection.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("inventorySection.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  inventorySection?.data
                    ? {
                        sectionCode: inventorySection.data.sectionCode,
                        sectionName: inventorySection.data.sectionName,
                        description: inventorySection.data.description,
                        isActive:
                          inventorySection.data.isActive === false ? "0" : "1",
                        isDelete: inventorySection.data.isDelete ? "1" : "2",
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
                      onClick={() => router.push("/dashboard/inventorySection")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventorySection.create.updateButton")
                        : t("inventorySection.create.saveButton")}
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

export default InventorySectionCreatePage;
