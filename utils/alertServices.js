import Swal from "sweetalert2";

/**
 * ✅ Safe Language Getter
 */
export const getLanguage = () =>
  typeof window !== "undefined" && localStorage.getItem("direction") === "rtl"
    ? "ar"
    : "en";

/**
 * ✅ Centralized translations
 */
const t = {
  en: {
    success: "Success!",
    error: "Error!",
    warning: "Warning!",
    info: "Info!",
    confirm: "Are you sure?",
    cancel: "Cancel",
    yes: "Yes",

    deleteConfirm: "Are you sure you want to delete this?",
    deleteConfirmText: "This action cannot be undone!",

    inactiveConfirm: "Inactivate this item?",
    inactiveConfirmText: "You can activate it later.",

    activateConfirm: "Activate this user?",
    activateConfirmText: "You can deactivate later.",

    fallback: "Something went wrong",
  },
  ar: {
    success: "تم بنجاح!",
    error: "خطأ!",
    warning: "تحذير!",
    info: "معلومة!",
    confirm: "هل أنت متأكد؟",
    cancel: "إلغاء",
    yes: "نعم",

    deleteConfirm: "هل أنت متأكد أنك تريد حذف هذا؟",
    deleteConfirmText: "هذا الإجراء لا يمكن التراجع عنه!",

    inactiveConfirm: "هل تريد إلغاء التفعيل؟",
    inactiveConfirmText: "يمكنك التفعيل لاحقاً.",

    activateConfirm: "تفعيل المستخدم؟",
    activateConfirmText: "يمكنك إلغاء التفعيل لاحقاً.",

    fallback: "حدث خطأ ما",
  },
};

const permissionMessages = {
  en: {
    read: "You don't have permission to view this.",
    write: "You don't have write permission.",
    delete: "You don't have permission to delete.",
  },
  ar: {
    read: "ليس لديك صلاحية العرض.",
    write: "ليس لديك صلاحية الإضافة أو التعديل.",
    delete: "ليس لديك صلاحية الحذف.",
  },
};

/**
 * ✅ Extract message from any backend error format
 */
const extractMessage = (data) => {
  if (!data) return null;
  if (typeof data === "string") return data;

  const lang = getLanguage();

  /** 🌟 Detect nested translation object */
  if (data?.error?.en || data?.error?.ar) {
    return lang === "ar"
      ? data.error.ar || data.error.en
      : data.error.en || data.error.ar;
  }

  /** 🌟 Detect top-level translation object */
  if (data?.en || data?.ar) {
    return lang === "ar" ? data.ar || data.en : data.en || data.ar;
  }

  /** Try typical patterns */
  const fallback =
    data?.detail || data?.data?.detail || data?.message || data?.error?.message;

  if (fallback) return fallback;

  /** Handle { field: ["msg"], ... } */
  if (typeof data === "object") {
    const values = Object.values(data).flat();
    const messages = values.filter((v) => typeof v === "string");
    if (messages.length) return messages.join(" ");
  }

  return null;
};

/**
 * ✅ Generic Toast
 */
const showToast = (icon, message) => {
  const lang = getLanguage();
  return Swal.fire({
    icon,
    toast: true,
    position: "top-end",
    title: t[lang][icon] || t[lang].info,
    html: message,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener("mouseenter", Swal.stopTimer);
      toast.addEventListener("mouseleave", Swal.resumeTimer);

      if (icon === "info") {
        toast.style.backgroundColor = "#fff";
        toast.style.color = "#00788C";

        // change icon color
        const swalIcon = toast.querySelector(".swal2-info");
        if (swalIcon) swalIcon.style.color = "#00788C";
      }
    },
  });
};

/**
 * ✅ Public Toast Helpers
 */
export const showSuccess = (msg) => showToast("success", msg);
export const showError = (msg) => showToast("error", msg);
export const showWarning = (msg) => showToast("warning", msg);
export const showInfo = (msg) => showToast("info", msg);

/**
 * ✅ Confirmation Dialog Generic Function
 */
export const confirmAction = async ({
  titleKey,
  textKey,
  icon = "warning",
  confirmColor = "#ea1e21",
}) => {
  const lang = getLanguage();
  return Swal.fire({
    icon,
    //  html: titleKey,
    html: t[lang][titleKey] || titleKey,
    html: t[lang][textKey] || textKey,
    showCancelButton: true,
    confirmButtonColor: confirmColor,
    cancelButtonColor: "#6B7280",
    confirmButtonText: t[lang].yes,
    cancelButtonText: t[lang].cancel,
  });
};
/**
 * ✅ Prompt 2FA OTP input
 * @param {string} identifier - Email or phone where OTP is sent
 * @param {string} identifierType - "email" or "phone"
 * @param {number} [expiryMinutes=5] - OTP expiry in minutes
 * @returns {Promise<string|null>} - Returns the OTP entered, or null if canceled/expired
 */
export const prompt2FAOtp = async (
  identifier,
  identifierType,
  expiryMinutes = 5,
) => {
  const lang = getLanguage();

  return Swal.fire({
    title: lang === "en" ? "Enter OTP" : "أدخل رمز التحقق",
    html:
      lang === "en"
        ? `OTP is sent to ${identifierType}: <b>${identifier}</b>`
        : `تم إرسال رمز التحقق إلى ${identifierType === "email" ? "البريد الإلكتروني" : "الهاتف"}: <b>${identifier}</b>`,
    input: "text",
    inputLabel:
      lang === "en"
        ? "Enter the 6-digit OTP"
        : "أدخل رمز التحقق المكون من 6 أرقام",
    inputPlaceholder: "123456",
    showCancelButton: true,
    inputValidator: (value) => {
      if (!value || value.length !== 6 || !/^\d{6}$/.test(value)) {
        return lang === "en"
          ? "Please enter a valid 6-digit OTP"
          : "يرجى إدخال رمز تحقق صحيح مكون من 6 أرقام";
      }
    },
    timer: expiryMinutes * 60 * 1000, // default 5 minutes
    timerProgressBar: true,
  }).then((result) => result.value || null);
};

/**
 * ✅ Special Confirm Shortcuts
 */
// export const confirmDelete = async (onConfirm) => {
//     const result = await confirmAction({
//         titleKey: "deleteConfirm",
//         textKey: "deleteConfirmText",
//         confirmColor: "#ef4444",
//     });
//     if (result.isConfirmed) onConfirm();
// };
export const confirmDelete = async ({ name, onConfirm }) => {
  const lang = getLanguage();

  const result = await confirmAction({
    titleKey: "deleteConfirm",
    textKey:
      lang === "ar"
        ? `سيتم حذف <b>${name}</b> نهائياً!`
        : `You are about to delete <b>${name}</b>. This action cannot be undone!`,
    confirmColor: "#ef4444",
  });

  if (result.isConfirmed) onConfirm();
};

export const confirmInactive = async (onConfirm) => {
  const result = await confirmAction({
    titleKey: "inactiveConfirm",
    textKey: "inactiveConfirmText",
  });
  if (result.isConfirmed) onConfirm();
};

export const confirmActivate = async (onConfirm) => {
  const result = await confirmAction({
    titleKey: "activateConfirm",
    textKey: "activateConfirmText",
    icon: "question",
  });
  if (result.isConfirmed) onConfirm();
};

/**
 * ✅ UNIVERSAL API ERROR HANDLER (RTK Query Supported ✅ + Custom Messages)
 */
export const handleApiError = (error) => {
  const lang = getLanguage();

  /** 1️⃣ If error is a simple string */
  if (typeof error === "string") {
    showError(error);
    return { message: error };
  }

  /** 2️⃣ If backend sends { en, ar } */
  if (error?.en || error?.ar) {
    const msg = lang === "ar" ? error.ar || error.en : error.en || error.ar;
    showError(msg);
    return { message: msg };
  }

  /** 3️⃣ If backend sends { error: { en, ar } } */
  if (error?.error?.en || error?.error?.ar) {
    const errObj = error.error;
    const msg = lang === "ar" ? errObj.ar || errObj.en : errObj.en || errObj.ar;
    showError(msg);
    return { message: msg };
  }

  /** 4️⃣ Extract backend error text (RTK Query, Django, Laravel, Node...) */
  const backendData =
    error?.data?.detail ||
    error?.error?.data?.detail ||
    error?.detail ||
    error?.data ||
    error?.error ||
    error;

  const extractedMsg = extractMessage(backendData);
  /** ✔️ FIXED: correct fallback logic */
  let msg = extractedMsg || t[lang].fallback;

  /** 5️⃣ Status checks */
  const status = error?.status;
  const originalStatus = error?.originalStatus;

  if (originalStatus === 404) {
    msg =
      lang === "ar"
        ? "غير موجود! حاول مرة أخرى."
        : "Not Found! Please try again.";
    showError(msg);
    return { ...error, message: msg };
  }

  if (status >= 500) {
    msg =
      lang === "ar" ? "🔥 خطأ داخلي في الخادم!" : "🔥 Internal server error!";
    showError(msg);
    return { ...error, message: msg };
  }

  /** 6️⃣ Connection issues */
  const errorText =
    typeof error?.error === "string"
      ? error.error
      : typeof error?.message === "string"
        ? error.message
        : "";

  const isConnectionRefused =
    errorText.includes("ERR_CONNECTION_REFUSED") ||
    errorText.includes("Failed to fetch") ||
    status === "FETCH_ERROR";

  if (isConnectionRefused) {
    msg = lang === "ar" ? "⚠️ الخادم غير متاح!" : "⚠️ Server is unavailable!";
    showError(msg);
    return { ...error, message: msg };
  }

  /** 7️⃣ Auth errors */
  if (status === 401 || status === 403) {
    msg = lang === "ar" ? "🚫 غير مصرح بالدخول." : "🚫 Unauthorized.";
    showError(msg);
    return { ...error, message: msg };
  }

  /** 8️⃣ Generic error */
  showError(msg);
  return { ...error, message: msg };
};

/**
 * ✅ API Success Handler
 */
export const handleApiSuccess = (messages) => {
  // Accepts a plain (already translated) string or the legacy { en, ar } pair.
  if (typeof messages === "string") return showSuccess(messages);
  const { en = "Success!", ar = "تم بنجاح!" } = messages || {};
  const lang = getLanguage();
  showSuccess(lang === "ar" ? ar : en);
};

/**
 * ✅ API Info Handler (used for Logout or neutral messages)
 */
export const handleApiInfo = (messages) => {
  if (typeof messages === "string") return showInfo(messages);
  const { en = "Info!", ar = "معلومة!" } = messages || {};
  const lang = getLanguage();
  showInfo(lang === "ar" ? ar : en);
};

/**
 * Show validation error toast with bilingual support
 * Accepts either a string or { en, ar } object
 */
export const showValidationError = (message) => {
  const lang = getLanguage();
  let msg = "";

  if (
    typeof message === "object" &&
    message !== null &&
    (message.en || message.ar)
  ) {
    msg = lang === "ar" ? message.ar || message.en : message.en || message.ar;
  } else if (typeof message === "string") {
    msg = message;
  } else {
    msg = lang === "ar" ? "حدث خطأ" : "An error occurred";
  }

  showError(msg);
};



export const showPermissionDenied = (permission = "write") => {
  const lang = getLanguage();
  showWarning(permissionMessages[lang][permission] || permissionMessages[lang].write);
};
