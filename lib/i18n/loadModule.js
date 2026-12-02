import i18n from "./config";
import { MODULE_LOADERS } from "./modules";

const inflight = new Map();

// Loads a module's dictionary for the given language (and English, the fallback).
// Safe to call repeatedly; each (module, language) pair is fetched once.
export function loadModule(ns, lng) {
  const loaders = MODULE_LOADERS[ns];
  if (!loaders) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[i18n] Unknown module "${ns}" — register it in lib/i18n/modules.js`);
    }
    return Promise.resolve();
  }

  const langs = lng === "en" ? ["en"] : ["en", lng];
  return Promise.all(
    langs.map((l) => {
      const key = `${l}:${ns}`;
      if (!inflight.has(key)) {
        const load = loaders[l]
          ? loaders[l]()
              .then((mod) => {
                i18n.addResourceBundle(l, ns, mod.default ?? mod, true, true);
              })
              .catch((err) => {
                inflight.delete(key);
                console.error(`[i18n] Failed to load ${key}`, err);
              })
          : Promise.resolve();
        inflight.set(key, load);
      }
      return inflight.get(key);
    })
  );
}
