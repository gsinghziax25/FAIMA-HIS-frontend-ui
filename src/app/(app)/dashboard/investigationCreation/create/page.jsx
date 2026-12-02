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
  useInvestigationByIdQuery,
  useAddInvestigationMutation,
  useUpdateInvestigationMutation,
} from "@/features/api/investigationApi";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

const InvestigationCreatePage = () => {
  const t = useT("lab");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("investigationId");
  const { data: investigationData } = useInvestigationByIdQuery(
    { id },
    { skip: !id }
  );
  const [addInvestigation] = useAddInvestigationMutation();
  const [updateInvestigation] = useUpdateInvestigationMutation();
  const isEditMode = Boolean(id);

  const investigationForm = [
    {
      name: "code",
      label: t("investigationCreation.form.code"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "name",
      label: t("investigationCreation.form.name"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    {
      name: "department",
      label: t("investigationCreation.form.department"),
      type: "text",
      required: true,
      gridCols: 1,
    },
    ...(isEditMode
      ? [
          {
            name: "isActive",
            label: t("investigationCreation.form.active"),
            type: "radio",
            options: [
              { label: t("investigationCreation.status.active"), value: "1" },
              { label: t("investigationCreation.status.inactive"), value: "0" },
            ],
            gridCols: 1,
          },
          // {
          //   name: "isDelete",
          //   label: "Delete",
          //   type: "radio",
          //   options: [
          //     { label: "Yes", value: "1" },
          //     { label: "No", value: "0" },
          //   ],
          //   gridCols: 1,
          // },
        ]
      : []),
  ];

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const rawValues = form3Ref.current.getValues();

    const commonPayload = {
      code: rawValues.code,
      name: rawValues.name,

      department: rawValues.department,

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

    console.log("payload", payload);

    try {
      const data = isEditMode
        ? await updateInvestigation(payload)
        : await addInvestigation(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      if (data) {
        handleApiSuccess(
          isEditMode
            ? t("investigationCreation.messages.updated")
            : t("investigationCreation.messages.created")
        );

        router.push("/dashboard/investigationCreation");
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
            href="/dashboard/investigationCreation"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Investigation Form</h1> */}

        <div className="border-0 shadow-lg pt-0 ">
          <Card className="border-2 border-primary shadow-lg pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("investigationCreation.create.updateTitle") : t("investigationCreation.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("investigationCreation.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? investigationData
                      ? `${id}-loaded`
                      : `${id}-loading`
                    : form3Key
                }
                ref={form3Ref}
                fields={investigationForm}
                initialValues={
                  isEditMode && investigationData
                    ? {
                        code: investigationData.data.code,
                        name: investigationData.data.name,
                        department: investigationData.data.department,
                        isActive: investigationData.data.isActive ? "1" : "0",
                        isDelete: investigationData.data.isDelete ? "1" : "0",
                      }
                    : { isActive: "1", isDelete: "0" }
                }
                onSubmit={handleTab3Submit}
                title=""
                actions={
                  <>
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => form3Ref.current?.reset()}
                    >
                      {t("common.reset")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        router.push("/dashboard/investigationCreation")
                      }
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode
                        ? t("investigationCreation.create.updateButton")
                        : t("investigationCreation.create.saveButton")}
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

export default InvestigationCreatePage;
