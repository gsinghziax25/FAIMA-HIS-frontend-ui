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
  useDiscountMapperByIdQuery,
  useDiscountQuery,
  useServiceDiscountMappingPostMutation,
  useServiceDiscountMappingPutMutation,
} from "@/features/api/discountApi";
import { useSubServiceMasterQuery } from "@/features/api/serviceMaster";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { useSubServiceMasterList } from "@/hooks/useAsyncOptions/useSubServiceMasterList";
import { useT } from "@/lib/i18n/useT";

const DiscountMapperCreatePage = () => {
  const t = useT("service");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data: discountMapperById } = useDiscountMapperByIdQuery(
    { id },
    { skip: !id }
  );
  console.log("discountMapperById", discountMapperById);
  const [discountMappingPost] = useServiceDiscountMappingPostMutation();
  const [discountMappingPut] = useServiceDiscountMappingPutMutation();
  const { data: discounts } = useDiscountQuery();
  const { data: subServices } = useSubServiceMasterQuery();

  const isEditMode = Boolean(id);
  const discountMapperByIdData = discountMapperById?.data;

  const loadSubServiceOptions = useSubServiceMasterList();

  const discountOptions =
    discounts?.data?.map((d) => ({
      label: d.discountName,
      value: d.id,
    })) || [];

  const subServiceOptions =
    subServices?.data?.map((s) => ({
      label: s.subServiceName,
      value: s.id,
    })) || [];

  useEffect(() => {
    if (isEditMode && discountMapperByIdData === undefined) return;

    if (isEditMode && !discountMapperByIdData) {
      router.push("/dashboard/discountMapperCreation");
    }
  }, [isEditMode, discountMapperByIdData, router]);

  const mapperForm = [
    {
      name: "discountId",
      label: t("discountMapperCreation.form.discount"),
      type: "select",
      required: true,
      gridCols: 1,
      options: discountOptions,
      placeholder: t("discountMapperCreation.form.discountPlaceholder"),
    },
    // {
    //   name: "subServiceId",
    //   label: "Sub Service",
    //   type: "select",
    //   required: true,
    //   gridCols: 1,
    //   options: subServiceOptions,
    //   placeholder: "Select Sub Service",
    // },

    {
      name: "subServiceId",
      label: t("discountMapperCreation.form.subService"),
      type: "asyncSelect",
      loadOptions: loadSubServiceOptions,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) => p.subServiceName || "-",
      defaultOptions:
        isEditMode && discountMapperByIdData
          ? [
              {
                id: discountMapperByIdData.subServiceId,
                subServiceName: discountMapperByIdData.subServiceName,
              },
            ]
          : [],
      required: true,
      gridCols: 1,
      placeholder: t("discountMapperCreation.form.subServicePlaceholder"),
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("discountMapperCreation.form.isActive"),
            type: "radio",
            required: true,
            gridCols: 1,
            defaultValue: "yes",
            options: [
              { label: t("common.yes"), value: "yes" },
              { label: t("common.no"), value: "no" },
            ],
          },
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
        id: discountMapperByIdData.id,
        discountId: formValues.discountId,
        subServiceId: formValues.subServiceId,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: discountMapperByIdData.createdBy,
        createdOn: discountMapperByIdData.createdOn,
        modifyBy: currentUserId,
        modifyOn: currentDateTime,
      };
      console.log("PUT Payload:", JSON.stringify(payload, null, 2));
      await discountMappingPut({ payload });
    } else {
      const payload = {
        discountId: formValues.discountId,
        subServiceId: formValues.subServiceId,
        isActive: formValues.isActive === "yes",
        isDelete: formValues.isDelete === "yes",
        tenantId: tenantId,
        entityId: entityId,
        createdBy: currentUserId,
        createdOn: currentDateTime,
      };
      console.log("POST Payload:", JSON.stringify(payload, null, 2));
      await discountMappingPost({ payload });
    }

    router.push("/dashboard/discountMapperCreation");
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/discountMapperCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5 rtl:rotate-180 rtl:group-hover:translate-x-1" />
            {t("common.back")}
          </Link>
        </div>
        <h1 className="text-2xl font-bold mb-6 text-primary">
          {t("discountMapperCreation.create.formHeading")}
        </h1>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("discountMapperCreation.create.updateTitle")
                  : t("discountMapperCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("discountMapperCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={mapperForm}
                initialValues={
                  isEditMode && discountMapperByIdData
                    ? {
                        discountId: discountMapperByIdData.discountId,
                        subServiceId: discountMapperByIdData.subServiceId,
                        isActive: discountMapperByIdData.isActive
                          ? "yes"
                          : "no",
                        isDelete: discountMapperByIdData.isDelete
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
                        onClick={() => form3Ref.current?.reset()}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/discountMapperCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("discountMapperCreation.create.updateButton")
                        : t("discountMapperCreation.create.saveButton")}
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

export default DiscountMapperCreatePage;
