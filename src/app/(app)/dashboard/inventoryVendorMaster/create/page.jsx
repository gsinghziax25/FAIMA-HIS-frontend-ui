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
  useCreateInventoryVendorMasterMutation,
  useUpdateInventoryVendorMasterMutation,
  useGetInventoryVendorMasterByIdQuery,
  useGetAllInventoryVendorTypeMasterQuery,
} from "@/features/api/inventoryApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getVendorFormCreation } from "../constants";
import {
  useCountryListAllQuery,
  useStateQuery,
  useCityQuery,
} from "@/features/api/geoApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const InventoryVendorCreation = () => {
  const t = useT("inventory");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const [locationSelection, setLocationSelection] = useState({});
  const searchParams = useSearchParams();
  const id = searchParams.get("inventoryVendorMasterId");
  const { data: vendorType } = useGetAllInventoryVendorTypeMasterQuery();
  const isEditMode = Boolean(id);

  const [updateInventoryVendorMaster] =
    useUpdateInventoryVendorMasterMutation();

  const [createInventoryVendorMaster] =
    useCreateInventoryVendorMasterMutation();
  const { data: inventoryVendorMaster } = useGetInventoryVendorMasterByIdQuery(
    { id },
    { skip: !id }
  );

  const { data: countries } = useCountryListAllQuery({});
  const countryName =
    locationSelection.country ?? inventoryVendorMaster?.data?.country;
  const stateName =
    locationSelection.stateProvince ??
    inventoryVendorMaster?.data?.stateProvince;
  const activeCountries =
    countries?.data?.filter((item) => item.isActive === true) || [];
  const countryId = activeCountries.find(
    (item) => item.countryName === countryName
  )?.id;
  const { currentData: states } = useStateQuery(
    { CountryId: countryId },
    { skip: !countryId }
  );
  const activeStates = countryId
    ? states?.data?.filter((item) => item.isActive === true) || []
    : [];
  const stateId = activeStates.find((item) => item.stateName === stateName)?.id;
  const { currentData: cities } = useCityQuery(
    { StateId: stateId },
    { skip: !stateId }
  );
  const geography = {
    countryId,
    stateId,
    countryOptions: activeCountries.map((item) => ({
      label: item.countryName,
      value: item.countryName,
    })),
    stateOptions: activeStates.map((item) => ({
      label: item.stateName,
      value: item.stateName,
    })),
    cityOptions: stateId
      ? cities?.data
          ?.filter((item) => item.isActive === true)
          .map((item) => ({ label: item.cityName, value: item.cityName })) || []
      : [],
    onCountryChange: (country) => {
      setLocationSelection({ country, stateProvince: "" });
      form3Ref.current?.setValue("stateProvince", "");
      form3Ref.current?.setValue("city", "");
      form3Ref.current?.setValue("area", "");
    },
    onStateChange: (stateProvince) => {
      setLocationSelection((previous) => ({ ...previous, stateProvince }));
      form3Ref.current?.setValue("city", "");
      form3Ref.current?.setValue("area", "");
    },
    onCityChange: () => form3Ref.current?.setValue("area", ""),
  };

  const vendorTypeOptions =
    vendorType?.data
      ?.filter((item) => item.isActive === true)
      ?.map((v) => ({
        label: v.vendorTypeName,
        value: v.id,
      })) || [];

  const vendorCreationForm = getVendorFormCreation(
    vendorTypeOptions,
    isEditMode,
    t,
    geography
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();
    console.log(rawValues, "rawValues");

    const commonPayload = {
      ...rawValues,
      creditLimit: Number(rawValues.creditLimit || 0),
      creditDays: Number(rawValues.creditDays || 0),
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
        ? await updateInventoryVendorMaster({ payload })
        : await createInventoryVendorMaster({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.message ?? data.error);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("inventoryVendorMaster.messages.updated")
          : t("inventoryVendorMaster.messages.created")
      );
      router.push("/dashboard/inventoryVendorMaster");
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
            href="/dashboard/inventoryVendorMaster"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl text-primary">
                {isEditMode
                  ? t("inventoryVendorMaster.create.updateTitle")
                  : t("inventoryVendorMaster.create.createTitle")}
              </CardTitle>
              <CardDescription>
                {t("inventoryVendorMaster.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : form3Key}
                ref={form3Ref}
                fields={vendorCreationForm}
                initialValues={
                  inventoryVendorMaster?.data
                    ? {
                        ...inventoryVendorMaster.data,
                        isActive: inventoryVendorMaster.data.isActive
                          ? "1"
                          : "0",
                        isDelete: inventoryVendorMaster.data.isDelete
                          ? "1"
                          : "0",
                      }
                    : { isActive: "1" }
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
                          setLocationSelection({});
                        }}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/inventoryVendorMaster")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("inventoryVendorMaster.create.updateButton")
                        : t("inventoryVendorMaster.create.saveButton")}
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

export default InventoryVendorCreation;
