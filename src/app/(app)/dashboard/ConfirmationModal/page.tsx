"use client";

import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";

export default function ConfirmationModal({
  title,
  description,
  confirmText,
  cancelText,
  confirmVariant = "danger",
  onConfirm,
  onClose,
  loading = false,
}) {
  const t: any = useT("dashboard");
  return (
    <Modal
      title={<h3 className="text-lg font-semibold text-white py-1">{title}</h3>}
      bgWhite="true"
      modalClass="sm:max-w-lg !p-0 overflow-hidden"
      headerClass="!bg-[#101828] !mb-0 !border-b-0 !items-center px-4 py-4 sm:px-6 [&_svg]:text-white [&_svg]:opacity-90 hover:[&_svg]:opacity-100"
      bodyClass="!p-0"
      onClose={onClose}
    >
      <div className="px-5 py-5 border-b">
        <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
      </div>

      <div className="flex gap-3 justify-center px-5 py-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          {cancelText ?? t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant={confirmVariant}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading
            ? t("ConfirmationModal.pleaseWait")
            : (confirmText ?? t("common.confirm"))}
        </Button>
      </div>
    </Modal>
  );
}
