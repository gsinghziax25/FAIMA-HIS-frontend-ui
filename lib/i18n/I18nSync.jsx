"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useDirection } from "@/context/DirectionContext";
import i18n from "./config";

// Keeps i18next, <html lang> and (inside the dashboards) <html dir> in step with the
// existing English/Arabic toggle (DirectionContext), so switching to Arabic flips the
// layout AND the labels together. Setting dir on <html> is what makes portals —
// dialogs, popovers, date pickers, SweetAlert — render right-to-left; before this
// only the wrapper div inside the dashboard layout carried the direction.
export default function I18nSync() {
  const { direction } = useDirection();
  const pathname = usePathname();

  useEffect(() => {
    const lng = direction === "rtl" ? "ar" : "en";
    if (i18n.language !== lng) i18n.changeLanguage(lng);
    document.documentElement.lang = lng;
  }, [direction]);

  useEffect(() => {
    // The HIS app, the CRM, the login flow and the public display pages support Arabic/RTL (the marketing site does not).
    const translated = ["/dashboard", "/crm/dashboard", "/login", "/display", "/superAdmin", "/vendor-quotation"];
    const inApp = translated.some((p) => pathname?.startsWith(p));
    document.documentElement.dir = inApp ? direction : "ltr";
  }, [direction, pathname]);

  return null;
}
