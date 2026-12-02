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
import { useRouter, useSearchParams } from "next/navigation";
import {
  useAccountGroupByIdQuery,
  useCreateAccountGroupMutation,
  useUpdateAccountGroupMutation,
} from "@/features/api/financeAccountGroupApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getAccountGroupForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const AccountGroupCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("groupId");
  const isEditMode = Boolean(id);

  const { data: groupById } = useAccountGroupByIdQuery(id, { skip: !id });
  const [createAccountGroup] = useCreateAccountGroupMutation();
  const [updateAccountGroup] = useUpdateAccountGroupMutation();

  const groupData = groupById?.data;

  useEffect(() => {
    if (isEditMode && groupData) {
      setFormKey((prev) => prev + 1);
    }
  }, [isEditMode, groupData]);

  const formFields = getAccountGroupForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    // Unlike the older masters in this codebase (e.g. Financial Creation), the Finance API
    // never accepts tenantId/entityId/createdBy from the client — HIS.FinanceAPI resolves
    // those from the JWT itself (see his-integration.md §6). Only send what the DTO expects.
    try {
      if (isEditMode) {
        const result = await updateAccountGroup({
          id,
          name: rawValues.name,
          classification: rawValues.classification,
          isActive: rawValues.isActive === "1",
        });
        if (result?.error) {
          handleApiError(result.error?.data?.message || result.error);
          return;
        }
        handleApiSuccess(t("financeAccountGroups.messages.updated"));
      } else {
        const result = await createAccountGroup({
          code: rawValues.code,
          name: rawValues.name,
          classification: rawValues.classification,
        });
        if (result?.error) {
          handleApiError(result.error?.data?.message || result.error);
          return;
        }
        handleApiSuccess(t("financeAccountGroups.messages.created"));
      }
      router.push("/dashboard/financeAccountGroups");
    } catch (error) {
      handleApiError(error);
    }
  };

  if (isEditMode && !groupData) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/financeAccountGroups"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>
      <h1 className="text-2xl font-bold mb-6">{t("financeAccountGroups.create.heading")}</h1>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode ? t("financeAccountGroups.create.updateTitle") : t("financeAccountGroups.create.createTitle")}
            </CardTitle>
            <CardDescription>
              {t("financeAccountGroups.create.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              initialValues={
                isEditMode && groupData
                  ? {
                      code: groupData.code,
                      name: groupData.name,
                      classification: groupData.classification,
                      isActive: groupData.isActive ? "1" : "0",
                    }
                  : { classification: "Asset" }
              }
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => {
                      formRef.current?.reset();
                      setFormKey((prev) => prev + 1);
                    }}
                  >
                    {t("common.reset")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/financeAccountGroups")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isEditMode ? t("financeAccountGroups.create.updateButton") : t("financeAccountGroups.create.saveButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountGroupCreatePage;
