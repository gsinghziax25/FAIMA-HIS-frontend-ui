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
import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import {
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
} from "@/features/api/usersApi";
import { getStoredUser } from "@/utils/jwt";
import { jwtDecode } from "jwt-decode";
import { userCreationForm } from "../constants";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const UserCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const form3Ref = useRef(null);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data: usersData } = useGetUserByIdQuery({ id }, { skip: !id });
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const isEditMode = Boolean(id);
  const formFields = userCreationForm(isEditMode, t);

  const data = usersData?.data;

  useEffect(() => {
    if (isEditMode && !id) {
      router.push("/dashboard/users");
    }
  }, [isEditMode, id]);

  const isSameInitialValues = (a, b) => {
    return JSON.stringify(a) === JSON.stringify(b);
  };

  const initialFormValues = {
    title: data?.salutation?.toLowerCase() || "",
    first_name: data?.firstname || "",
    last_name: data?.lastname || "",
    email: data?.email || "",
    phonenumber: data?.phoneNumber || "",
    username: data?.userName || "",
    isActive: data?.isActive ? "1" : "0",
    isDeleted: data?.isDelete ? "1" : "0",
  };

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const formValues = form3Ref.current.getValues();

    try {
      const storedUser = getStoredUser();
      let decodedToken = null;

      if (storedUser?.userData?.access) {
        try {
          decodedToken = jwtDecode(storedUser.userData.access);
        } catch (error) {
          console.error("Error decoding token:", error);
        }
      }

      const userObj = storedUser?.userData?.user || decodedToken;
      const currentUserId =
        userObj?.id || userObj?.nameid || userObj?.sub || null;
      const entityId =
        userObj?.selectedEntityId || userObj?.SelectedEntityId || null;
      const tenantId = userObj?.tenantId || userObj?.TenantId || null;
      const currentDateTime = new Date().toISOString();

      const userData = {
        firstname: formValues.first_name,
        lastname: formValues.last_name,
        salutation: formValues.title?.toUpperCase() || formValues.title,
        userName: formValues.username,
        email: formValues.email,
        normalizedEmail: formValues.email,
        normalizedUserName: formValues.username,
        phoneNumber: String(formValues.phonenumber) || null,
        isActive: isEditMode ? formValues.isActive === "1" : true,
        isDelete: isEditMode ? formValues.isDeleted === "1" : false,
        emailConfirmed: false,
        phoneNumberConfirmed: false,
        twoFactorEnabled: false,
        lockoutEnabled: false,
        accessFailedCount: 0,
        entityId,
        tenantId,
      };

      // For create: password is required and will be sent as passwordHash below.
      // For edit: do not set passwordHash here; instead include `updatePassword`
      // in the update payload (password value or null).

      if (isEditMode) {
        const hasChanges = !isSameInitialValues(initialFormValues, formValues);

        if (!hasChanges) {
          router.push("/dashboard/users");
          return;
        }

        const { createdBy, createdOn, ...existingUserData } = data || {};
        const updatePayload = {
          ...existingUserData,
          ...userData,
          id,
          modifyBy: currentUserId,
          // modifyOn: currentDateTime,
          password: formValues.password?.trim() ? formValues.password : null,
        };

        const response = await updateUser({ id, data: updatePayload }).unwrap();

        if (response) {
          handleApiSuccess(t("users.messages.updated"));
          router.push("/dashboard/users");
        }
      } else {
        if (!formValues.password?.trim()) {
          handleApiError(t("users.messages.passwordRequired"));
          return;
        }

        const createPayload = {
          ...userData,
          passwordHash: formValues.password,
          createdBy: currentUserId,
          // createdOn: currentDateTime,
        };

        const response = await createUser(createPayload).unwrap();

        if (response) {
          handleApiSuccess(t("users.messages.created"));
          router.push("/dashboard/users");
        }
      }
    } catch (error) {
      handleApiError(
        error?.data?.title || error?.message || t("users.messages.error")
      );
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/users"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <div className="border-0 pt-0">
        <Card className="pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">
              {isEditMode
                ? t("users.create.updateTitle")
                : t("users.create.createTitle")}
            </CardTitle>
            <CardDescription>{t("users.create.description")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <FormMaster
              key={usersData?.data?.id || "create"}
              ref={form3Ref}
              fields={formFields}
              initialValues={initialFormValues}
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
                    onClick={() => router.push("/dashboard/users")}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    variant="danger"
                    disabled={isCreating || isUpdating}
                  >
                    {isCreating || isUpdating
                      ? isEditMode
                        ? t("users.create.updating")
                        : t("users.create.creating")
                      : isEditMode
                      ? t("users.create.updateButton")
                      : t("users.create.saveButton")}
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

export default UserCreatePage;
