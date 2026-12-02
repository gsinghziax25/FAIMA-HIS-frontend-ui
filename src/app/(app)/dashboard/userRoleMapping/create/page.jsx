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
import React, { useRef, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useSearchParams } from "next/navigation";
import {
  useUsrRolesMappingPostMutation,
  useUsrRolesMappingPUTMutation,
  useListAllUsersQuery,
} from "@/features/api/rolesApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useUserList } from "@/hooks/useUserList";
import { useRoleList } from "@/hooks/useRoleList";
import { useT } from "@/lib/i18n/useT";

const RoleMappingCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");
  const roleId = searchParams.get("roleId");

  const isEditMode = Boolean(userId && roleId);

  const {
    data: allMappingsData,
    isLoading: isAllMappingsLoading,
    isFetching: isAllMappingsFetching,
    refetch: refetchAllMappings,
  } = useListAllUsersQuery(undefined, { skip: !isEditMode });
  const [mappingPost] = useUsrRolesMappingPostMutation();
  const [mappingPUT] = useUsrRolesMappingPUTMutation();

  const loadUsersOptions = useUserList();
  const loadRolesOptions = useRoleList();

  const mappingByIdData = useMemo(() => {
    const data = allMappingsData?.data ?? allMappingsData;

    if (Array.isArray(data)) {
      return data.find(
        (item) =>
          String(item.userId) === String(userId) &&
          String(item.roleId) === String(roleId)
      );
    }

    return data?.userId && data?.roleId ? data : null;
  }, [allMappingsData, userId, roleId]);

  useEffect(() => {
    const isLoading = isAllMappingsLoading || isAllMappingsFetching;

    if (isEditMode && isLoading) return;
    if (isEditMode && !mappingByIdData) {
      router.push("/dashboard/userRoleMapping");
    }
  }, [
    isEditMode,
    isAllMappingsLoading,
    isAllMappingsFetching,
    mappingByIdData,
    router,
  ]);

  const initialFormValues = useMemo(() => {
    if (isEditMode && mappingByIdData) {
      const isDeleted =
        mappingByIdData.isDelete ?? mappingByIdData.isDeleted ?? false;

      return {
        username: mappingByIdData.userId,
        role: mappingByIdData.roleId,
        delete: isDeleted ? "1" : "2",
        active: mappingByIdData.isActive ? "1" : "2",
      };
    }

    return { active: "1", delete: "2" };
  }, [isEditMode, mappingByIdData]);

  useEffect(() => {
    if (isEditMode && mappingByIdData?.roleId) {
      setSelectedRoleId(mappingByIdData.roleId);
    }
  }, [isEditMode, mappingByIdData]);

  const patientForm = useMemo(
    () => [
      {
        name: "username",
        label: t("userRoleMapping.form.user"),
        type: "asyncSelect",
        loadOptions: loadUsersOptions,
        placeholder: t("userRoleMapping.form.userPlaceholder"),
        getOptionValue: (p) => p.id,
        getOptionLabel: (p) => p.userName,
        defaultOptions:
          isEditMode && mappingByIdData
            ? [
                {
                  id: mappingByIdData?.userId,
                  userName: mappingByIdData?.userName,
                },
              ]
            : [],
        required: true,
        gridCols: 1,
        // options: userOptions,
        disabled: isEditMode,
      },
      {
        name: "role",
        label: t("userRoleMapping.form.role"),
        type: "asyncSelect",
        loadOptions: loadRolesOptions,
        placeholder: t("userRoleMapping.form.rolePlaceholder"),
        getOptionValue: (p) => p.id,
        getOptionLabel: (p) => p.name,
        defaultOptions:
          isEditMode && mappingByIdData
            ? [{ id: mappingByIdData?.roleId, name: mappingByIdData?.roleName }]
            : [],
        required: true,
        gridCols: 1,
        onChange: (value) => setSelectedRoleId(value),
      },
      ...(isEditMode
        ? [
            {
              name: "active",
              label: t("userRoleMapping.form.active"),
              type: "radio",
              options: [
                { label: t("userRoleMapping.status.active"), value: "1" },
                { label: t("userRoleMapping.status.inactive"), value: "2" },
              ],
              gridCols: 1,
            },
            // {
            //   name: "delete",
            //   label: "Delete",
            //   type: "radio",
            //   options: [
            //     { label: "Yes", value: "1" },
            //     { label: "No", value: "2" },
            //   ],
            //   gridCols: 1,
            // },
          ]
        : []),
    ],
    [isEditMode, mappingByIdData, loadUsersOptions, loadRolesOptions, t]
  );

  const isEditFormPending =
    isEditMode &&
    (isAllMappingsLoading || isAllMappingsFetching || !mappingByIdData);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const formValues = form3Ref.current.getValues();

    const userIds = Array.isArray(formValues.username)
      ? formValues.username
      : [formValues.username];

    try {
      if (isEditMode) {
        const previousRoleId = mappingByIdData.roleId;
        const nextRoleId = selectedRoleId || formValues.role || previousRoleId;
        const hasRoleChanged = String(nextRoleId) !== String(previousRoleId);

        const roleMappingPayload = {
          userId: userIds[0],
          ...(hasRoleChanged ? { roleId: nextRoleId } : {}),
          ...(hasRoleChanged
            ? { oldRoleId: previousRoleId }
            : { oldRoleId: previousRoleId }),

          isActive: formValues.active === "1",
          isDelete: false,
        };

        const payload = buildUpdatePayload(roleMappingPayload);

        await mappingPUT({ payload }).unwrap();
        await refetchAllMappings();
      } else {
        const promises = userIds.map((userId) => {
          const roleMappingPayload = {
            userId,
            roleId: formValues.role,
            oldRoleId: "",
            isActive: true,
            isDelete: false,
          };

          const payload = buildCreatePayload(roleMappingPayload);

          return mappingPost({ payload }).unwrap();
        });

        await Promise.all(promises);
      }

      router.push("/dashboard/userRoleMapping");
    } catch (error) {
      console.error("Error saving user role mapping:", error);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/userRoleMapping"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>

          <Link
            href="/dashboard"
            className="my-5 flex items-center gap-2 group duration-300
                            hover:text-(--primary-red)"
          >
            <GiExitDoor className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1 w-5 h-5" />
            {t("userRoleMapping.create.exit")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">User Role Mapping Form</h1> */}

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode
                  ? t("userRoleMapping.create.updateTitle")
                  : t("userRoleMapping.create.createTitle")}
              </CardTitle>

              <CardDescription>
                {t("userRoleMapping.create.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              {isEditFormPending ? (
                <div className="px-6 py-10 text-sm text-gray-500">
                  {t("userRoleMapping.create.loading")}
                </div>
              ) : (
                <FormMaster
                  key={isEditMode ? mappingByIdData?.userId : form3Key}
                  ref={form3Ref}
                  fields={patientForm}
                  initialValues={initialFormValues}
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
                            setForm3Key((key) => key + 1);
                          }}
                        >
                          {t("common.reset")}
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          router.push("/dashboard/userRoleMapping")
                        }
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button type="submit" variant="danger">
                        {isEditMode
                          ? t("userRoleMapping.create.updateButton")
                          : t("userRoleMapping.create.saveButton")}
                      </Button>
                    </>
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default RoleMappingCreatePage;
