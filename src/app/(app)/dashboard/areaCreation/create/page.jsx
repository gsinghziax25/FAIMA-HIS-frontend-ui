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
  useAreaByIdQuery,
  useCityQuery,
  useStateQuery,
  useAddAreaMutation,
  useUpdateAreaMutation,
} from "@/features/api/geoApi";
import { useCountryQuery } from "@/features/api/geoApi";

import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { getAreaFormValues } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useCountryList } from "@/hooks/useAsyncOptions/useCountryList";

const AreaCreationCreatePage = () => {
  const t = useT("geo");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("areaId");
  const isEditMode = Boolean(id);

  const [selectedCountryId, setSelectedCountryId] = useState(null);
  const [selectedStateId, setSelectedStateId] = useState(null);

  const { data: area } = useAreaByIdQuery({ id }, { skip: !id });

  const { data: state } = useStateQuery({ CountryId: selectedCountryId }, { skip: !selectedCountryId });
  const { data: city } = useCityQuery({ StateId: selectedStateId }, { skip: !selectedStateId });

  const [addArea] = useAddAreaMutation();
  const [updateArea] = useUpdateAreaMutation();

  const areaByIdData = area?.data;

  const loadCountryOptions = useCountryList();

  useEffect(() => {
    if (isEditMode && areaByIdData) {
      setSelectedCountryId(areaByIdData.countryId || null);
      setSelectedStateId(areaByIdData.stateId || null);
    }
  }, [isEditMode, areaByIdData]);

  const stateOptions = selectedCountryId
    ? state?.data
        ?.filter((t) => t.isActive === true)
        ?.map((e) => ({
          label: e.stateName,
          value: e.id,
        })) || []
    : [];

  const cityOptions = selectedStateId
    ? city?.data
        ?.filter((t) => t.isActive === true)
        ?.map((e) => ({
          label: e.cityName,
          value: e.id,
        })) || []
    : [];

  const areaFormvalues = getAreaFormValues({
    stateOptions,
    cityOptions,
    isEditMode,
    loadCountryOptions,
    areaByIdData,
    t,
  }).map((field) => {
    if (field.name === "countryId") {
      return {
        ...field,
        onChange: (val) => {
          setSelectedCountryId(val);
          setSelectedStateId(null);
          form3Ref.current?.setValue("stateId", "");
          form3Ref.current?.setValue("cityId", "");
        },
      };
    }
    if (field.name === "stateId") {
      return {
        ...field,
        onChange: (val) => {
          setSelectedStateId(val);
          form3Ref.current?.setValue("cityId", "");
        },
      };
    }
    return field;
  });

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      areaName: rawValues.areaName,
      cityId: rawValues.cityId,
      areaDescription: rawValues.description,
      areaDisplayName: rawValues.areaName,

      isActive: rawValues.active === "1",
      isDelete: rawValues.delete === "1",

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
        ? await updateArea({ payload })
        : await addArea({ payload });

      if (data?.error) {
        handleApiError(data?.error?.data?.title);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("areaCreation.messages.updated")
            : t("areaCreation.messages.created")
        );

        router.push("/dashboard/areaCreation");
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
        {/* <h1 className="text-2xl font-bold mb-6">Area Creation</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("areaCreation.create.updateTitle") : t("areaCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("areaCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={form3Key}
                ref={form3Ref}
                fields={areaFormvalues}
                initialValues={
                  isEditMode && areaByIdData
                    ? {
                        areaName: areaByIdData.areaName,
                        description: areaByIdData.areaDescription,
                        delete: areaByIdData.isDeleted ? "1" : "2",
                        cityId: areaByIdData.cityId,
                        stateId: areaByIdData.stateId || "",
                        countryId: areaByIdData.countryId || "",
                        active: areaByIdData.isActive ? "1" : "2",
                      }
                    : {
                        active: "1",
                        delete: "2",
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
                      onClick={() => router.push("/dashboard/areaCreation")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("areaCreation.create.updateButton") : t("areaCreation.create.saveButton")}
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

export default AreaCreationCreatePage;
