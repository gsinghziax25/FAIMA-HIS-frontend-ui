"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import "./config";
import { loadModule } from "./loadModule";

// useT("patient") -> t("list.title"). Keys are JSON paths inside that module's file.
// A key missing from Arabic falls back to English, so a screen that is only partly
// translated never shows raw keys.
export function useT(ns) {
  const { t, i18n } = useTranslation(ns);

  useEffect(() => {
    loadModule(ns, i18n.language);
  }, [ns, i18n.language]);

  return t;
}
