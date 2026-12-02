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
  useCreateInventoryScheduleMutation,
  useUpdateInventoryScheduleMutation,
  useGetInventoryScheduleByIdQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const InventoryScheduleCreatePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryScheduleId");

  const [updateInventorySchedule] = useUpdateInventoryScheduleMutation();
  const [createInventorySchedule] = useCreateInventoryScheduleMutation();
  const { data: inventorySchedule, refetch } = useGetInventoryScheduleByIdQuery(
    { id },
    { skip: !id }
  );

  const isEditMode = Boolean(id);
  const [localUser, setLocalUser] = useState(null);

  useEffect(() => {
    if (!isEditMode) return;
    if (inventorySchedule === undefined) return; // still loading

    if (!inventorySchedule) {
      router.replace("/dashboard/inventorySchedule");
    }
  }, [isEditMode, inventorySchedule, router]);

  const patientForm = [
    {
      name: "scheduleCode",
      label: t("inventorySchedule.form.scheduleCode"),
      type: "text",
      required: true,
      gridCols: 1,
    },

    {
      name: "scheduleName",
      label: t("inventorySchedule.form.scheduleName"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "auditFrequency",
      label: t("inventorySchedule.form.auditFrequency"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "maxIssueDays",
      label: t("inventorySchedule.form.maxIssueDays"),
      type: "number",
      required: true,
      gridCols: 1,
    },
    {
      name: "description",
      label: t("inventorySchedule.form.description"),
      type: "text",
      required: true,
      gridCols: 2,
      minLength: 0,
      maxLength: 500,
      validationMessage: t("inventorySchedule.form.descriptionLength"),
    },
    {
      name: "maxQuantityPerPrescription",
      label: t("inventorySchedule.form.maxQuantityPerPrescription"),
      type: "number",
      required: true,
      gridCols: 1,
    },

    {
      name: "prescriptionRequired",
      label: t("inventorySchedule.form.prescriptionRequired"),
      type: "radio",
      options: [
        { label: t("inventorySchedule.status.allowed"), value: "1" },
        { label: t("inventorySchedule.status.notAllowed"), value: "0" },
      ],
      gridCols: 1,
    },

    {
      name: "isControlledDrug",
      label: t("inventorySchedule.form.isControlledDrug"),
      type: "radio",
      options: [
        { label: t("inventorySchedule.status.allowed"), value: "1" },
        { label: t("inventorySchedule.status.notAllowed"), value: "0" },
      ],
      gridCols: 1,
    },

    {
      name: "isSpecialRegisterRequired",
      label: t("inventorySchedule.form.isSpecialRegisterRequired"),
      type: "radio",
      options: [
        { label: t("inventorySchedule.status.allowed"), value: "1" },
        { label: t("inventorySchedule.status.notAllowed"), value: "0" },
      ],
      gridCols: 1,
    },

    // ✅ Only in EDIT mode
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("inventorySchedule.form.active"),
            type: "radio",
            options: [
              { label: t("inventorySchedule.status.active"), value: "1" },
              { label: t("inventorySchedule.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
          {
            name: "isDelete",
            label: t("inventorySchedule.form.delete"),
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

    const commonPayload = {
      scheduleCode: rawValues.scheduleCode,
      scheduleName: rawValues.scheduleName,
      maxIssueDays: Number(rawValues.maxIssueDays || 0),
      description: rawValues.description,
      auditFrequency: rawValues.auditFrequency,
      maxQuantityPerPrescription: Number(
        rawValues.maxQuantityPerPrescription || 0
      ),
      prescriptionRequired: rawValues.prescriptionRequired === "1",
      isControlledDrug: rawValues.isControlledDrug === "1",
      isSpecialRegisterRequired: rawValues.isSpecialRegisterRequired === "1",
      isActive: isEditMode ? rawValues.isActive === "1" : true,
      isDelete: isEditMode ? rawValues.isDelete === "1" : false,
      tenantId: localUser?.userData?.user?.tenantId,
      entityId: localUser?.userData?.user?.selectedEntityId,
    };

    const payload = {
      ...commonPayload,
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
        await updateInventorySchedule({ payload }).unwrap();
      } else {
        await createInventorySchedule({ payload }).unwrap();
      }

      handleApiSuccess(
        isEditMode
          ? t("inventorySchedule.messages.updated")
          : t("inventorySchedule.messages.created")
      );
      router.push("/dashboard/inventorySchedule");

      if (isEditMode) {
        refetch();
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
            href="/dashboard/inventorySchedule"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventorySchedule.create.updateTitle")
                  : t("inventorySchedule.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventorySchedule.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : "create"}
                ref={form3Ref}
                fields={patientForm}
                initialValues={
                  inventorySchedule?.data
                    ? {
                        scheduleCode: inventorySchedule.data.scheduleCode,
                        scheduleName: inventorySchedule.data.scheduleName,
                        description: inventorySchedule.data.description,
                        auditFrequency: inventorySchedule.data.auditFrequency,
                        maxIssueDays: inventorySchedule.data.maxIssueDays,
                        maxQuantityPerPrescription:
                          inventorySchedule.data.maxQuantityPerPrescription,
                        prescriptionRequired: inventorySchedule.data
                          .prescriptionRequired
                          ? "1"
                          : "0",
                        isControlledDrug: inventorySchedule.data
                          .isControlledDrug
                          ? "1"
                          : "0",
                        isSpecialRegisterRequired: inventorySchedule.data
                          .isSpecialRegisterRequired
                          ? "1"
                          : "0",
                        isActive:
                          inventorySchedule.data.isActive === false ? "0" : "1",
                        isDelete: inventorySchedule.data.isDelete ? "1" : "2",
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
                        router.push("/dashboard/inventorySchedule")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventorySchedule.create.updateButton")
                        : t("inventorySchedule.create.saveButton")}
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

export default InventoryScheduleCreatePage;
