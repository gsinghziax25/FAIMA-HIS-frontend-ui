"use client";

import React, { useEffect, useState, useRef } from "react";
import { useT } from "@/lib/i18n/useT";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { setUser } from "@/features/slices/authSlice";
import Link from "next/link";
import { showAlert } from "@/utils/sweetalert";
import { GoArrowLeft } from "react-icons/go";
import {
  useGetRolesQuery,
  useGetEnttiyQuery,
  useGetPageDataMutation,
  useGetCustomRolesQuery,
  useGetCustomUserRolesMappingByUserIdAndEntityIdQuery,
} from "@/features/api/authApi";
import { jwtDecode } from "jwt-decode";
import { Button } from "@/components/ui/button";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { useSelector } from "react-redux";

const RoleSelectionPage = () => {
  const t = useT("public");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedEntityId, setSelectedEntityId] = useState(null);

  const {
    accessToken: token,
    // refreshToken,
    entities,
    isAuthenticated,
  } = useSelector((state) => state.login);

  const accessToken = searchParams.get("accessToken");
  const refreshToken = searchParams.get("refreshToken");
  const accessTokenMain = accessToken ? decodeURIComponent(accessToken) : "";
  const refreshTokenMain = refreshToken ? decodeURIComponent(refreshToken) : "";

  // Decode token to get current user ID
  // const decodedToken = accessTokenMain ? jwtDecode(accessTokenMain) : null;
  // const currentUserId = decodedToken?.id || decodedToken?.userId;

  // const { data: roleData } = useGetRolesQuery({ token: accessTokenMain });
  // const { data: entyData } = useGetEnttiyQuery({ token: accessTokenMain });
  // const { data: customRoleData } = useGetCustomRolesQuery({
  //   token: accessTokenMain,
  // });
  const {
    data: userRole,
    isLoading,
    error,
  } = useGetCustomUserRolesMappingByUserIdAndEntityIdQuery(
    {
      userId: selectedUserId,
      entityId: selectedEntityId,
      token: token,
    },
    {
      skip: !selectedUserId || !selectedEntityId,
    }
  );
  const [pageData] = useGetPageDataMutation();

  // Extract allowed role IDs and entity IDs from custom roles - filter by current user
  // const userRoleMappings =
  //   customRoleData?.data?.filter((item) => item.userId === currentUserId) || [];
  // const allowedRoleIds = userRoleMappings.map((item) => item.roleId) || [];
  // const allowedEntityIds = userRoleMappings.map((item) => item.entityId) || [];

  // Filter only roles that exist in user's mappings
  // const filteredRoles =
  //   roleData?.data?.filter((role) => allowedRoleIds.includes(role.id)) || [];

  // Filter only entities that exist in user's mappings
  // const filteredEntities = entyData?.data || [];

  // Prepare dropdown values for roles
  // const selectroleData = filteredRoles
  //   .map((item) => ({
  //     value: item?.id,
  //     label: item?.name,
  //   }))
  //   .sort((a, b) => a.label.localeCompare(b.label));

  const selectroleData =
    userRole?.data?.map((item) => ({
      value: item.roleId,
      label: item.roleName,
    })) || [];

  // Prepare dropdown values for entities
  // const selectentityData = filteredEntities
  //   .map((item) => ({
  //     value: item?.id,
  //     label: item?.entityName,
  //   }))
  //   .sort((a, b) => a.label.localeCompare(b.label));

  const selectentityData =
    entities?.map((item) => ({
      value: item.entityId,
      label: item.entityName,
      entityType: item.entityType,
      userId: item.userId,
    })) || [];

  useEffect(() => {
    if (
      selectroleData.length === 1 &&
      selectedRole.value !== selectroleData[0].value
    ) {
      setSelectedRole(selectroleData[0]);
    }
  }, [selectroleData]);

  useEffect(() => {
    if (selectentityData.length === 1) {
      const entity = selectentityData[0];

      setSelectedEntity(entity);
      setSelectedUserId(entity.userId);
      setSelectedEntityId(entity.value);
    }
  }, [entities]);

  useEffect(() => {
    if (!accessTokenMain || !refreshTokenMain) {
      router.push("/login");
    }
  }, [accessTokenMain, refreshTokenMain, router]);

  const [selectedRole, setSelectedRole] = useState({
    value: "select",
    label: t("login.role.select"),
  });
  const [openRole, setOpenRole] = useState(false);
  const roleRef = useRef(null);

  const [selectedEntity, setSelectedEntity] = useState({
    value: "select",
    label: t("login.role.select"),
  });
  const [openEntity, setOpenEntity] = useState(false);
  const entityRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (roleRef.current && !roleRef.current.contains(event.target)) {
        setOpenRole(false);
      }
      if (entityRef.current && !entityRef.current.contains(event.target)) {
        setOpenEntity(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async () => {
    // Validate role
    if (selectedRole.value === "select") {
      showAlert("error", t("login.role.selectRoleError"));
      return;
    }

    // Validate entity
    if (selectedEntity.value === "select") {
      showAlert("error", t("login.role.selectEntityError"));
      return;
    }

    // Validate terms
    if (!agreeTerms) {
      showAlert("error", t("login.role.termsError"));
      return;
    }

    try {
      const payload = {
        selectedEntityId: selectedEntity?.value,
        selectedRoleId: selectedRole?.value,
      };
      const data = await pageData({ payload, token: accessTokenMain }).unwrap();
      const token = data?.data?.accessToken;
      const rawData = localStorage.getItem("lastLogin");
      const decoded = jwtDecode(token);
      const userData = {
        user: decoded,
        access: token,
        refresh: data?.data?.refreshToken,
        menus: data?.data?.menus,
        lastLoginTime: rawData,
      };
      localStorage.removeItem("lastLogin");
      dispatch(setUser({ userData }));
      const redirectTo =
        decoded?.UserType === "Admin" ? "/superAdmin" : "/dashboard";
      router.push(redirectTo);
      showAlert("success", t("login.role.loginSuccess"));
    } catch (err) {}
  };

  useEffect(() => {
    if (
      selectentityData.length === 1 &&
      selectedEntity.value !== selectentityData[0].value
    ) {
      setSelectedEntity(selectentityData[0]);
    }
  }, [selectentityData, selectedEntity.value]);

  useEffect(() => {
    if (
      selectroleData.length === 1 &&
      selectedRole.value !== selectroleData[0].value
    ) {
      setSelectedRole(selectroleData[0]);
    }
  }, [selectroleData, selectedRole.value]);

  return (
    <div className="flex flex-col lg:flex-row w-full h-screen p-3 gap-5 overflow-hidden">
      {/* LEFT IMAGE SECTION */}
      <div className="hidden xl:flex w-1/2 relative justify-start items-start rounded-2xl overflow-hidden">
        <img
          src="/images/login.png"
          alt={t("login.shared.loginImageAlt")}
          className="w-full h-full object-cover object-top"
        />
        <img
          src="/images/logo.png"
          alt={t("login.shared.logoAlt")}
          className="absolute top-3 start-3 xl:w-25 lg:w-13"
        />
      </div>

      <div className="w-full xl:w-1/2 h-full bg-white flex items-center justify-center overflow-hidden relative">
        {/* Logo for mobile */}
        <div className="xl:hidden absolute top-3 start-3 w-20">
          <img src="/images/logo.png" alt={t("login.shared.logoAlt")} />
        </div>

        {/* Language toggle */}
        <div className="absolute top-3 end-3">
          <LanguageToggleButton variant="danger" />
        </div>
        <div className="px-10 md:px-13 xl:py-5 pt-4 lg:py-8 md:py-5 w-full max-w-xl mx-auto md:mt-20 mt-30 overflow-visible pb-5">
          {" "}
          <h1
            className={`text-primary text-[18px] md:text-[25px] lg:text-[30px] xl:text-[30px] text-center font-bold mb-2`}
          >
            {t("login.role.title")}
          </h1>
          <p className="text-center pb-6">{t("login.role.subtitle")}</p>
          {/* ENTITY SELECT */}
          <div className="mb-4 text-start">
            <p className="text-base mb-1">{t("login.role.entity")}</p>
            <div className="relative" ref={entityRef}>
              <div
                className={`cursor-pointer bg-[#F5F5F5] border-[#D9D9D9] border-[1px] rounded-[7px] text-gray-800 shadow-md flex justify-between items-center
                                               py-[14px] px-[16px] ${
                                                 openEntity
                                                   ? "rounded-t-xl rounded-b-none px-5"
                                                   : "rounded px-5"
                                               }`}
                onClick={() => setOpenEntity(!openEntity)}
              >
                <span>
                  {selectedEntity?.value === "select"
                    ? t("login.role.select")
                    : selectedEntity?.label}
                </span>
                <svg
                  className={`w-5 h-5 transform transition-transform duration-200 ${
                    openEntity ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>

              {/* Dropdown */}
              {openEntity && (
                <div className="absolute w-full rounded-b-xl bg-[#101f2e] shadow-lg z-10 overflow-auto max-h-60 custom-scrollbar">
                  {selectentityData?.map((option) => (
                    <div
                      key={option.value}
                      // onClick={() => {
                      //   setSelectedEntity(option);
                      //   setOpenEntity(false);
                      // }}
                      onClick={() => {
                        setSelectedEntity(option);

                        setSelectedUserId(option.userId);
                        setSelectedEntityId(option.value);

                        setSelectedRole({
                          value: "select",
                          label: t("login.role.select"),
                        });

                        setOpenEntity(false);
                      }}
                      className={`cursor-pointer  py-[14px] px-[16px]  ${
                        selectedEntity?.value === option.value
                          ? "bg-[#101f2e] text-white font-medium"
                          : "bg-gray-300 text-gray-800"
                      } hover:bg-[#162b40] hover:text-white transition-colors`}
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* ROLE SELECT */}
          <div className="mb-6 text-start">
            <label className="block text-gray-700 mb-2 font-16">
              {t("login.role.role")}
            </label>

            <div className="relative" ref={roleRef}>
              <div
                className={`cursor-pointer bg-[#F5F5F5] border-[#D9D9D9] border-[1px] rounded-[7px] py-[14px] px-[16px] text-gray-800 shadow-md flex
                                    justify-between items-center
                                   ${
                                     openRole
                                       ? "rounded-t-xl rounded-b-none px-5"
                                       : "rounded px-5"
                                   }`}
                onClick={() => setOpenRole(!openRole)}
              >
                <span>
                  {selectedRole?.value === "select"
                    ? t("login.role.select")
                    : selectedRole?.label}
                </span>
                <svg
                  className={`w-5 h-5 transform transition-transform duration-200 ${
                    openRole ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>

              {openRole && (
                <div className="absolute w-full rounded-b-xl bg-[#101f2e] shadow-lg z-10 overflow-auto max-h-60 custom-scrollbar">
                  {selectroleData?.map((option) => (
                    <div
                      key={option.value}
                      onClick={() => {
                        setSelectedRole(option);
                        setOpenRole(false);
                      }}
                      className={`cursor-pointer  py-[14px] px-[16px]  ${
                        selectedRole?.value === option.value
                          ? "bg-[#101f2e] text-white font-medium"
                          : "bg-gray-300 text-gray-800"
                      } hover:bg-[#162b40] hover:text-white transition-colors`}
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <Button
            variant="danger"
            disabled={
              selectedRole?.value === "select" ||
              selectedEntity?.value === "select"
            }
            onClick={handleSubmit}
            className="transition duration-300 w-full disabled:hover:bg-[inherit]"
          >
            {t("login.role.signIn")}
          </Button>
          <Link
            href="/login"
            className="text-center flex mt-6 justify-center items-center hover:text-primary hover:scale-102 transition-all"
          >
            {t("login.shared.backToLogin")}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
