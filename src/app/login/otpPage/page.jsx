"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { showAlert } from "@/utils/sweetalert";
import { Button } from "@/components/ui/button";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { Input } from "@/components/ui/input";
import { useRouter, useSearchParams } from "next/navigation";

export default function OtpPage() {
  const t = useT("public");
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(300); // 5 minutes
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const userId = searchParams.get("userId");

  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  // TIMER HANDLER
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  // OTP INPUT HANDLER
  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 6) setOtp(value);
  };

  // VERIFY OTP
  const handleVerify = async () => {
    if (otp.length !== 6) {
      showAlert("error", t("login.otp.invalid"));
      return;
    }
    setVerifying(true);
    try {
      const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const response = await fetch(
        `${BACKEND_URL}/api/PasswordRestHistory/Verify-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            email,
            otp,
          }),
        },
      );

      if (response.ok) {
        showAlert("success", t("login.otp.verified"));
      } else {
        showAlert("error", t("login.otp.invalid"));
      }
    } catch (err) {
      console.log(err);
      showAlert("error", t("login.otp.invalid"));
    } finally {
      setVerifying(false);
    }
  };

  // RESEND OTP
  const handleResend = async () => {
    setResending(true);
    try {
      const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const response = await fetch(
        `${BACKEND_URL}/api/PasswordRestHistory/Resend-Otp?email=${email}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (response.ok) {
        setOtp("");
        setTimer(300);
        showAlert("success", t("login.otp.resending"));
      } else {
        showAlert("error", t("login.shared.serverError"));
      }
    } catch (err) {
      showAlert("error", t("login.shared.serverError"));
    } finally {
      setResending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleVerify();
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

      {/* RIGHT SECTION */}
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
            {t("login.otp.title")}
          </h1>
          <p className="text-center pb-3">{t("login.otp.subtitle")}</p>

          {/* OTP Input */}
          <div className="mt-8 w-full text-start">
            <div className="mb-3">
              <label
                className="block text-gray-700 mb-2 font-semibold text-start"
              >
                {t("login.otp.otpCode")}
              </label>
              <Input
                type="text"
                value={otp}
                onChange={handleOtpChange}
                onKeyPress={handleKeyPress}
                maxLength={6}
                dir="ltr"
                className="tracking-widest text-center"
                placeholder="------"
                disabled={verifying}
              />
            </div>
          </div>

          {/* Timer / Resend */}
          <div className="mt-3 text-center font-semibold text-gray-600">
            {timer > 0 ? (
              <p>
                <bdi>{formatTime(timer)}</bdi>
              </p>
            ) : (
              <button
                onClick={handleResend}
                disabled={resending}
                className="underline text-blue-600 font-semibold disabled:opacity-50 cursor-pointer"
              >
                {resending ? t("login.otp.resending") : t("login.otp.resend")}
              </button>
            )}
          </div>

          {/* Verify button */}
          <Button
            variant="danger"
            onClick={handleVerify}
            disabled={otp.length !== 6 || verifying}
            className="w-full my-8"
          >
            {verifying ? t("login.otp.verifying") : t("login.otp.verify")}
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
