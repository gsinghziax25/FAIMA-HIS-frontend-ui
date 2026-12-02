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
  useDoctorTypeByIdQuery,
  useDoctorTypePostMutation,
  useDoctorTypePutMutation,
} from "@/features/api/doctorApi";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { useT } from "@/lib/i18n/useT";

const DoctorTypeCreatePage = () => {
  const t = useT("provider");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data: doctorTypeById } = useDoctorTypeByIdQuery(
    { id },
    { skip: !id }
  );
  const [doctorTypePost] = useDoctorTypePostMutation();
  const [doctorTypePut] = useDoctorTypePutMutation();

  const isEditMode = Boolean(id);
  const doctorTypeData = doctorTypeById?.data;

  useEffect(() => {
    if (isEditMode && doctorTypeData === undefined) return;

    if (isEditMode && !doctorTypeData) {
      router.push("/dashboard/doctorTypeCreation");
    }
  }, [isEditMode, doctorTypeData, router]);

  // Force re-render when data is loaded in edit mode
  useEffect(() => {
    if (isEditMode && doctorTypeData) {
      setFormKey((prev) => prev + 1);
    }
  }, [isEditMode, doctorTypeData]);

  const doctorTypeForm = [
    {
      name: "providerTypeCode",
      label: t("doctorTypeCreation.form.code"),
      type: "text",
      required: true,
      gridCols: 1,
      placeholder: t("doctorTypeCreation.form.codePlaceholder"),
    },
    {
      name: "providerTypeName",
      label: t("doctorTypeCreation.form.name"),
      type: "text",
      required: true,
      gridCols: 1,
      placeholder: t("doctorTypeCreation.form.namePlaceholder"),
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("doctorTypeCreation.form.isActive"),
            type: "radio",
            required: true,
            gridCols: 1,
            options: [
              { label: t("common.yes"), value: "yes" },
              { label: t("common.no"), value: "no" },
            ],
          },
          // {
          //   name: "isDelete",
          //   label: "Is Delete",
          //   type: "radio",
          //   required: true,
          //   gridCols: 1,
          //   options: [
          //     { label: "Yes", value: "yes" },
          //     { label: "No", value: "no" },
          //   ],
          // },
        ]
      : []),
    {
      name: "description",
      label: t("doctorTypeCreation.form.description"),
      type: "textarea",
      required: false,
      gridCols: 3,
      minLength: 0,
      maxLength: 250,
      validationMessage: t("doctorTypeCreation.form.descriptionValidation"),
      placeholder: t("doctorTypeCreation.form.descriptionPlaceholder"),
    },
  ];

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const formValues = formRef.current.getValues();

    const storedUser = getStoredUser();
    let decodedToken = null;
    if (storedUser?.userData?.access) {
      try {
        decodedToken = jwtDecode(storedUser.userData.access);
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }

    const userObj = storedUser?.userData?.user || decodedToken;
    const currentUserId =
      userObj?.id || userObj?.nameid || userObj?.sub || null;
    const entityId =
      userObj?.selectedEntityId || userObj?.SelectedEntityId || null;
    const tenantId = userObj?.tenantId || userObj?.TenantId || null;
    const currentDateTime = new Date().toISOString();

    if (isEditMode) {
      const payload = {
        id: doctorTypeData.id,
        providerTypeCode: formValues.providerTypeCode,
        providerTypeName: formValues.providerTypeName,
        description: formValues.description || "",
        versionNumber: doctorTypeData.versionNumber || 0,
        externalCode: doctorTypeData.externalCode || 0,
        hisNumber: doctorTypeData.hisNumber || "",
        underUserApporval: doctorTypeData.underUserApporval || "",
        isLocked: doctorTypeData.isLocked || false,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: doctorTypeData.createdBy,
        createdOn: doctorTypeData.createdOn,
        modifyBy: currentUserId,
        modifyOn: currentDateTime,
      };
      console.log("PUT Payload:", JSON.stringify(payload, null, 2));
      await doctorTypePut({ payload });
    } else {
      const payload = {
        providerTypeCode: formValues.providerTypeCode,
        providerTypeName: formValues.providerTypeName,
        description: formValues.description || "",
        versionNumber: 0,
        externalCode: 0,
        hisNumber: "",
        underUserApporval: "",
        isLocked: false,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: currentUserId,
        createdOn: currentDateTime,
      };
      console.log("POST Payload:", JSON.stringify(payload, null, 2));
      await doctorTypePost({ payload });
    }

    router.push("/dashboard/doctorTypeCreation");
  };

  // Don't render form until we have data in edit mode
  if (isEditMode && !doctorTypeData) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/doctorTypeCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          {t("doctorTypeCreation.create.formTitle")}
        </h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("doctorTypeCreation.create.updateTitle")
                  : t("doctorTypeCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("doctorTypeCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={formKey}
                ref={formRef}
                fields={doctorTypeForm}
                initialValues={
                  isEditMode && doctorTypeData
                    ? {
                        providerTypeCode: doctorTypeData.providerTypeCode,
                        providerTypeName: doctorTypeData.providerTypeName,
                        description: doctorTypeData.description || "",
                        isActive: doctorTypeData.isActive ? "yes" : "no",
                        isDelete: doctorTypeData.isDelete ? "yes" : "no",
                      }
                    : {
                        isActive: "yes",
                        isDelete: "no",
                      }
                }
                onSubmit={handleSubmit}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => {
                          formRef.current?.reset();
                          setFormKey((prev) => prev + 1);
                        }}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/doctorTypeCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("doctorTypeCreation.create.updateButton")
                        : t("doctorTypeCreation.create.saveButton")}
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

export default DoctorTypeCreatePage;
