
import Swal from 'sweetalert2';
import i18n from '@/lib/i18n/config';

const EN = {
    success: 'Success!',
    error: 'Error!',
    warning: 'Warning!',
    info: 'Info!',
    confirm: 'Are you sure?',
    cancel: 'Cancel',
    confirmAction: 'Yes, confirm!',

    deleteConfirm: 'Are you sure you want to delete this?',
    deleteConfirmText: 'This action cannot be undone!',
    deleteSuccess: 'Deleted successfully!',

    inactiveConfirm: 'Are you sure you want to inactivate this?',
    inactiveConfirmText: 'This action can be reversed later.',
    inactiveSuccess: 'Inactivated successfully!',

    activateSuccess: 'Activated successfully!',
    addSuccess: 'Added successfully!',
    invalidInput: 'Please check your input!',
    networkError: 'Network error. Please check your connection!',
    serverError: 'Server error. Please try again later!',

    activateConfirm: 'Are you sure you want to activate this user?',
    activateConfirmText: 'This action can be reversed later.',
};

// English stays here as the fallback; the Arabic strings live in locales/shell/ar.json
// under "alerts" so every language is translated in one place.
const getTranslations = () => {
  const language = localStorage.getItem('direction') === 'rtl' ? 'ar' : 'en';
  if (language === 'en') return EN;
  return Object.fromEntries(
    Object.entries(EN).map(([key, fallback]) => [
      key,
      i18n.t(`alerts.${key}`, { ns: 'shell', lng: 'ar', defaultValue: fallback }),
    ])
  );
};

export const showAlert = (type, message, options = {}) => {
  const t = getTranslations();

  const config = {
    position: 'top-end',
    toast: true,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
    ...options,
  };

  switch (type) {
    case 'success':
      return Swal.fire({
        icon: 'success',
        title: t.success,
        text: message,
        ...config,
      });

    case 'error':
      return Swal.fire({
        icon: 'error',
        title: t.error,
        text: message,
        ...config,
      });

    case 'warning':
      return Swal.fire({
        icon: 'warning',
        title: t.warning,
        text: message,
        ...config,
      });

    case 'info':
      return Swal.fire({
        icon: 'info',
        title: t.info,
        text: message,
        ...config,
      });

    case 'confirm':
      return Swal.fire({
        title: t.confirm,
        text: message,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#00788C',
        cancelButtonColor: '#6B7280',
        confirmButtonText: t.confirmAction,
        cancelButtonText: t.cancel,
        ...options,
      });

    case 'delete':
      return Swal.fire({
        title: t.deleteConfirm,
        text: t.deleteConfirmText,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6B7280',
        confirmButtonText: t.confirmAction,
        cancelButtonText: t.cancel,
        ...options,
      });

    case 'inactive':
      return Swal.fire({
        title: t.inactiveConfirm,
        text: t.inactiveConfirmText,
        icon: 'warning',
        showCancelButton: true,
        cancelButtonColor: '#6B7280',
        confirmButtonColor: '#00788C',
        confirmButtonText: t.confirmAction,
        cancelButtonText: t.cancel,
        ...options,
      });

    default:
      return Swal.fire({
        icon: 'info',
        title: t.info,
        text: message,
        ...config,
      });
  }
};

// Utility for delete confirm
export const showConfirmDelete = async (onConfirm) => {
  const result = await showAlert('delete', '');
  if (result.isConfirmed) {
    await onConfirm();
  }
};
// Utility for inactive confirm
export const showConfirmInactive = async (onConfirm) => {
  const result = await showAlert('inactive', '');
  if (result.isConfirmed) {
    await onConfirm();
  }
};
// Utility for active confirm
export const showConfirmActivate = async (onConfirm) => {
  const t = getTranslations();

  const result = await showAlert('confirm', t.activateConfirm, {
    text: t.activateConfirmText,
    icon: 'question',
    confirmButtonColor: '#00788C',
    cancelButtonColor: '#6B7280',
    confirmButtonText: t.confirmAction,
    cancelButtonText: t.cancel,
    
  });

  if (result.isConfirmed) {
    await onConfirm();
  }
};


