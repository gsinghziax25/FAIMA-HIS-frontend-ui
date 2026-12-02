"use client";

import React, { useState } from "react";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const ForgotPassword = () => {
  const t = useT("crm");
  const [value, setValue] = useState("");
  const router = useRouter();
  const isLoading = false;

  const handleSubmit = async () => {
    if (!value) return;

    try {
      console.log("Send verification to:", value);

      // 🔹 Call your API here

      router.push("/crm/login/verify-otp");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Language Toggle */}
      <div className="absolute top-5 end-5">
        <LanguageToggleButton variant="danger" />
      </div>

      <div className="w-full max-w-xl px-8 md:px-12 py-8 text-center">
        {/* Title */}
        <h1 className="text-4xl font-bold text-gray-800 mb-3">
          {t("crmAuth.forgot.title")}
        </h1>

        <p className="text-gray-500 text-sm">{t("crmAuth.forgot.subtitle1")}</p>
        <p className="text-gray-500 mb-8 text-sm">{t("crmAuth.forgot.subtitle2")}</p>

        {/* Input Label */}
        <div className="mb-2 mt-4 text-gray-700 text-sm text-start">
          {t("crmAuth.forgot.label")}
        </div>

        {/* Input */}
        <Input
          type="text"
          placeholder={t("crmAuth.forgot.placeholder")}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="mb-6 border border-gray-200 text-start"
        />

        {/* Button */}
        <Button
          variant="danger"
          className="w-full mb-6 mt-4"
          disabled={!value || isLoading}
          onClick={handleSubmit}
        >
          {t("crmAuth.forgot.button")}
        </Button>

        {/* Back to Login */}
        <Link
          href="/crm/login"
          className="flex items-center justify-center gap-2 text-gray-500 hover:text-primary text-sm"
        >
          <ArrowLeft size={16} className="rtl:rotate-180" />
          {t("crmAuth.forgot.back")}
        </Link>

        {/* Footer */}
        <div className="absolute left-1/2 transform -translate-x-1/2 bottom-2 text-xs text-gray-400">
          {t("crmAuth.footer.copyright")}
          <br />
          {t("crmAuth.footer.links")}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;