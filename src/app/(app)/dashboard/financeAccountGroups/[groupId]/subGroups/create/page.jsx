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
import { useRouter, useSearchParams, useParams } from "next/navigation";
import {
  useAccountGroupByIdQuery,
  useSubGroupsByGroupQuery,
  useCreateAccountSubGroupMutation,
  useUpdateAccountSubGroupMutation,
} from "@/features/api/financeAccountGroupApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getAccountSubGroupForm } from "../constants";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

const AccountSubGroupCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const { groupId } = useParams();
  const searchParams = useSearchParams();
  const subGroupId = searchParams.get("subGroupId");
  const isEditMode = Boolean(subGroupId);

  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);

  const { data: groupResponse } = useAccountGroupByIdQuery(groupId, { skip: !groupId });
  // No GetById endpoint for a single sub-group — the list is small (scoped to one group),
  // so reuse the already-fetched list rather than adding a new backend endpoint for this.
  const { data: subGroupsResponse } = useSubGroupsByGroupQuery(groupId, { skip: !groupId });
  const [createAccountSubGroup] = useCreateAccountSubGroupMutation();
  const [updateAccountSubGroup] = useUpdateAccountSubGroupMutation();

  const group = groupResponse?.data;
  const subGroupData = subGroupsResponse?.data?.find((sg) => sg.id === subGroupId);

  useEffect(() => {
    if (isEditMode && subGroupData) {
      setFormKey((prev) => prev + 1);
    }
  }, [isEditMode, subGroupData]);

  const formFields = getAccountSubGroupForm(isEditMode, t);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    try {
      if (isEditMode) {
        const result = await updateAccountSubGroup({
          id: subGroupId,
          name: rawValues.name,
          isActive: rawValues.isActive === "1",
        });
        if (result?.error) {
          handleApiError(result.error?.data?.message || result.error);
          return;
        }
        handleApiSuccess(t("financeAccountGroups.subGroups.messages.updated"));
      } else {
        const result = await createAccountSubGroup({
          code: rawValues.code,
          name: rawValues.name,
          accountGroupId: groupId,
        });
        if (result?.error) {
          handleApiError(result.error?.data?.message || result.error);
          return;
        }
        handleApiSuccess(t("financeAccountGroups.subGroups.messages.created"));
      }
      router.push(`/dashboard/financeAccountGroups/${groupId}/subGroups`);
    } catch (error) {
      handleApiError(error);
    }
  };

  if (isEditMode && !subGroupData) {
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
      <Link
        href={`/dashboard/financeAccountGroups/${groupId}/subGroups`}
        className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
        {t("common.back")}
      </Link>
      <h1 className="text-2xl font-bold mb-6">
        {group ? (
          <Trans
            t={t}
            i18nKey="financeAccountGroups.subGroups.create.headingUnder"
            values={{ code: group.code, name: group.name }}
            components={{ bdi: <bdi /> }}
          />
        ) : (
          t("financeAccountGroups.subGroups.create.heading")
        )}
      </h1>

      <div className="border-0 shadow-lg pt-0">
        <Card className="border-2 border-primary shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode ? t("financeAccountGroups.subGroups.create.updateTitle") : t("financeAccountGroups.subGroups.create.createTitle")}
            </CardTitle>
            <CardDescription>{t("financeAccountGroups.subGroups.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={formFields}
              initialValues={
                isEditMode && subGroupData
                  ? {
                      code: subGroupData.code,
                      name: subGroupData.name,
                      isActive: subGroupData.isActive ? "1" : "0",
                    }
                  : {}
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
                    onClick={() =>
                      router.push(`/dashboard/financeAccountGroups/${groupId}/subGroups`)
                    }
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger">
                    {isEditMode ? t("financeAccountGroups.subGroups.create.updateButton") : t("financeAccountGroups.subGroups.create.saveButton")}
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

export default AccountSubGroupCreatePage;
