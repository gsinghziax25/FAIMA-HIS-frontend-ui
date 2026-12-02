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
  useCommissionMasterByIdQuery,
  useCommissionMasterPostMutation,
  useCommissionMasterPutMutation,
} from "@/features/api/serviceCreationApi";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { useT } from "@/lib/i18n/useT";

const CommissionCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("commissionId");

  const { data: commissionById } = useCommissionMasterByIdQuery(
    { id },
    { skip: !id }
  );

  const [commissionMasterPost, { isLoading: isPosting }] =
    useCommissionMasterPostMutation();
  const [commissionMasterPut, { isLoading: isPutting }] =
    useCommissionMasterPutMutation();

  const isEditMode = Boolean(id);
  const commissionByIdData = commissionById?.data;

  // Single source of truth for the selected commission type
  const [watchedType, setWatchedType] = useState("");

  // Set watchedType when edit data loads
  useEffect(() => {
    if (isEditMode && commissionByIdData) {
      const type =
        commissionByIdData.commissionType === 0 ? "fixed" : "percentage";
      setWatchedType(type);
    }
  }, [isEditMode, commissionByIdData]);

  // Redirect if edit mode but no data
  useEffect(() => {
    if (isEditMode && commissionById === undefined) return;
    if (isEditMode && !commissionByIdData) {
      router.push("/dashboard/commissionCreation");
    }
  }, [isEditMode, commissionByIdData, commissionById, router]);

  const getCommissionForm = (currentType) => {
    const baseFields = [
      {
        name: "commissionType",
        label: t("commissionCreation.form.type"),
        type: "select",
        required: true,
        gridCols: 1,
        options: [
          {
            label: t("commissionCreation.form.typePercentage"),
            value: "percentage",
          },
          { label: t("commissionCreation.form.typeFixed"), value: "fixed" },
        ],
        onChange: (value) => {
          setWatchedType(value);
        },
      },
      {
        name: "commissionName",
        label: t("commissionCreation.form.name"),
        type: "text",
        required: true,
        gridCols: 1,
      },
    ];

    if (currentType === "percentage") {
      baseFields.push({
        name: "commissionRate",
        label: t("commissionCreation.form.rate"),
        type: "number",
        required: true,
        gridCols: 1,
      });
    } else if (currentType === "fixed") {
      baseFields.push({
        name: "commissionValue",
        label: t("commissionCreation.form.value"),
        type: "number",
        required: true,
        gridCols: 1,
      });
    }

    baseFields.push(
      {
        name: "minCommissionAmount",
        label: t("commissionCreation.form.minAmount"),
        type: "number",
        required: false,
        gridCols: 1,
      },
      {
        name: "maxCommissionAmount",
        label: t("commissionCreation.form.maxAmount"),
        type: "number",
        required: false,
        gridCols: 1,
      },
      ...(isEditMode
        ? [
            {
              name: "isActive",
              label: t("commissionCreation.form.isActive"),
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
    if (isEditMode && commissionByIdData) {
      return {
        commissionName: commissionByIdData.commissionName || "",
        commissionType: watchedType, // ← always in sync with watchedType
        commissionRate: commissionByIdData.commissionRate || "",
        commissionValue: commissionByIdData.commissionValue || "",
        minCommissionAmount: commissionByIdData.minCommissionAmount || "",
        maxCommissionAmount: commissionByIdData.maxCommissionAmount || "",
        isActive: commissionByIdData.isActive ? "yes" : "no",
        isDelete: commissionByIdData.isDelete ? "yes" : "no",
      };
    }
    return {
      commissionType: watchedType, // ← preserve on remount after type selection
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

    try {
      if (isEditMode) {
        const payload = {
          id: commissionByIdData.id,
          commissionName: formValues.commissionName,
          commissionDisplayName: formValues.commissionName,
          commissionType: formValues.commissionType === "fixed" ? 0 : 1,
          commissionRate:
            formValues.commissionType === "percentage"
              ? parseFloat(formValues.commissionRate) || 0
              : 0,
          commissionValue:
            formValues.commissionType === "fixed"
              ? parseFloat(formValues.commissionValue) || 0
              : 0,
          maxCommissionAmount: formValues.maxCommissionAmount
            ? parseFloat(formValues.maxCommissionAmount)
            : 0,
          minCommissionAmount: formValues.minCommissionAmount
            ? parseFloat(formValues.minCommissionAmount)
            : 0,
          versionNumber: commissionByIdData.versionNumber || 0,
          externalCode: commissionByIdData.externalCode || 0,
          hisNumber: commissionByIdData.hisNumber || "",
          underUserApporval: commissionByIdData.underUserApporval || "",
          isLocked: commissionByIdData.isLocked || false,
          isActive: formValues.isActive === "yes",
          isDelete: formValues.isDelete === "yes",
          tenantId: tenantId,
          entityId: entityId,
          createdBy: commissionByIdData.createdBy,
          createdOn: commissionByIdData.createdOn,
          modifyBy: currentUserId,
          modifyOn: currentDateTime,
        };
        console.log("PUT Payload:", JSON.stringify(payload, null, 2));
        await commissionMasterPut({ payload }).unwrap();
      } else {
        const payload = {
          commissionName: formValues.commissionName,
          commissionDisplayName: formValues.commissionName,
          commissionType: formValues.commissionType === "fixed" ? 0 : 1,
          commissionRate:
            formValues.commissionType === "percentage"
              ? parseFloat(formValues.commissionRate) || 0
              : 0,
          commissionValue:
            formValues.commissionType === "fixed"
              ? parseFloat(formValues.commissionValue) || 0
              : 0,
          maxCommissionAmount: formValues.maxCommissionAmount
            ? parseFloat(formValues.maxCommissionAmount)
            : 0,
          minCommissionAmount: formValues.minCommissionAmount
            ? parseFloat(formValues.minCommissionAmount)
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
        await commissionMasterPost({ payload }).unwrap();
      }

      router.push("/dashboard/commissionCreation");
    } catch (error) {
      console.error("Failed to save commission:", error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/commissionCreation"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5 rtl:rotate-180 rtl:group-hover:translate-x-1" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">
          {t("commissionCreation.create.formHeading")}
        </h1> */}

        <div className="border-0 shadow-lg pt-0">
          <Card className="shadow-lg pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("commissionCreation.create.updateTitle")
                  : t("commissionCreation.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("commissionCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={`${id ?? "create"}-${watchedType}`}
                ref={form3Ref}
                fields={getCommissionForm(watchedType)}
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
                      onClick={() =>
                        router.push("/dashboard/commissionCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button
                      type="submit"
                      variant="danger"
                      disabled={isPosting || isPutting}
                    >
                      {isPosting || isPutting
                        ? t("common.saving")
                        : isEditMode
                        ? t("commissionCreation.create.updateButton")
                        : t("commissionCreation.create.saveButton")}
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

export default CommissionCreatePage;
