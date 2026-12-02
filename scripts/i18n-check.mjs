// Fails if any module's en.json and ar.json drift apart, or a module has only one file.
// Usage: npm run i18n:check
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(process.cwd(), "locales");
// i18next plural suffixes: Arabic needs six forms, English two, so suffixed keys are
// compared by their base name instead of exact spelling.
const PLURAL = /_(zero|one|two|few|many|other)$/;

function flatten(obj, prefix = "", out = new Set()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") flatten(v, key, out);
    else out.add(key.replace(PLURAL, ""));
  }
  return out;
}

function placeholders(str) {
  return [...String(str).matchAll(/{{\s*(\w+)\s*}}/g)].map((m) => m[1]).sort().join(",");
}

function leaves(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") leaves(v, key, out);
    else out[key] = v;
  }
  return out;
}

let failed = false;
const fail = (msg) => {
  failed = true;
  console.error("✗", msg);
};

for (const mod of readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const en = join(ROOT, mod.name, "en.json");
  const ar = join(ROOT, mod.name, "ar.json");
  if (!existsSync(en) || !existsSync(ar)) {
    fail(`${mod.name}: needs both en.json and ar.json`);
    continue;
  }
  let enJson, arJson;
  try {
    enJson = JSON.parse(readFileSync(en, "utf8"));
    arJson = JSON.parse(readFileSync(ar, "utf8"));
  } catch (e) {
    fail(`${mod.name}: invalid JSON — ${e.message}`);
    continue;
  }
  const enKeys = flatten(enJson);
  const arKeys = flatten(arJson);
  for (const k of enKeys) if (!arKeys.has(k)) fail(`${mod.name}: "${k}" missing in ar.json`);
  for (const k of arKeys) if (!enKeys.has(k)) fail(`${mod.name}: "${k}" missing in en.json`);

  // The same {{placeholders}} must appear in both languages for non-plural keys.
  const enLeaves = leaves(enJson);
  const arLeaves = leaves(arJson);
  for (const [k, v] of Object.entries(enLeaves)) {
    if (PLURAL.test(k) || !(k in arLeaves)) continue;
    if (placeholders(v) !== placeholders(arLeaves[k])) {
      fail(`${mod.name}: "${k}" placeholders differ between en and ar`);
    }
  }
  if (!failed) console.log(`✓ ${mod.name}: ${enKeys.size} keys in sync`);
}

process.exit(failed ? 1 : 0);
