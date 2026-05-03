export function getArabicErrorMessage(error: any): string {
  const errorMessage = error?.message || error?.toString() || "";

  // Offline
  if (
    !navigator.onLine ||
    errorMessage.includes("Offline") ||
    errorMessage.includes("offline")
  ) {
    return "لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.";
  }

  // Unauthorized / Guest
  if (errorMessage.includes("Unauthorized") || errorMessage.includes("guest")) {
    return "يجب تسجيل الدخول للقيام بهذا الإجراء";
  }

  // Identity expired / delegation
  if (
    errorMessage.includes("delegation") ||
    errorMessage.includes("expired") ||
    errorMessage.includes("identity")
  ) {
    return "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.";
  }

  // Network timeout
  if (errorMessage.includes("timeout") || errorMessage.includes("network")) {
    return "انتهت مهلة الاتصال. يرجى المحاولة مرة أخرى.";
  }

  // Backend trap
  if (errorMessage.includes("trap") || errorMessage.includes("Canister")) {
    return "حدث خطأ في الخادم. يرجى المحاولة لاحقاً.";
  }

  // Schedule/metadata errors
  if (errorMessage.includes("schedule") || errorMessage.includes("metadata")) {
    return "فشل تحديث البيانات. يرجى المحاولة لاحقاً.";
  }

  // Generic
  return "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.";
}
