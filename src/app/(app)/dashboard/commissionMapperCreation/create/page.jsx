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
import { GiExitDoor } from "react-icons/gi";
import { useSearchParams } from "next/navigation";
import {
  useServiceCommissionMappingByIdQuery,
  useServiceCommissionMappingPostMutation,
  useServiceCommissionMappingPutMutation,
  useCommissionMasterQuery,
} from "@/features/api/serviceCreationApi";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { useSubServiceMasterList } from "@/hooks/useAsyncOptions/useSubServiceMasterList";
import { useT } from "@/lib/i18n/useT";

const CommissionMapperCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);
  const { data: commissionMapperById } = useServiceCommissionMappingByIdQuery(
    { id },
    { skip: !id }
  );
  const [commissionMappingPost] = useServiceCommissionMappingPostMutation();
  const [commissionMappingPut] = useServiceCommissionMappingPutMutation();
  const { data: commissions } = useCommissionMasterQuery();
  
  const commissionMapperByIdData = commissionMapperById?.data;

  const loadSubServiceOptions = useSubServiceMasterList();

  const commissionOptions =
    commissions?.data?.map((c) => ({
      label: c.commissionName,
      value: c.id,
    })) || [];

  useEffect(() => {
    if (isEditMode && commissionMapperByIdData === undefined) return;

    if (isEditMode && !commissionMapperByIdData) {
      router.push("/dashboard/commissionMapperCreation");
    }
  }, [isEditMode, commissionMapperByIdData, router]);

  // Force re-render when data is loaded in edit mode OR when options change
  useEffect(() => {
    if (
      isEditMode &&
      commissionMapperByIdData &&
      commissionOptions.length > 0 
    ) {
      setForm3Key((prev) => prev + 1);
    }
  }, [
    isEditMode,
    commissionMapperByIdData,
    commissionOptions.length,
  ]);

  const mapperForm = [
    {
      name: "commissionId",
      label: t("commissionMapperCreation.form.commission"),
      type: "select",
      required: true,
      gridCols: 1,
      options: commissionOptions,
      placeholder: t("commissionMapperCreation.form.commissionPlaceholder"),
    },
    {
      name: "subServiceId",
      label: t("commissionMapperCreation.form.subService"),
      type: "asyncSelect",
      loadOptions: loadSubServiceOptions,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) => p.subServiceName || "-",
      defaultOptions: isEditMode && commissionMapperByIdData ? [{ id: commissionMapperByIdData.subServiceId, subServiceName: commissionMapperByIdData.subServiceName }] : [],
      required: true,
      gridCols: 1,
      // options: subServiceOptions,
      placeholder: t("commissionMapperCreation.form.subServicePlaceholder"),
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("commissionMapperCreation.form.isActive"),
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
  ];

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
        id: commissionMapperByIdData.id,
        commissionId: formValues.commissionId,
        subServiceId: formValues.subServiceId,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: commissionMapperByIdData.createdBy,
        createdOn: commissionMapperByIdData.createdOn,
        modifyBy: currentUserId,
        modifyOn: currentDateTime,
      };
      console.log("PUT Payload:", JSON.stringify(payload, null, 2));
      await commissionMappingPut({ payload });
    } else {
      const payload = {
        commissionId: formValues.commissionId,
        subServiceId: formValues.subServiceId,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: currentUserId,
        createdOn: currentDateTime,
      };
      console.log("POST Payload:", JSON.stringify(payload, null, 2));
      await commissionMappingPost({ payload });
    }

    router.push("/dashboard/commissionMapperCreation");
  };

  // Don't render form until we have all dropdown options in edit mode
  if (
    isEditMode &&
    (!commissionMapperByIdData ||
      commissionOptions.length === 0)
  ) {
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
            href="/dashboard/commissionMapperCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5 rtl:rotate-180 rtl:group-hover:translate-x-1" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("commissionMapperCreation.create.updateTitle")
                  : t("commissionMapperCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("commissionMapperCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={mapperForm}
                initialValues={
                  isEditMode && commissionMapperByIdData
                    ? {
                        commissionId: commissionMapperByIdData.commissionId,
                        subServiceId: commissionMapperByIdData.subServiceId,
                        isActive: commissionMapperByIdData.isActive
                          ? "yes"
                          : "no",
                        isDelete: commissionMapperByIdData.isDelete
                          ? "yes"
                          : "no",
                      }
                    : {
                        isActive: "yes",
                        isDelete: "no",
                      }
                }
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => {
                          form3Ref.current?.reset();
                          setForm3Key((prev) => prev + 1);
                        }}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/commissionMapperCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("commissionMapperCreation.create.updateButton")
                        : t("commissionMapperCreation.create.saveButton")}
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

export default CommissionMapperCreatePage;
