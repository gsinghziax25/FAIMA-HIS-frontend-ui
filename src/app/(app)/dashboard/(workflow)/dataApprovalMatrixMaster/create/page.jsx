"use client";

import React, { useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoArrowLeft } from "react-icons/go";

import PageWrapper from "@/components/layout/PageWrapper";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { getApprovalLevelForm } from "./constant";

import { useUserList } from "@/hooks/useUserList";
import { useRoleList } from "@/hooks/useRoleList";

import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

import {
  useLazyDelegationModuleTableNamesQuery,
  useMatrixByIdQuery,
  useMatrixPostMutation,
  useMatrixPutMutation,
} from "@/features/api/delegationApi";

import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const Page = () => {
  const t = useT("access");
  const router = useRouter();
  const searchParams = useSearchParams();

  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const formRef = useRef(null);

  const userList = useUserList();
  const roleList = useRoleList();

  const {
    data: matrixById,
    error,
    isLoading: isMatrixLoading,
  } = useMatrixByIdQuery(
    { id },
    {
      skip: !id,
    }
  );

  const [getTableNames] = useLazyDelegationModuleTableNamesQuery();
  const loadTableOptions = useCallback(
    async (search, page) => {
      const result = await getTableNames({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();
      return {
        options: result.data || [],
        hasMore: result.hasNextPage,
      };
    },
    [getTableNames]
  );

  const [createMatrix, { isLoading: isMatrixCreating }] =
    useMatrixPostMutation();
  const [updateMatrix, { isLoading: isMatrixUpdating }] =
    useMatrixPutMutation();

  // --------------------------------------------------
  // HANDLE INVALID ID / NOT FOUND
  // --------------------------------------------------

  useEffect(() => {
    if (isEditMode && error?.status === 404) {
      router.push("/dashboard/dataApprovalMatrixMaster");
    }
  }, [error, isEditMode, router]);

  useEffect(() => {
    if (isEditMode && matrixById === undefined) return;

    if (isEditMode && !matrixById) {
      router.push("/dashboard/dataApprovalMatrixMaster");
    }
  }, [matrixById, isEditMode, router]);

  const formFields = getApprovalLevelForm(
    formRef,
    isEditMode,
    userList,
    roleList,
    matrixById,
    loadTableOptions,
    t
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();

    if (!valid) return;

    const values = formRef.current?.getValues();

    const commonPayload = {
      isDelete: false,
      isActive: values.isActive === "1",
      tableName: values.tableName,
      levelNo: Number(values.levelNo),
      roleId: values.roleId,
      userId: values.userId,
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...commonPayload,
          id,
        });

        const response = await updateMatrix(payload);
        if (response?.error) {
          handleApiError(
            response.error?.data?.message ||
              response.error?.data?.title ||
              response.error?.error ||
              t("workflow.common.error")
          );
          return;
        }

        handleApiSuccess(t("workflow.matrix.messages.updated"));

        router.push("/dashboard/dataApprovalMatrixMaster");

        return;
      }

      const payload = buildCreatePayload(commonPayload);
      const response = await createMatrix(payload);

      if (response?.error) {
        handleApiError(
          response.error?.data?.message ||
            response.error?.data?.title ||
            response.error?.error ||
            t("workflow.common.error")
        );

        return;
      }

      handleApiSuccess(t("workflow.matrix.messages.created"));

      router.push("/dashboard/dataApprovalMatrixMaster");
    } catch (error) {
      handleApiError(
        error?.data?.message || error?.message || t("workflow.common.error")
      );
    }
  };

  const initialValues = matrixById?.data
    ? {
        tableName: matrixById.data.tableName || "",
        levelNo: matrixById.data.levelNo?.toString() || "",
        roleId: matrixById.data.roleId || "",
        userId: matrixById.data.userId || "",
        isActive: matrixById.data.isActive ? "1" : "0",
      }
    : {
        tableName: "",
        levelNo: "",
        roleId: "",
        userId: "",
        isActive: "1",
      };

  if (isEditMode && isMatrixLoading) {
    return (
      <PageWrapper>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-sm text-gray-500">
            {t("workflow.matrix.create.loading")}
          </p>
        </div>
      </PageWrapper>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <PageWrapper>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/dataApprovalMatrixMaster"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
            {t("common.back")}
          </Link>
        </div>

        {/* Card */}
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode
                ? t("workflow.matrix.create.updateTitle")
                : t("workflow.matrix.create.createTitle")}
            </CardTitle>

            <CardDescription>
              {t("workflow.matrix.create.description")}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-0">
            <FormMaster
              ref={formRef}
              fields={formFields}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button
                    type="button"
                    variant="dangerOutline"
                    onClick={() => formRef.current?.reset()}
                    disabled={isMatrixCreating || isMatrixUpdating}
                  >
                    {t("common.reset")}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      router.push("/dashboard/dataApprovalMatrixMaster")
                    }
                    disabled={isMatrixCreating || isMatrixUpdating}
                  >
                    {t("common.cancel")}
                  </Button>

                  <Button
                    type="submit"
                    variant="danger"
                    disabled={isMatrixCreating || isMatrixUpdating}
                  >
                    {isMatrixCreating || isMatrixUpdating
                      ? t("common.saving")
                      : isEditMode
                      ? t("workflow.matrix.create.updateButton")
                      : t("workflow.matrix.create.saveButton")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default Page;
