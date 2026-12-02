"use client";

import { useT } from "@/lib/i18n/useT";

// app/(auth)/layout.tsx  OR  app/login/layout.tsx

export default function CRMLoginLayout({ children }) {
  const t = useT("crm");
  return (
    <div className="flex flex-col xl:flex-row w-full h-screen p-3 gap-5 overflow-hidden">
      
      {/* LEFT IMAGE SECTION */}
      <div className="hidden xl:flex w-1/2 relative justify-start items-start rounded-2xl overflow-hidden">
        <img
          src="/images/crm-login2.png"
          alt={t("crmAuth.layout.loginImageAlt")}
          className="w-full h-full object-cover object-top"
        />
        <img
          src="/images/logo.png"
          alt={t("crmAuth.layout.logoAlt")}
          className="absolute top-3 start-3 xl:w-25 lg:w-13"
        />
      </div>

      {/* RIGHT FORM SECTION */}
      <div className="w-full xl:w-1/2 h-full bg-white flex items-center justify-center relative overflow-hidden">
        {children}
      </div>
      
    </div>
  );
}