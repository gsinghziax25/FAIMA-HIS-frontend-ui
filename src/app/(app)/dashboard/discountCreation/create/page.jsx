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
  useDiscountByIdQuery,
  useDiscountPostMutation,
  useDiscountPutMutation,
} from "@/features/api/discountApi";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { useT } from "@/lib/i18n/useT";

const DiscountCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("discountId");

  const { data: discountById } = useDiscountByIdQuery(
    { id },
    { skip: !id } // ← stops refetch after submit
  );

  const [discountPost] = useDiscountPostMutation();
  const [discountPut] = useDiscountPutMutation();

  const isEditMode = Boolean(id);
  const discountByIdData = discountById?.data;

  // Single source of truth for selected discount type
  const [watchedType, setWatchedType] = useState("");

  // Set watchedType when edit data loads
  useEffect(() => {
    if (isEditMode && discountByIdData) {
      const type = discountByIdData.discountType === 0 ? "fixed" : "percentage";
      setWatchedType(type);
    }
  }, [isEditMode, discountByIdData]);

  // Redirect if edit mode but no data
  useEffect(() => {
    if (isEditMode && discountById === undefined) return;
    if (isEditMode && !discountByIdData) {
      router.push("/dashboard/discountCreation");
    }
  }, [isEditMode, discountByIdData, discountById, router]);

  const getDiscountForm = (currentType) => {
    const baseFields = [
      {
        name: "discountType",
        label: t("discountCreation.form.type"),
        type: "select",
        required: true,
        gridCols: 1,
        options: [
          {
            label: t("discountCreation.form.typePercentage"),
            value: "percentage",
          },
          { label: t("discountCreation.form.typeFixed"), value: "fixed" },
        ],
        onChange: (value) => {
          setWatchedType(value);
        },
      },
      {
        name: "discountName",
        label: t("discountCreation.form.name"),
        type: "text",
        required: true,
        gridCols: 1,
      },
    ];

    if (currentType === "percentage") {
      baseFields.push({
        name: "discountRate",
        label: t("discountCreation.form.rate"),
        type: "number",
        required: true,
        gridCols: 1,
      });
    }

    baseFields.push(
      {
        name: "maxDiscountAmount",
        label: t("discountCreation.form.maxAmount"),
        type: "number",
        required: false,
        gridCols: 1,
      },
      ...(isEditMode
        ? [
            {
              name: "isActive",
              label: t("discountCreation.form.isActive"),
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
        : [])
    );

    return baseFields;
  };

  const getInitialValues = () => {
    if (isEditMode && discountByIdData) {
      return {
        discountName: discountByIdData.discountName,
        discountType: watchedType, // ← always in sync with watchedType
        discountRate: discountByIdData.discountRate,
        maxDiscountAmount: discountByIdData.maxDiscountAmount,
        isActive: discountByIdData.isActive ? "yes" : "no",
        isDelete: discountByIdData.isDelete ? "yes" : "no",
      };
    }
    return {
      discountType: watchedType, // ← preserve on remount after type selection
      isActive: "yes",
      isDelete: "no",
    };
  };

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const formValues = form3Ref.current.getValues();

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
        id: discountByIdData.id,
        discountName: formValues.discountName,
        discountDisplayName: formValues.discountName,
        discountType: formValues.discountType === "fixed" ? 0 : 1,
        discountRate:
          formValues.discountType === "percentage"
            ? parseFloat(formValues.discountRate)
            : 0,
        maxDiscountAmount: formValues.maxDiscountAmount
          ? parseFloat(formValues.maxDiscountAmount)
          : 0,
        versionNumber: discountByIdData.versionNumber || 0,
        externalCode: discountByIdData.externalCode || 0,
        hisNumber: discountByIdData.hisNumber || "",
        underUserApporval: discountByIdData.underUserApporval || "",
        isLocked: discountByIdData.isLocked || false,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: discountByIdData.createdBy,
        createdOn: discountByIdData.createdOn,
        modifyBy: currentUserId,
        modifyOn: currentDateTime,
      };
      console.log("PUT Payload:", JSON.stringify(payload, null, 2));
      await discountPut({ payload });
    } else {
      const payload = {
        discountName: formValues.discountName,
        discountDisplayName: formValues.discountName,
        discountType: formValues.discountType === "fixed" ? 0 : 1,
        discountRate:
          formValues.discountType === "percentage"
            ? parseFloat(formValues.discountRate)
            : 0,
        maxDiscountAmount: formValues.maxDiscountAmount
          ? parseFloat(formValues.maxDiscountAmount)
          : 0,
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
      await discountPost({ payload });
    }

    router.push("/dashboard/discountCreation");
  };

  if (isEditMode && !discountByIdData) {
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
            href="/dashboard/discountCreation"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5 rtl:rotate-180 rtl:group-hover:translate-x-1" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6 text-primary">
          {t("discountCreation.create.formHeading")}
        </h1> */}

        <div className="border-0 shadow-lg pt-0">
          <Card className="shadow-lg pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("discountCreation.create.updateTitle")
                  : t("discountCreation.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("discountCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={`${id ?? "create"}-${watchedType}`}
                ref={form3Ref}
                fields={getDiscountForm(watchedType)}
                initialValues={getInitialValues()}
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => {
                          setWatchedType("");
                        }}
                      >
                        {t("common.reset")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/discountCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("discountCreation.create.updateButton")
                        : t("discountCreation.create.saveButton")}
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

export default DiscountCreatePage;
