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
import { useSearchParams } from "next/navigation";
import { useMenusByIdQuery } from "@/features/api/tenantApi";
import {
  useCreateMenuMutation,
  useShowAllMenuQuery,
  useUpdateMenuMutation,
} from "@/features/api/authApi";
import { getPatientForm } from "../constants";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

const MenuCreatePage = () => {
  const t = useT("access");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);
  const form3Ref = useRef(null);
  const [form3Key, setForm3Key] = useState(0);

  const {
    data: entityById,
    isLoading: entityLoading,
    isFetching: entityFetching,
    refetch,
  } = useMenusByIdQuery({ id }, { skip: !id });

  const { data: allMenuList } = useShowAllMenuQuery();

  const entityByIdData = entityById?.data;

  const rawData = localStorage.getItem("hisuser");
  const localoUser = JSON.parse(rawData);
  const currentUser = localoUser?.userData?.user;

  const [selectedTenant, setSelectedTenant] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);

  const [createMenu, { isLoading: isCreating }] = useCreateMenuMutation();
  const [updateMenu, { isLoading: isUpdating }] = useUpdateMenuMutation();

  const isSubmitting = isCreating || isUpdating;

  // Build dropdown options from allMenuList
  const menuOptions = useMemo(() => {
    if (!allMenuList?.data) return [];
    return allMenuList?.data
      ?.filter((m) => m.isActive === true)
      ?.map((menu) => ({
        label: menu.menuName,
        value: menu.id,
      }));
  }, [allMenuList]);
  const menusForm = getPatientForm(isEditMode, menuOptions, t);

  useEffect(() => {
    if (isEditMode && entityByIdData === undefined) return;
    if (isEditMode && entityByIdData === false) {
      router.push("/dashboard/menus");
    }
  }, [isEditMode, entityByIdData, router]);

  useEffect(() => {
    setSelectedTenant(currentUser?.tenantId);
    setSelectedEntity(currentUser?.selectedEntityId);
    setCurrentUserId(currentUser?.id);
  }, []);

  const initialValues = useMemo(() => {
    if (!isEditMode || !entityByIdData) return {};

    return {
      menuName: entityByIdData.menuName,
      menuCode: entityByIdData.menuCode,
      menuUrl: entityByIdData.menuUrl,
      displayOrder: entityByIdData.displayOrder,
      icon: entityByIdData.icon,
      parentMenuId: entityByIdData.parentMenuId,
      isActive: entityByIdData.isActive,
    };
  }, [isEditMode, entityByIdData]);

  const isFormReady =
    !isEditMode || (!entityLoading && !entityFetching && !!entityByIdData);

  const handleTab3Submit = async () => {
    const valid = await form3Ref.current?.validate();
    if (!valid) return;

    const raw = form3Ref.current.getValues();

    const commonPayload = {
      parentMenuId: raw.parentMenuId || null,
      menuName: raw.menuName,
      menuCode: raw.menuCode,
      menuUrl: raw.menuUrl,
      displayOrder: Number(raw.displayOrder),
      icon: raw.icon,
      isActive: raw.isActive === "true" || raw.isActive === true,
      isDelete: false,
    };

    try {
      if (isEditMode) {
        const payload = buildUpdatePayload({
          ...commonPayload,
          menuId: entityByIdData?.menuId,
          isDelete: entityByIdData?.isDelete ?? false,
          tenantId: selectedTenant,
          entityId: selectedEntity,
          modifyBy: currentUserId,
        });

        await updateMenu(payload).unwrap();
        refetch();
        router.push("/dashboard/menus");
      } else {
        const payload = buildCreatePayload({
          ...commonPayload,
          tenantId: selectedTenant,
          entityId: selectedEntity,
          createdBy: currentUserId,
        });

        await createMenu(payload).unwrap();
        router.push("/dashboard/menus");
        refetch();
      }
    } catch (err) {
      console.error("Submission error:", err);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex gap-3 justify-between items-center">
          <Link
            href="/dashboard/menus"
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </Link>
        </div>
        {/* <h1 className="text-2xl font-bold mb-6">Menu Form</h1> */}

        <div className="border-0 pt-0">
          <Card className="pt-0">
            <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
              <CardTitle className="text-2xl">
                {isEditMode ? t("menus.create.updateTitle") : t("menus.create.createTitle")}
              </CardTitle>
              <CardDescription>{t("menus.create.description")}</CardDescription>
            </CardHeader>

            <CardContent className="px-0">
              {!isFormReady ? (
                <div className="p-6 text-center text-muted-foreground">
                  {t("common.loading")}
                </div>
              ) : (
                <FormMaster
                  key={isEditMode ? `edit-${id}` : `create-${form3Key}`}
                  ref={form3Ref}
                  fields={menusForm}
                  initialValues={initialValues}
                  onSubmit={handleTab3Submit}
                  title=""
                  actions={
                    <>
                      <Button
                        type="button"
                        variant="dangerOutline"
                        onClick={() => form3Ref.current?.reset()}
                        disabled={isSubmitting}
                      >
                        {t("common.reset")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push("/dashboard/menus")}
                        disabled={isSubmitting}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button
                        type="submit"
                        variant="danger"
                        disabled={isSubmitting}
                      >
                        {isEditMode ? t("menus.create.updateButton") : t("menus.create.saveButton")}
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

export default MenuCreatePage;
