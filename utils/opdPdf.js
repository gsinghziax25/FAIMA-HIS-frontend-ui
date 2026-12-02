import { getStoredUser } from "@/utils/jwt";

// Shared blob-fetch-and-open logic for every "print PDF" action in the app — fetches a PDF
// from the given backend host with the bearer token and opens it in a new tab, where the
// browser's viewer handles print/download. Only the base URL differs per backend/module, so
// that's a parameter here rather than each module writing its own fetch-and-open-blob helper
// (see openOpdPdf/openIpdPdf below, the per-host wrappers actual call sites use).
//
// Optional `options` ({ method, body }) lets a caller POST a JSON body (e.g. the After Visit
// Summary preview, which renders unsaved form values); omitted, it is the plain GET it always was.
export async function openPdf(path, baseUrl, options = {}) {
  const stored = getStoredUser();
  const { method = "GET", body } = options;
  const headers = {};
  if (stored?.userData?.access) {
    headers.Authorization = `Bearer ${stored.userData.access}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    throw new Error(`PDF generation failed (${response.status})`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const opened = window.open(url, "_blank");
  if (!opened) {
    // Pop-up blocked — fall back to a download link
    const link = document.createElement("a");
    link.href = url;
    link.download = "";
    link.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

// OPD workflow API (HIS.OPDAPI, NEXT_PUBLIC_BACKEND_URL4). Kept as its own named export
// (rather than inlining openPdf calls at every call site) since this is already the
// established call signature used by opdDoctor/add's prescription/discharge PDF prints.
export async function openOpdPdf(path, options) {
  return openPdf(path, process.env.NEXT_PUBLIC_BACKEND_URL4, options);
}

// IPD workflow API (HIS.IPDAPI, NEXT_PUBLIC_BACKEND_URL11) — same blob-fetch-and-open logic
// as openOpdPdf above, just pointed at the IPD backend host for ipdAdmission's discharge
// summary PDF (see page.jsx's DischargeAdmissionModal / print-summary worklist action).
export async function openIpdPdf(path) {
  return openPdf(path, process.env.NEXT_PUBLIC_BACKEND_URL11);
}
