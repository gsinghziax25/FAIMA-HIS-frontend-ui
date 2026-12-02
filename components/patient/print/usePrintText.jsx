"use client";

// Print-language aware labels. A printed document must read in the language chosen for the PRINT (en | ar | both),
// not in the language of the screen the clerk is using, so both dictionaries are loaded and each label is resolved
// with an explicit language. Keys live under patient:registration.print.*
import React, { useEffect } from "react";
import { useT } from "@/lib/i18n/useT";
import { loadModule } from "@/lib/i18n/loadModule";

export function usePrintText(language = "both") {
  const t = useT("patient");

  useEffect(() => {
    // Loads English + Arabic of the patient module regardless of the UI language.
    loadModule("patient", "ar");
  }, []);

  const en = (key, opts) => t(`registration.print.${key}`, { lng: "en", ...opts });
  const ar = (key, opts) => t(`registration.print.${key}`, { lng: "ar", ...opts });

  /** Label node honouring the print language. */
  const bi = (key, opts) => {
    if (language === "en") return <span className="pp-bi pp-single"><span className="pp-en">{en(key, opts)}</span></span>;
    if (language === "ar") return <span className="pp-bi pp-single"><span className="pp-ar" dir="rtl" lang="ar">{ar(key, opts)}</span></span>;
    return (
      <span className="pp-bi">
        <span className="pp-en">{en(key, opts)}</span>
        <span className="pp-ar" dir="rtl" lang="ar">{ar(key, opts)}</span>
      </span>
    );
  };

  /** Plain string honouring the print language ("English / عربي" when both). */
  const text = (key, opts) => {
    if (language === "en") return en(key, opts);
    if (language === "ar") return ar(key, opts);
    return `${en(key, opts)} / ${ar(key, opts)}`;
  };

  return { en, ar, bi, text, language };
}
