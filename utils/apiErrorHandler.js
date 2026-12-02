import { showAlert } from "@/utils/sweetalert";

/**
 * Universal API Error Handler for RTK Query + fetchBaseQuery
 */

/**
 * Centralized API error handler for RTK Query
 * Supports multiple error response shapes
 */
export const handleApiError = (
  response,
  fallbackEn = "Something went wrong",
  fallbackAr = "حدث خطأ ما"
) => {
  const language = localStorage.getItem("direction") === "rtl" ? "ar" : "en";

  // A plain (already translated) string is shown as-is.
  if (typeof response === "string") {
    showAlert("error", response);
    return { message: response };
  }

  // Normalize error object
  const errorData =
    response?.data || response?.error?.data || response?.error || response;

  // Extract message based on backend formats
  let message = "";
  if (errorData?.en || errorData?.ar) {
    message =
      language === "ar"
        ? errorData.ar || errorData.en
        : errorData.en || errorData.ar;
  } else if (errorData?.error?.en || errorData?.error?.ar) {
    message =
      language === "ar"
        ? errorData.error.ar || errorData.error.en
        : errorData.error.en || errorData.error.ar;
  } else {
    message =
      errorData?.detail ||
      errorData?.username ||
      errorData?.message ||
      errorData?.error?.message || // <-- your backend’s shape
      errorData?.error ||
      fallbackEn;

    if (language === "ar") {
      message = errorData?.message || errorData?.error?.message || fallbackAr;
    }
  }

  // Always fire toast
  showAlert("error", message);

  return { ...response, message };
};

/**
 * Success handler
 */
export const handleApiSuccess = (defaultMessages) => {
  const language = localStorage.getItem("direction") === "rtl" ? "ar" : "en";
  // Accepts a plain (already translated) string or the legacy { en, ar } pair.
  const message =
    typeof defaultMessages === "string"
      ? defaultMessages
      : language === "ar"
      ? defaultMessages.ar || defaultMessages.en
      : defaultMessages.en;
  showAlert("success", message);
};
