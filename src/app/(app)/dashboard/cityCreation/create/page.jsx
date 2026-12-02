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
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useCityByIdQuery,
  useStateQuery,
  useAddCityMutation,
  useUpdateCityMutation,
} from "@/features/api/geoApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useCountryQuery } from "@/features/api/geoApi";
import { getCityFormvalues } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useCountryList } from "@/hooks/useAsyncOptions/useCountryList";

const CityCreationCreatePage = () => {
  const t = useT("geo");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("cityId");
  const [addCity] = useAddCityMutation();
  const [updateCity] = useUpdateCityMutation();
  const { data: cityById } = useCityByIdQuery({ id }, { skip: !id });
  const isEditMode = Boolean(id);
  const [selectedCountryId, setSelectedCountryId] = useState(null);

  const loadCountryOptions = useCountryList();
  const { data: state } = useStateQuery({ CountryId: selectedCountryId });

  const cityByIdData = cityById?.data;

  const stateOptions = state?.data
        ?.filter((t) => t.isActive === true)
        ?.map((e) => ({
          label: e.stateName,
          value: e.id,
        })) || []


  function handleCountryChnage(selectedCountry) {
    setSelectedCountryId(selectedCountry);
  }

  const cityFormvalues = getCityFormvalues(
    isEditMode,
    cityById,
    stateOptions,
    loadCountryOptions,
    handleCountryChnage,
    t,
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      ...rawValues,

      cityName: rawValues.cityName,
      cityDisplayName: rawValues.cityName,
      stateId: rawValues.stateId,

      isActive: rawValues.isActive === "1",
      isDelete: rawValues.isDelete === "1",

      isLocked: true,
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
        ? await updateCity({ payload })
        : await addCity({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("cityCreation.messages.updated")
            : t("cityCreation.messages.created")
        );

        router.push("/dashboard/cityCreation");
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
          <p
            onClick={() => router.back()}
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </p>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">City Creation</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("cityCreation.create.updateTitle") : t("cityCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("cityCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={cityFormvalues}
                initialValues={
                  isEditMode && cityByIdData
                    ? {
                        cityName: cityByIdData.cityName,
                        cityDescription: cityByIdData.cityDescription,
                        stateId: cityByIdData.stateId,
                        countries: cityByIdData.countryId,
                        isActive: cityByIdData.isActive ? "1" : "2",
                        isDelete: cityByIdData.isDelete ? "1" : "2",
                      }
                    : {
                        isActive: "1",
                        isDelete: "2",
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
                      onClick={() => router.push("/dashboard/cityCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("cityCreation.create.updateButton") : t("cityCreation.create.saveButton")}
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

export default CityCreationCreatePage;
