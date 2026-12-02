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
  useProcedureByIdQuery,
  useAddProcedureMutation,
  useUpdateProcedureMutation,
} from "@/features/api/procedureApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import { getProcedureForm } from "../constants";
import KitEditor from "../components/KitEditor";
import { useT } from "@/lib/i18n/useT";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

const ProcedureCreatePage = () => {
  const t = useT("clinical");
  const tOpd = useT("opd");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("procedureId");
  const { data: procedureData } = useProcedureByIdQuery({ id }, { skip: !id });
  const [addProcedure] = useAddProcedureMutation();
  const [updateProcedure] = useUpdateProcedureMutation();
  const isEditMode = Boolean(id);
  // Live class selection (drives whether the station field is shown); falls
  // back to the saved value when editing, Minor otherwise.
  const [classOverride, setClassOverride] = useState(null);
  const procedureClass =
    classOverride ?? procedureData?.data?.procedureClass ?? "Minor";
  const procedureForm = getProcedureForm(
    isEditMode,
    t,
    tOpd,
    procedureClass,
    setClassOverride
  );

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    // Chargemaster fields are optional; when given, the CPT/HCPCS code must be 5
    // alphanumerics (same rule as the Diagnostic Pricing screen and the API).
    const cptCode = String(rawValues.cptCode ?? "").trim().toUpperCase();
    if (cptCode && !/^[A-Za-z0-9]{5}$/.test(cptCode)) {
      handleApiError(tOpd("procBilling.master.invalidCpt"));
      return;
    }
    const priceRaw = String(rawValues.price ?? "").trim();
    const price = priceRaw === "" ? null : Number(priceRaw);
    if (price !== null && (Number.isNaN(price) || price < 0)) {
      handleApiError(tOpd("procBilling.master.invalidPrice"));
      return;
    }

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      category: rawValues.category,
      duration: rawValues.duration,
      price,
      cptCode: cptCode || null,
      procedureClass: rawValues.procedureClass || "Minor",
      // Only Major procedures are routed to a station.
      stationType:
        rawValues.procedureClass === "Major" ? rawValues.stationType : null,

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
        ? await updateProcedure(payload)
        : await addProcedure(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("procedureCreation.messages.updated")
            : t("procedureCreation.messages.created")
        );

        router.push("/dashboard/procedureCreation");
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
            href="/dashboard/procedureCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Procedure Form</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("procedureCreation.create.updateTitle") : t("procedureCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("procedureCreation.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? procedureData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : form3Key
                }
                ref={form3Ref}
                fields={procedureForm}
                initialValues={
                  isEditMode && procedureData
                    ? {
                        code: procedureData.data.code,
                        name: procedureData.data.name,
                        category: procedureData.data.category,
                        duration: procedureData.data.duration,
                        price: procedureData.data.price ?? "",
                        cptCode: procedureData.data.cptCode || "",
                        procedureClass: procedureData.data.procedureClass || "Minor",
                        stationType: procedureData.data.stationType || "",
                        isActive: procedureData.data.isActive ? "1" : "0",
                        isDelete: procedureData.data.isDelete ? "1" : "0",
                      }
                    : { isActive: "1", isDelete: "0", procedureClass: "Minor" }
                }
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => {
                        setClassOverride(null);
                        form3Ref.current?.reset();
                      }}
                    >
                      {t("common.reset")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/procedureCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("procedureCreation.create.updateButton") : t("procedureCreation.create.saveButton")}
                    </Button>
                  </>
                }
              />
            </CardContent>
          </Card>
          {/* Default items (kit / preference card) — only for a saved procedure. */}
          {isEditMode && <KitEditor procedureMasterId={id} />}
        </div>
      </div>
    </>
  );
};

export default ProcedureCreatePage;
