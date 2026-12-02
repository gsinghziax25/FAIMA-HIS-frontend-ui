"use client";

import React, { useEffect, useRef, useState } from "react";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { useRouter } from "next/navigation";

const VerifyOTPPage = () => {
  const t = useT("crm");
  const router = useRouter();

  const [otp, setOtp] = useState(Array(6).fill(""));
  const inputsRef = useRef([]);

  const [timeLeft, setTimeLeft] = useState(60);
  const [isExpired, setIsExpired] = useState(false);

  // ⏳ Countdown Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      setIsExpired(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      handleVerify();
    }
  };

  const handleVerify = () => {
    const finalOtp = otp.join("");
    if (finalOtp.length !== 6) return;

    console.log("OTP:", finalOtp);
    if (finalOtp === "123456") {
      router.push("/crm/dashboard");
    }
  };

  const handleResend = () => {
    setOtp(Array(6).fill(""));
    setTimeLeft(60);
    setIsExpired(false);
    inputsRef.current[0]?.focus();
  };

  const formatTime = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center ">
      {/* Language Toggle */}
      <div className="absolute top-5 end-5">
        <LanguageToggleButton variant="danger" />
      </div>

      <div className="w-full max-w-xl px-8 md:px-12 py-8 text-center">
        <h1 className="text-[28px] font-bold text-gray-800 mb-2">
          {t("crmAuth.verify.title")}
        </h1>

        <p className="text-gray-500 text-xs mb-8">
          {t("crmAuth.verify.subtitle")}
        </p>

        {/* OTP Label */}
        <div className="mb-4 text-sm text-gray-500 text-start">
          {t("crmAuth.verify.enterOtp")}
        </div>

        {/* OTP Inputs */}
        <div className="flex justify-between gap-3 mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-16 h-12 text-center text-lg border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          ))}
        </div>

        {/* Timer */}
        <div className="text-sm text-gray-500 mb-6 text-end">
          {isExpired ? t("crmAuth.verify.expired") : <bdi>{formatTime()}</bdi>}
        </div>

        {/* Verify Button */}
        <Button
          variant="danger"
          className="w-full mb-4"
          disabled={otp.join("").length !== 6}
          onClick={handleVerify}
        >
          {t("crmAuth.verify.verify")}
        </Button>

        {/* Resend */}
        <button
          onClick={handleResend}
          disabled={!isExpired}
          className={`text-sm ${
            isExpired
              ? "text-gray-700 hover:text-primary"
              : "text-gray-400 cursor-not-allowed"
          }`}
        >
          {t("crmAuth.verify.resend")}
        </button>

        {/* Footer */}
        <div className="absolute left-1/2 transform -translate-x-1/2  bottom-2 text-xs text-gray-400">
          {t("crmAuth.footer.copyright")}
          <br />
          {t("crmAuth.footer.links")}
        </div>
      </div>
    </div>
  );
};

export default VerifyOTPPage;
