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
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useRolesByIdQuery,
  useRolePostMutation,
  useRolePUTMutation,
} from "@/features/api/rolesApi";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { getRoleForm } from "../constants";
import { useT } from "@/lib/i18n/useT";

const RoleCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const formRef = useRef(null);
  const [formKey, setFormKey] = useState(0);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const { data: rolesById } = useRolesByIdQuery({ id }, { skip: !id });
  const [rolePost] = useRolePostMutation();
  const [rolePUT] = useRolePUTMutation();

  const isEditMode = Boolean(id);
  const roleForm = getRoleForm(isEditMode, t);
  const rolesByIdData = rolesById?.data;

  useEffect(() => {
    if (isEditMode && rolesByIdData === undefined) return;
    if (isEditMode && !rolesByIdData) {
      router.push("/dashboard/roles");
    }
  }, [isEditMode, rolesByIdData, router]);

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const formValues = formRef.current.getValues();

    // Get entity, tenant, and user info from logged-in user's token
    const storedUser = getStoredUser();

    // Decode the access token to get user data (same as login flow)
    let decodedToken = null;
    if (storedUser?.userData?.access) {
      try {
        decodedToken = jwtDecode(storedUser.userData.access);
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }

    // The decoded token IS the user object (same as login/role page line 183)
    const userObj = storedUser?.userData?.user || decodedToken;

    // Based on your JWT claims: id, selectedEntityId, tenantId
    const currentUserId =
      userObj?.id || userObj?.nameid || userObj?.sub || null;
    const entityId =
      userObj?.selectedEntityId || userObj?.SelectedEntityId || null;
    const tenantId = userObj?.tenantId || userObj?.TenantId || null;
    const currentDateTime = new Date().toISOString();

    if (isEditMode) {
      const payload = {
        ...rolesByIdData,
        name: formValues.name,
        roleType: Number(formValues.roleType),
        normalizedName: formValues.name.toUpperCase(),
        entityId: entityId,
        tenantId: tenantId,
        modifyBy: currentUserId,
        modifyOn: currentDateTime,
        isActive: formValues.active === "1" ? true : false,
        isDeleted: formValues.delete === "1" ? true : false,
      };
      await rolePUT({ payload });
    } else {
      const payload = {
        name: formValues.name,
        roleType: Number(formValues.roleType),
        normalizedName: formValues.name.toUpperCase(),
        isActive: isEditMode ? payload.isActive === "1" : true,
        isDelete: isEditMode ? payload.isDeleted === "1" : false,
        entityId: entityId,
        tenantId: tenantId,
        createdBy: currentUserId,
        createdOn: currentDateTime,
      };
      console.log("Create payload:", payload);
      await rolePost({ payload });
    }

    router.push("/dashboard/roles");
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/roles"
            className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>

        <div className="border-0 pt-0 ">
          <Card className="pt-0">
            <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("roles.create.updateTitle") : t("roles.create.createTitle")}
              </CardTitle>

              <CardDescription>{t("roles.create.description")}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <FormMaster
                key={
                  isEditMode
                    ? `${id}-${rolesByIdData ? "loaded" : "loading"}`
                    : formKey
                }
                ref={formRef}
                fields={roleForm}
                initialValues={
                  isEditMode && rolesByIdData
                    ? {
                        name: rolesByIdData.name,
                        roleType: rolesByIdData.roleType != null ? String(rolesByIdData.roleType) : "",
                        delete: rolesByIdData.isDeleted ? "1" : "2",

                        active: rolesByIdData.isActive ? "1" : "2",
                      }
                    : { roleType: "", active: "1", delete: "2" }
                }
                onSubmit={handleSubmit}
                title=""
                actions={
                  <>
                    {!isEditMode && (
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => formRef.current?.reset()}
                      >
                        {t("common.reset")}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/dashboard/roles")}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" variant="danger">
                      {isEditMode ? t("roles.create.updateButton") : t("roles.create.saveButton")}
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

export default RoleCreatePage;
