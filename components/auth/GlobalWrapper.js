"use client";

import { useState, useEffect } from "react";
import { DirectionProvider } from "@/context/DirectionContext";
import I18nSync from "@/lib/i18n/I18nSync";
// import Navbar from "@/components/reuseableComponents/Navbar";
import TokenRefresh from "@/components/auth/TokenRefresh";
import AuthInitializer from "@/components/auth/AuthInitializer";
// import { useAuth } from "@/hooks/useAuth";
// import useAutoLogout from "@/hooks/useAutoLogout";
import { usePathname } from "next/navigation";

export default function GlobalWrapper({ children }) {
  // const { isLoggedIn } = useAuth();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  const isPublicVendorQuotation = pathname.startsWith("/vendor-quotation");
  // const hideHeader =
  //   pathname.startsWith("/crm/dashboard") || isPublicVendorQuotation;

  useEffect(() => {
    setMounted(true);
  }, []);
  // const autoLogout = useAutoLogout(
  //   30 * 60 * 1000, // 30 minutes inactivity
  //   2 * 60 // 2 minutes warning countdown
  // );

  if (!mounted) return null;

  return (
    <DirectionProvider>
      <I18nSync />
      {/* {isLoggedIn && !hideHeader && (
        <div className="print:hidden">
          <Navbar autoLogout={autoLogout} />
        </div>
      )} */}
      {!isPublicVendorQuotation && <TokenRefresh />}
      <AuthInitializer />
      <main>{children}</main>
    </DirectionProvider>
  );
}
