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
import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useGetByIDLabTestMasterQuery,
  useAddLabTestMasterMutation,
  useUpdateLabTestMasterMutation,
  useGetLabTestCategoryMasterQuery,
  useGetLabSpecimenTypeMasterQuery,
} from "@/features/api/labMasterApi";
import PanelMembersSection from "./PanelMembersSection";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { getLabTestMasterForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const toNumberOrNull = (val) =>
  val === "" || val === undefined || val === null ? null : Number(val);

const LabTestMasterPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("labTestMasterId");
  const { data: labTestMasterByIdData } = useGetByIDLabTestMasterQuery(
    { id },
    { skip: !id }
  );
  const [addLabTestMaster, { isLoading: isAddLoading }] =
    useAddLabTestMasterMutation();
  const [updateLabTestMaster, { isLoading: isUpdateLoading }] =
    useUpdateLabTestMasterMutation();
  const isEditMode = Boolean(id);

  const { data: categoryData } = useGetLabTestCategoryMasterQuery(
    { pageNumber: 1, pageSize: 500 },
    { refetchOnMountOrArgChange: true }
  );
  const { data: specimenTypeData } = useGetLabSpecimenTypeMasterQuery(
    { pageNumber: 1, pageSize: 500 },
    { refetchOnMountOrArgChange: true }
  );

  const categoryOptions = useMemo(
    () =>
      categoryData?.data?.map((c) => ({ label: c.name, value: c.id })) ?? [],
    [categoryData]
  );
  const specimenTypeOptions = useMemo(
    () =>
      specimenTypeData?.data?.map((s) => ({ label: s.name, value: s.id })) ??
      [],
    [specimenTypeData]
  );

  const labTestMasterForm = getLabTestMasterForm(
    isEditMode,
    categoryOptions,
    specimenTypeOptions,
    t
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,
      categoryId: rawValues.categoryId || null,
      specimenTypeId: rawValues.specimenTypeId || null,
      department: rawValues.department,
      unit: rawValues.unit,
      price: toNumberOrNull(rawValues.price),
      cptCode: rawValues.cptCode?.trim() || null,
      tatHours: toNumberOrNull(rawValues.tatHours),
      normalRangeLow: toNumberOrNull(rawValues.normalRangeLow),
      normalRangeHigh: toNumberOrNull(rawValues.normalRangeHigh),
      criticalLow: toNumberOrNull(rawValues.criticalLow),
      criticalHigh: toNumberOrNull(rawValues.criticalHigh),
      referenceRangeText: rawValues.referenceRangeText,
      deltaCheckPercent: toNumberOrNull(rawValues.deltaCheckPercent),
      isPanel: rawValues.isPanel === "1",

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
        ? await updateLabTestMaster(payload)
        : await addLabTestMaster(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("testMaster.messages.updated")
            : t("testMaster.messages.created")
        );

        router.push("/dashboard/labTestMaster");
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
            href="/dashboard/labTestMaster"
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
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("testMaster.create.updateTitle")
                  : t("testMaster.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("testMaster.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={isEditMode ? id : formKey}
                ref={formRef}
                fields={labTestMasterForm}
                initialValues={
                  isEditMode && labTestMasterByIdData
                    ? {
                        name: labTestMasterByIdData.data.name,
                        code: labTestMasterByIdData.data.code,
                        categoryId: labTestMasterByIdData.data.categoryId,
                        specimenTypeId:
                          labTestMasterByIdData.data.specimenTypeId,
                        department: labTestMasterByIdData.data.department,
                        unit: labTestMasterByIdData.data.unit,
                        price: labTestMasterByIdData.data.price,
                        cptCode: labTestMasterByIdData.data.cptCode,
                        tatHours: labTestMasterByIdData.data.tatHours,
                        normalRangeLow:
                          labTestMasterByIdData.data.normalRangeLow,
                        normalRangeHigh:
                          labTestMasterByIdData.data.normalRangeHigh,
                        criticalLow: labTestMasterByIdData.data.criticalLow,
                        criticalHigh: labTestMasterByIdData.data.criticalHigh,
                        referenceRangeText:
                          labTestMasterByIdData.data.referenceRangeText,
                        deltaCheckPercent:
                          labTestMasterByIdData.data.deltaCheckPercent,
                        isPanel: labTestMasterByIdData.data.isPanel
                          ? "1"
                          : "0",

                        isActive: labTestMasterByIdData.data.isActive
                          ? "1"
                          : "0",
                        isDelete:
                          labTestMasterByIdData.data.isDelete === true
                            ? "1"
                            : "0",
                      }
                    : { isActive: "1", isDelete: "0", isPanel: "0" }
                }
                onSubmit={handleSubmit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => formRef.current?.reset()}
                    >
                      {t("common.reset")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/labTestMaster")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("testMaster.create.updateButton")
                        : t("testMaster.create.saveButton")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>
        </div>

        {isEditMode && labTestMasterByIdData?.data?.isPanel && (
          <div className="mt-6">
            <PanelMembersSection panelTestId={id} />
          </div>
        )}
      </div>
    </>
  );
};
export default LabTestMasterPage;
