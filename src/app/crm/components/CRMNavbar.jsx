"use client";

import React, { useEffect } from "react";
import { useDirection } from "@/context/DirectionContext";
import { SidebarTrigger } from "./Sidebar";
import { MdLanguage, MdOutlineAccessTime } from "react-icons/md";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { BiSolidLogOutCircle } from "react-icons/bi";
import { FaRegHospital } from "react-icons/fa6";
import { PiHospitalBold } from "react-icons/pi";
import { useAuth } from "@/hooks/useAuth";
import { usePathname, useRouter } from "next/navigation";
import { confirmAction, handleApiInfo } from "@/utils/alertServices";
import NotificationButton from "./NotificationButton";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

const PRIMARY_COLOR = "#152B40"; // Tailwind's blue-600
const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

export default function CRMNavbar({ title }) {
  const router = useRouter();
  const pathname = usePathname();
  const { direction, setDirection } = useDirection();
  const { isLoggedIn, user, logout } = useAuth();
  const isRtl = direction === "rtl";
  const t = useT("crm");
  const { lang } = useLocaleFormat();

  const tenantId = user?.userData?.user?.tenantId;
  const userId = user?.userData?.user?.id;

  const toggleLanguage = () => {
    setDirection(isRtl ? "ltr" : "rtl");
  };

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/login");
    }
  }, [isLoggedIn, router]);

  const handleLogout = async () => {
    const result = await confirmAction({
      titleKey: t("crmComponents.navbar.logoutConfirm"),
      textKey: t("crmComponents.navbar.logoutConfirmText"),
      icon: "question",
      confirmColor: "#ea1e21",
    });

    if (!result.isConfirmed) return;
    localStorage.removeItem("hisuser");
    handleApiInfo(t("crmComponents.navbar.logoutSuccess"));
    logout();
    router.replace("/login");
  };

  function convertUtcToLocal(utcString) {
    if (!utcString) return "";

    // Remove extra wrapping quotes if present
    utcString = utcString.replace(/^"|"$/g, "");

    // Trim to milliseconds
    utcString = utcString.replace(/\.(\d{3})\d*Z$/, ".$1Z");

    const date = new Date(utcString);
    return isNaN(date)
      ? t("common.none")
      : date.toLocaleTimeString(timeLocale(lang));
  }

  const time = convertUtcToLocal(user?.userData?.lastLoginTime);

  return (
    <header
      className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 shrink-0 "
      dir={direction}
    >
      {/* Left side: trigger + title */}
      <div className="flex items-center">
        <SidebarTrigger className="text-gray-600" />
      </div>

      {/* Right side: search, notifications, language, avatar */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Language / Direction toggle */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-red-400 hover:bg-gray-50 transition-colors duration-150 text-md font-medium text-gray-600 cursor-pointer"
          aria-label={t("crmComponents.navbar.toggleLanguage")}
        >
          <MdLanguage className="w-6 h-6 text-gray-600" />
          <span className="hidden sm:inline">{isRtl ? "English" : "عربي"}</span>
        </button>

        <div className="ms-1">
          <NotificationButton
            tenantId={tenantId}
            userId={userId}
            enabled={false}
          />
        </div>
        {/* Info Section */}
        <div className="hidden lg:flex items-center gap-3 px-2">
          <div className="w-1px h-5 bg-gray-300"></div>

          {/* Last Login */}
          <div className="flex items-center gap-2">
            <MdOutlineAccessTime className="w-5 h-5 text-red-500" />
            <div className="leading-tight">
              <p className="text-[10px] text-gray-500">
                {t("crmComponents.navbar.lastLogin")}
              </p>
              <p className="text-xs text-gray-700">
                <bdi>{time}</bdi>
              </p>
            </div>
          </div>

          <div className="w-1px h-5 bg-gray-300"></div>

          {/* Entity */}
          <div className="flex items-center gap-2">
            <FaRegHospital className="w-5 h-5 text-red-500" />
            <div className="leading-tight">
              <p className="text-[10px] text-gray-500">
                {t("crmComponents.navbar.entity")}
              </p>
              <p className="text-xs text-gray-700">
                {user?.userData?.user?.entityName}
              </p>
            </div>
          </div>

          <div className="w-px h-5 bg-gray-300"></div>

          {/* Tenant */}
          <div className="flex items-center gap-2">
            <PiHospitalBold className="w-5 h-5 text-red-500" />
            <div className="leading-tight">
              <p className="text-[10px] text-gray-500">
                {t("crmComponents.navbar.tenant")}
              </p>
              <p className="text-xs text-gray-700">
                {user?.userData?.user?.tenantName}
              </p>
            </div>
          </div>

          <div className="w-[1px] h-[20px] bg-gray-300"></div>
        </div>
        {/* User avatar */}
        <DropdownMenu dir={direction}>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-2 cursor-pointer select-none px-2 py-1 rounded-lg hover:bg-gray-100 transition">
              <div className="flex flex-col">
                <span className="text-sm text-gray-700">
                  {user?.userData?.user?.firstname}
                </span>
                <span className="text-[10px] text-gray-600">
                  {user?.userData?.user?.role}
                </span>
              </div>
              {/* Avatar */}
              <div className="relative">
                <div className="w-9 h-9 rounded-full border border-red-500  bg-gray-200 shrink-0  overflow-hidden">
                  <Image
                    src={
                      user?.profile?.avatar
                        ? `${baseUrl}${user.profile.avatar}`
                        : "/images/default-thumbnail.png"
                    }
                    alt={t("crmComponents.navbar.userAlt")}
                    width={32}
                    height={32}
                    className="object-cover"
                  />

                  {/* Status dot */}
                  <div className="absolute top-0 end-0 w-2 h-2 bg-green-500 rounded-full z-50"></div>
                </div>
              </div>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-48" align="end">
            {/* Top Profile Section */}
            <div className="text-center flex flex-col items-center justify-center py-3 border rounded-lg bg-[#446885] text-white m-1">
              <Image
                src="/images/avatar.svg"
                alt={t("crmComponents.navbar.userAlt")}
                width={40}
                height={40}
                className="rounded-full border border-white"
              />

              <DropdownMenuLabel className="mt-1">
                {user.userData?.user?.firstname || t("crmComponents.navbar.na")}{" "}
                <br />
                {t("crmComponents.navbar.role")}:{" "}
                <strong>
                  {user.userData?.user?.role || t("crmComponents.navbar.na")}
                </strong>
              </DropdownMenuLabel>
            </div>

            {/* <DropdownMenuSeparator /> */}

            {/* <DropdownMenuItem>Profile</DropdownMenuItem>
                        <DropdownMenuItem>Settings</DropdownMenuItem> */}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer data-[highlighted]:bg-[#FFD4D5] data-[highlighted]:text-red-600"
              onClick={handleLogout}
            >
              <BiSolidLogOutCircle className="w-4 h-4 me-2" />
              {t("crmComponents.navbar.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
