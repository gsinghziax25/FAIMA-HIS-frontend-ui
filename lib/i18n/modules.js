// One entry per module. Each module owns exactly one JSON file per language under
// locales/<module>/ — including its own "common" section — so a module can be
// translated, reviewed and shipped independently. There is deliberately no global
// "common" dictionary: shared UI components (DataTable, FormMaster, dialogs,
// Navbar, sidebar) form the "shell" module because they belong to no one module.
//
// To add a module: create locales/<module>/en.json + ar.json and register it here.
// `npm run i18n:check` fails if the two files drift apart.
export const MODULE_LOADERS = {
  shell: {
    en: () => import("@/locales/shell/en.json"),
    ar: () => import("@/locales/shell/ar.json"),
  },
  patient: {
    en: () => import("@/locales/patient/en.json"),
    ar: () => import("@/locales/patient/ar.json"),
  },
  appointment: {
    en: () => import("@/locales/appointment/en.json"),
    ar: () => import("@/locales/appointment/ar.json"),
  },
  opd: {
    en: () => import("@/locales/opd/en.json"),
    ar: () => import("@/locales/opd/ar.json"),
  },
  ipd: {
    en: () => import("@/locales/ipd/en.json"),
    ar: () => import("@/locales/ipd/ar.json"),
  },
  ed: {
    en: () => import("@/locales/ed/en.json"),
    ar: () => import("@/locales/ed/ar.json"),
  },
  lab: {
    en: () => import("@/locales/lab/en.json"),
    ar: () => import("@/locales/lab/ar.json"),
  },
  radiology: {
    en: () => import("@/locales/radiology/en.json"),
    ar: () => import("@/locales/radiology/ar.json"),
  },
  ot: {
    en: () => import("@/locales/ot/en.json"),
    ar: () => import("@/locales/ot/ar.json"),
  },
  mrd: {
    en: () => import("@/locales/mrd/en.json"),
    ar: () => import("@/locales/mrd/ar.json"),
  },
  chart: {
    en: () => import("@/locales/chart/en.json"),
    ar: () => import("@/locales/chart/ar.json"),
  },
  geo: {
    en: () => import("@/locales/geo/en.json"),
    ar: () => import("@/locales/geo/ar.json"),
  },
  org: {
    en: () => import("@/locales/org/en.json"),
    ar: () => import("@/locales/org/ar.json"),
  },
  provider: {
    en: () => import("@/locales/provider/en.json"),
    ar: () => import("@/locales/provider/ar.json"),
  },
  service: {
    en: () => import("@/locales/service/en.json"),
    ar: () => import("@/locales/service/ar.json"),
  },
  access: {
    en: () => import("@/locales/access/en.json"),
    ar: () => import("@/locales/access/ar.json"),
  },
  invoicing: {
    en: () => import("@/locales/invoicing/en.json"),
    ar: () => import("@/locales/invoicing/ar.json"),
  },
  clinical: {
    en: () => import("@/locales/clinical/en.json"),
    ar: () => import("@/locales/clinical/ar.json"),
  },
  inventory: {
    en: () => import("@/locales/inventory/en.json"),
    ar: () => import("@/locales/inventory/ar.json"),
  },
  finance: {
    en: () => import("@/locales/finance/en.json"),
    ar: () => import("@/locales/finance/ar.json"),
  },
  stock: {
    en: () => import("@/locales/stock/en.json"),
    ar: () => import("@/locales/stock/ar.json"),
  },
  billing: {
    en: () => import("@/locales/billing/en.json"),
    ar: () => import("@/locales/billing/ar.json"),
  },
  public: {
    en: () => import("@/locales/public/en.json"),
    ar: () => import("@/locales/public/ar.json"),
  },
  crm: {
    en: () => import("@/locales/crm/en.json"),
    ar: () => import("@/locales/crm/ar.json"),
  },
  dashboard: {
    en: () => import("@/locales/dashboard/en.json"),
    ar: () => import("@/locales/dashboard/ar.json"),
  },
};
