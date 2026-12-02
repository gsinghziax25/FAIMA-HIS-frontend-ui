"use client";

import React, { useState } from "react";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VscEye, VscEyeClosed } from "react-icons/vsc";

const Page = () => {
  const t = useT("crm");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const isLoading = false;

  const handleLogin = async () => {
    if (!username || !password) return;

    try {
      console.log("Login:", { username, password });
      if (username === "rahul" && password === "12345") {
        router.push("/crm/login/verify-otp");
      }
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Language Toggle */}
      <div className="absolute top-5 end-5">
        <LanguageToggleButton variant="danger" />
      </div>

      <div
        className="px-8 md:px-12 xl:px-14 py-8 w-full max-w-xl
                   max-h-screen overflow-y-auto scrollbar-none"
      >
        {/* Title */}
        <h1 className="text-primary text-[24px] md:text-[28px] xl:text-[30px] text-center font-bold mb-2">
          {t("crmAuth.login.welcome")}
        </h1>

        <p className="text-center text-gray-600 mb-8">
          {t("crmAuth.login.subtitle")}
        </p>

        {/* Username */}
        <div className="mb-6 text-start">
          <label className="block text-gray-700 mb-2">
            {t("crmAuth.login.username")}
          </label>

          <Input
            type="text"
            placeholder={t("crmAuth.login.usernamePlaceholder")}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={handleKeyPress}
            className="text-start"
          />
        </div>

        {/* Password */}
        <div className="mb-3 text-start">
          <label className="block text-gray-700 mb-2">
            {t("crmAuth.login.password")}
          </label>

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t("crmAuth.login.passwordPlaceholder")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyPress}
              className="text-start pe-10"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? t("crmAuth.login.hidePassword") : t("crmAuth.login.showPassword")}
              className="absolute top-1/2 -translate-y-1/2 text-lg end-3 text-gray-500 hover:text-primary"
            >
              {showPassword ?  <VscEye size={24} className="cursor-pointer" /> : <VscEyeClosed size={24} className="cursor-pointer" />}
            </button>
          </div>
        </div>

        {/* Forgot Password */}
        <div className="mb-6 text-sm text-end">
          <Link
            href="/crm/login/forget-password"
            className="text-gray-600 hover:text-primary"
          >
            {t("crmAuth.login.forgotPassword")}
          </Link>
        </div>

        {/* Submit Button */}
        <Button
          variant={"danger"}
          disabled={!username || !password || isLoading}
          onClick={handleLogin}
          className="w-full"
        >
          {isLoading ? t("crmAuth.login.signingIn") : t("crmAuth.login.signIn")}
        </Button>
      </div>
      <div className="absolute text-center left-1/2 transform -translate-x-1/2 bottom-2 text-xs text-gray-400">
        {t("crmAuth.footer.copyright")}
        <br />
        <span className="text-center">{t("crmAuth.footer.links")}</span>
      </div>
    </div>
  );
};

export default Page;