"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { showAlert } from "@/utils/sweetalert";
import { Button } from "@/components/ui/button";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

export default function ForgotPassword() {
  const t = useT("public");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSendLink = async () => {
    if (!email.trim()) {
      showAlert("error", t("login.forgot.invalidEmail"));
      return;
    }

    if (!validateEmail(email)) {
      showAlert("error", t("login.forgot.invalidEmail"));
      return;
    }

    setLoading(true);

    try {
      const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const response = await fetch(
        `${BACKEND_URL}/api/PasswordRestHistory/Send-Otp?email=${email}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        },
      );

      const data = await response.json();

      if (response.ok) {
        showAlert("success", t("login.forgot.codeSent"));
        setEmail("");
        router.push(`/login/otpPage?email=${encodeURIComponent(email)}?userId=${encodeURIComponent(data.userId)}`)
      } else if (data?.email?.[0]?.toLowerCase().includes("does not exist")) {
        showAlert("error", t("login.forgot.emailNotFound"));
      } else {
        showAlert("error", t("login.shared.serverError"));
      }
    } catch (error) {
      console.error("Network error:", error);
      showAlert("error", t("login.shared.networkError"));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendLink();
    }
  };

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

      {/* RIGHT LOGIN SECTION */}
      <div className="w-full xl:w-1/2 h-full bg-white flex items-center justify-center overflow-hidden relative">
        {/* Logo for mobile */}
        <div className="xl:hidden absolute top-3 start-3 w-20">
          <img src="/images/logo.png" alt={t("login.shared.logoAlt")} />
        </div>

        {/* Language toggle */}
        <div className="absolute top-3 end-3">
          <LanguageToggleButton variant="danger" />
        </div>
        <div
          className="px-10 md:px-13 xl:py-5 pt-4 lg:py-8 md:py-5 w-full max-w-xl mx-auto md:mt-20 mt-50
                     max-h-screen overflow-y-auto scrollbar-none pb-10"
        >
          <h1
            className={`text-primary text-[23px] md:text-[25px] lg:text-[30px] xl:text-[30px] text-center font-bold mb-2`}
          >
            {t("login.forgot.title")}
          </h1>
          <p className="text-center pb-3">{t("login.forgot.subtitle")}</p>

          {/* Email */}
          <div className="mt-8 w-full text-start">
            <div className="mb-3">
              <label
                className="block text-gray-700 mb-2 font-semibold text-start"
              >
                {t("login.forgot.email")}
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-start"
                placeholder={t("login.forgot.emailPlaceholder")}
                disabled={loading}
              />
            </div>
          </div>
          {/* Login button */}
          <Button
            variant="danger"
            onClick={handleSendLink}
            disabled={loading}
            className="w-full my-8"
          >
            {loading ? t("login.forgot.sending") : t("login.forgot.sendCode")}
          </Button>

          <Link
            href="/login"
            className="text-center flex justify-center items-center hover:text-primary hover:scale-105 transition-all"
          >
            {t("login.shared.backToLogin")}
          </Link>
        </div>
      </div>
    </div>
  );
}
