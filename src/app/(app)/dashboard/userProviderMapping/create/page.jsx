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
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, {
  useRef,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { GoArrowLeft } from "react-icons/go";
import { useGetUserByIdQuery, useLazyUsersQuery } from "@/features/api/usersApi";
import {
  useDoctorByIdQuery,
  useLazyDoctorsQuery,
  useDoctorTypeQuery,
} from "@/features/api/doctorApi";
import { getUserMappingForm } from "../constants";
import { useSpecialityMasterByIdQuery } from "@/features/api/serviceMaster";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useDepartmentByIdQuery, useLazyGetDepartmentsListQuery } from "@/features/api/departmentApi";
import {
  useCreateProviderProfileMutation,
  useGetProviderProfileByIdQuery,
  useUpdateProviderProfileMutation,
} from "@/features/api/providerProfile";
import { useT } from "@/lib/i18n/useT";

const LIST_URL = "/dashboard/userProviderMapping";
const PAGE_SIZE = 20;
const hasNextPage = (result, page) => {
  const total = result.totalRecords ?? result.total;
  const pages = result.totalPages ?? result.total_pages;
  return result.hasNextPage ?? (pages != null
    ? page < pages
    : total != null ? page * PAGE_SIZE < total : result.data?.length === PAGE_SIZE);
};
const toTime = (v) => (v ? String(v).slice(0, 5) : ""); // "22:48:00" -> "22:48"

const UserProviderMappingCreatePage = () => {
  const t = useT("provider");
  const router = useRouter();
  const searchParams = useSearchParams();
  const providerProfileId = searchParams.get("providerProfileId");
  const isEditMode = Boolean(providerProfileId);

  const formRef = useRef(null);
  const autoFillDeptRef = useRef(false); // only auto-fill department after a user picks a provider
  const [selectedProviderType, setSelectedProviderType] = useState("");
  const [userOption, setUserOption] = useState(null);
  const [providerOption, setProviderOption] = useState(null);
  const [departmentOption, setDepartmentOption] = useState(null);

  const { data: initialData, isLoading: initialLoading } =
    useGetProviderProfileByIdQuery(providerProfileId, { skip: !isEditMode });
  const profile = initialData?.data;

  const [createProviderProfile, { isLoading: creating }] =
    useCreateProviderProfileMutation();
  const [updateProviderProfile, { isLoading: updating }] =
    useUpdateProviderProfileMutation();
  const isSaving = creating || updating;

  const { data: selectedUserData } = useGetUserByIdQuery(
    { id: profile?.userId },
    {
      skip:
        !profile?.userId || Boolean(profile?.userFullName || profile?.userName),
    }
  );
  const { data: providerType } = useDoctorTypeQuery();
  const [fetchProviders] = useLazyDoctorsQuery();
  const { data: selectedProviderData } = useDoctorByIdQuery(
    { id: profile?.providerMasterId },
    { skip: !profile?.providerMasterId }
  );
  const [fetchDepartments] = useLazyGetDepartmentsListQuery();
  const { data: savedDepartment } = useDepartmentByIdQuery(
    { id: profile?.departmentId },
    { skip: !profile?.departmentId || Boolean(profile.departmentName) }
  );
  const [fetchUsers] = useLazyUsersQuery();
  const loadUserOptions = async (search, pageNumber) => {
    const result = await fetchUsers({
      pageNumber,
      pageSize: PAGE_SIZE,
      SearchTerm: search.trim(),
    }).unwrap();
    return {
      options: (result.data ?? []).map((user) => ({ label: user.userName, value: user.id })),
      hasMore: hasNextPage(result, pageNumber),
    };
  };

  const loadProviderOptions = async (search, pageNumber) => {
    const result = await fetchProviders({
      pageNumber,
      pageSize: PAGE_SIZE,
      SearchTerm: search.trim(),
      ProviderType: selectedProviderType,
    }).unwrap();
    const options = (result.data ?? []).map((provider) => ({
      label: provider.providerName || provider.name,
      value: provider.id,
      provider,
    }));
    return { options, hasMore: hasNextPage(result, pageNumber) };
  };

  const loadDepartmentOptions = useCallback(async (search, pageNumber) => {
    const result = await fetchDepartments({ search, pageNumber, pageSize: PAGE_SIZE }).unwrap();
    return {
      options: (result.data ?? []).map((department) => ({ label: department.name, value: department.id })),
      hasMore: hasNextPage(result, pageNumber),
    };
  }, [fetchDepartments]);

  // Hydrate dependent-field state in edit mode
  useEffect(() => {
    if (!profile) return;
    setSelectedProviderType(profile.providerType || "");
  }, [profile]);

  const userOptions = useMemo(() => {
    if (userOption) return [userOption];
    const selectedUser = selectedUserData?.data;
    const savedUserName =
      profile?.userFullName || profile?.userName || selectedUser?.userName;

    return profile?.userId && savedUserName ? [{ label: savedUserName, value: profile.userId }] : [];
  }, [userOption, profile, selectedUserData]);

  const providerTypeOptions = useMemo(
    () =>
      providerType?.data
        ?.filter((p) => p.isActive)
        .map((p) => {
          const name = p.providerTypeName || p.typeName || p.name;
          return { label: name, value: name };
        }) || [],
    [providerType]
  );

  const departmentOptions = useMemo(() => {
    if (departmentOption) return [departmentOption];
    const label = profile?.departmentName || savedDepartment?.data?.name;
    return profile?.departmentId && label ? [{ label, value: profile.departmentId }] : [];
  }, [departmentOption, profile, savedDepartment]);

  const providerOptions = useMemo(() => {
    if (providerOption) return [providerOption];
    if (!selectedProviderType || selectedProviderType !== profile?.providerType) return [];
    const savedProvider = selectedProviderData?.data;
    const savedProviderId = profile?.providerMasterId;
    const savedProviderName =
      savedProvider?.providerName ||
      savedProvider?.name ||
      profile?.providerMasterName ||
      profile?.providerName;

    return savedProviderId && savedProviderName
      ? [{ label: savedProviderName, value: savedProviderId, provider: savedProvider }]
      : [];
  }, [providerOption, profile, selectedProviderData, selectedProviderType]);

  const handleProviderTypeChange = useCallback((value) => {
    setSelectedProviderType(value || "");
    setProviderOption(null);
    setDepartmentOption(null);
    autoFillDeptRef.current = false;
    formRef.current?.setValue("provider", "");
    formRef.current?.setValue("department", "");
  }, []);

  const handleProviderChange = useCallback((value, option) => {
    setProviderOption(option);
    setDepartmentOption(null);
    autoFillDeptRef.current = Boolean(value);
    formRef.current?.setValue("department", "");
  }, []);

  const handleDepartmentChange = useCallback((_, option) => {
    autoFillDeptRef.current = false;
    setDepartmentOption(option);
  }, []);

  const specializationId = providerOption?.provider?.specialization || "";

  const { currentData: speciality, isFetching: specialityFetching } =
    useSpecialityMasterByIdQuery(
      { id: specializationId },
      { skip: !specializationId }
    );

  // Auto-fill department from the provider's speciality (user-initiated only; user can still override)
  useEffect(() => {
    if (!autoFillDeptRef.current || !specializationId || specialityFetching) return;

    let cancelled = false;
    const spec = String(specializationId).toLowerCase();
    const specName = speciality?.data?.specialityName;
    const fillDepartment = async () => {
      let page = 1;
      let hasMore = true;
      while (hasMore && !cancelled && autoFillDeptRef.current) {
        const result = await loadDepartmentOptions(specName || String(specializationId), page);
        if (cancelled || !autoFillDeptRef.current) return;
        const match = result.options.find(({ label, value }) => {
          const name = String(label).toLowerCase();
          return String(value).toLowerCase() === spec || name === spec || name === specName?.toLowerCase();
        });
        if (match) {
          setDepartmentOption(match);
          formRef.current?.setValue("department", match.value);
          break;
        }
        hasMore = result.hasMore;
        page += 1;
      }
      if (!cancelled) autoFillDeptRef.current = false;
    };

    fillDepartment().catch(() => {
      if (!cancelled) autoFillDeptRef.current = false;
    });
    return () => { cancelled = true; };
  }, [providerOption, specializationId, speciality, specialityFetching, loadDepartmentOptions]);

  const userMappingForm = getUserMappingForm({
    userOptions,
    providerOptions,
    departmentOptions,
    providerTypeOptions,
    handleProviderTypeChange,
    selectedProviderType,
    loadUserOptions,
    loadProviderOptions,
    loadDepartmentOptions,
    t,
    handleProviderChange,
    setUserOption,
    handleDepartmentChange,
  });

  const initialValues = useMemo(
    () =>
      profile
        ? {
            code: profile.userId,
            providerType: profile.providerType,
            provider: profile.providerMasterId,
            department: profile.departmentId,
            consultationFee: profile.consultationFee,
            availablefrom: toTime(profile.availableFrom),
            availableto: toTime(profile.availableTo),
            slotDuration: String(profile.slotDurationMinutes ?? ""),
            maxpatient: profile.maxPatientsPerDay,
            "Is Available for Tele communication":
              profile.isAvailableForTeleconsultation ? "1" : "0",
          }
        : { "Is Available for Tele communication": "0" },
    [profile]
  );

  const handleSubmit = async () => {
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const v = formRef.current.getValues();
    const providerDoc = providerOptions.find((option) => String(option.value) === String(v.provider))?.provider;
    const findLabel = (opts, val) =>
      opts.find((o) => String(o.value) === String(val))?.label;

    const common = {
      userId: v.code,
      userFullName:
        findLabel(userOptions, v.code) || profile?.userFullName || "",
      providerMasterId: v.provider,
      providerMasterName:
        providerDoc?.providerName || profile?.providerMasterName || "",
      providerType: v.providerType,
      specialization:
        providerDoc?.specializationName ?? profile?.specialization ?? "",
      designation: providerDoc?.designation ?? profile?.designation ?? "",
      licenseNumber:
        providerDoc?.registrationNumber ||
        providerDoc?.licenseNumber ||
        profile?.licenseNumber ||
        "",
      departmentId: v.department,
      departmentName: findLabel(departmentOptions, v.department) || "",
      consultationFee: Number(v.consultationFee) || 0,
      availableFrom: v.availablefrom || "",
      availableTo: v.availableto || "",
      slotDurationMinutes: parseInt(v.slotDuration, 10) || 0,
      maxPatientsPerDay: parseInt(v.maxpatient, 10) || 0,
      isAvailableForTeleconsultation:
        v["Is Available for Tele communication"] === "1",
      signature: providerDoc?.signature ?? profile?.signature ?? "",
      profileImageUrl:
        providerDoc?.profileImageUrl ?? profile?.profileImageUrl ?? null,
    };

    // Spread `profile` first so server-owned fields (createdBy/On, tenantId, entityId, isActive, isDelete) are preserved
    const payload = isEditMode
      ? buildUpdatePayload({ ...profile, ...common, id: providerProfileId })
      : buildCreatePayload(common);

    try {
      const res = isEditMode
        ? await updateProviderProfile(payload)
        : await createProviderProfile(payload);

      if (res?.error) {
        handleApiError(
          res.error?.data?.title ||
            res.error?.data?.message ||
            t(
              isEditMode
                ? "userProviderMapping.messages.updateFailed"
                : "userProviderMapping.messages.createFailed"
            )
        );
        return;
      }

      handleApiSuccess(
        t(
          isEditMode
            ? "userProviderMapping.messages.updated"
            : "userProviderMapping.messages.created"
        )
      );
      router.push(LIST_URL);
    } catch (error) {
      console.error(error);
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href={LIST_URL}
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      <Card className="pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
          <CardTitle className="text-2xl">
            {isEditMode
              ? t("userProviderMapping.create.updateTitle")
              : t("userProviderMapping.create.createTitle")}
          </CardTitle>
          <CardDescription>
            {t("userProviderMapping.create.description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          {isEditMode && initialLoading ? (
            <p className="p-6">{t("common.loading")}</p>
          ) : (
            <FormMaster
              key={profile?.id ?? "create"} // remount once edit data arrives so initialValues apply
              ref={formRef}
              fields={userMappingForm}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  {!isEditMode && (
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={() => {
                        formRef.current?.reset();
                        setUserOption(null);
                        handleProviderTypeChange("");
                      }}
                    >
                      {t("common.reset")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push(LIST_URL)}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" variant="danger" disabled={isSaving}>
                    {isSaving ? t("common.saving") : t("common.save")}
                  </Button>
                </>
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProviderMappingCreatePage;
