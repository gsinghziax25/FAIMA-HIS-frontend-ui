import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Resources are NOT bundled up front: each module's JSON pair is loaded on demand
// (see loadModule.js), so a screen only ships the dictionary of the module it uses.
if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    lng: "en",
    fallbackLng: "en",
    resources: {},
    interpolation: { escapeValue: false },
    returnNull: false,
    react: { useSuspense: false, bindI18nStore: "added" },
  });
}

export default i18n;
