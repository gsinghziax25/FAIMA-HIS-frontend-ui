"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";

import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  useCreateDepartmentMutation,
  useDepartmentByIdQuery,
  useUpdateDepartmentMutation,
} from "@/features/api/departmentApi";

import { useUsersQuery } from "@/features/api/usersApi";

import { handleApiSuccess } from "@/utils/apiErrorHandler";
import { handleApiError } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useUserList } from "@/hooks/useUserList";
import { useT } from "@/lib/i18n/useT";

const getDepartmentForm = (
  headDoctorOptions,
  formRef,
  departmentById,
  isEditMode,
  loadUsersOptions,
  t
) => [
  {
    name: "code",
    label: t("department.form.code"),
    type: "text",
    required: false,
    gridCols: 1,
  },
  {
    name: "name",
    label: t("department.form.name"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "headDoctorId",
    label: t("department.form.headDoctor"),
    type: "asyncSelect",
    loadOptions: loadUsersOptions,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) =>
      p.label ??
      `${p.title || ""} ${p.firstname || p.firstName || ""} ${
        p.lastname || p.lastName || ""
      }`.trim(),
    defaultOptions:
      isEditMode && departmentById
        ? [
            {
              id: departmentById.data.headDoctorId,
              label: departmentById.data.headDoctorName,
            },
          ]
        : [],
    required: true,
    gridCols: 1,
  },
  {
    name: "location",
    label: t("department.form.location"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "contactNumber",
    label: t("department.form.contactNumber"),
    type: "text",
    required: true,
    gridCols: 1,
  },
  {
    name: "email",
    label: t("department.form.email"),
    type: "email",
    required: true,
    gridCols: 1,
  },

  ...(isEditMode
    ? [
        {
          name: "isActive",
          label: t("department.form.status"),
          type: "radio",
          defaultValue: departmentById?.data?.isActive === false ? "0" : "1",
          options: [
            {
              label: t("department.status.active"),
              value: "1",
            },
            {
              label: t("department.status.inactive"),
              value: "0",
            },
          ],
          gridCols: 1,
        },
      ]
    : []),

  {
    name: "description",
    label: t("department.form.description"),
    type: "textarea",
    required: true,
    maxLength: 500,
    gridCols: 3,
  },
];

const DepartmentCreatePage = () => {
  const t = useT("org");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const formRef = useRef(null);

  const isEditMode = Boolean(id);

  const {
    data: departmentById,
    error,
    isLoading,
  } = useDepartmentByIdQuery(
    { id },
    {
      skip: !id,
    }
  );

  const { data: usersData } = useUsersQuery({
    refetchOnMountOrArgChange: true,
  });

  const [createDepartment] = useCreateDepartmentMutation();
  const [updateDepartment] = useUpdateDepartmentMutation();

  const loadUsersOptions = useUserList();

  useEffect(() => {
    if (isEditMode && error?.status === 404) {
      router.push("/dashboard/department");
    }
  }, [error, isEditMode, router]);

  useEffect(() => {
    if (isEditMode && departmentById === undefined) return;

    if (isEditMode && !departmentById) {
      router.push("/dashboard/department");
    }
  }, [departmentById, isEditMode, router]);

  const headDoctorOptions = useMemo(() => {
    return (
      usersData?.data?.map((user) => ({
        value: user.id,
        label: [user.salutation, user.firstname, user.lastname]
          .filter(Boolean)
          .join(" "),
      })) || []
    );
  }, [usersData?.data]);

  const formFields = getDepartmentForm(
    headDoctorOptions,
    formRef,
    departmentById,
    isEditMode,
    loadUsersOptions,
    t
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();

    if (!valid) return;

    const values = formRef.current?.getValues();

    const commonPayload = {
      code: values.code,
      name: values.name,
      description: values.description,
      headDoctorId: values.headDoctorId,
      location: values.location,
      contactNumber: values.contactNumber,
      email: values.email,

      isActive: values.isActive === "1",
    };

    const payload = isEditMode
      ? buildUpdatePayload({
          ...commonPayload,
          id,
        })
      : buildCreatePayload(commonPayload);

    // return;
    try {
      const response = isEditMode
        ? await updateDepartment(payload)
        : await createDepartment(payload);

      if (response?.error) {
        handleApiError(
          response.error?.data?.message ||
            response.error?.data?.title ||
            response.error?.error ||
            t("department.messages.error")
        );
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("department.messages.updated")
          : t("department.messages.created")
      );

      router.push("/dashboard/department");
    } catch (error) {
      handleApiError(
        error?.data?.message || error?.message || t("department.messages.error")
      );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/department"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 border-b border-gray-300">
          <CardTitle className="text-2xl">
            {isEditMode ? t("department.create.updateTitle") : t("department.create.createTitle")}
          </CardTitle>

          <CardDescription>{t("department.create.description")}</CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <FormMaster
            ref={formRef}
            fields={formFields}
            initialValues={
              departmentById?.data
                ? {
                    code: departmentById.data.code,
                    name: departmentById.data.name,
                    description: departmentById.data.description,
                    headDoctorId: departmentById.data.headDoctorId,
                    location: departmentById.data.location,
                    contactNumber: departmentById.data.contactNumber,
                    email: departmentById.data.email,
                    isActive: departmentById.data.isActive ? "1" : "0",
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
                  onClick={() => formRef.current?.reset()}
                >
                  {t("common.reset")}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/department")}
                >
                  {t("common.cancel")}
                </Button>

                <Button type="submit" variant="danger">
                  {isEditMode ? t("department.create.updateButton") : t("department.create.saveButton")}
                </Button>
              </>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default DepartmentCreatePage;
