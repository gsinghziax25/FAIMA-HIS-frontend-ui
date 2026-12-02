"use client";
import { FaRegCircleXmark } from "react-icons/fa6";
import { useT } from "@/lib/i18n/useT";

export default function Modal({
  title,
  children,
  onClose,
  modalClass = "",
  headerClass = "",
  bodyClass = "",
  bgWhite = "",
  isButtonHidden,
  hideTopBorder,
}) {
  const t = useT("shell");
  return (
    <div
      className="fixed inset-0 z-100000 flex items-end sm:items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-t-xl sm:rounded-xl w-full sm:max-w-3xl max-h-[95vh] overflow-y-auto p-4 sm:p-6 transform transition-transform duration-200 scrollbarstyle ${modalClass}`}
        onClick={(e) => e.stopPropagation()}
        style={{ margin: "0 1rem" }}
      >
        <div
          className={`
    sticky top-0 z-10
    ${bgWhite ? "" : "bg-white"}
     ${hideTopBorder ? "" : " flex items-center justify-between mb-1 pb-3 border-b "}
    ${headerClass}
  `}
        >
          <div className="text-lg font-semibold">{title}</div>

          {isButtonHidden ? null : (
            <button
              onClick={onClose}
              aria-label={t("common.close")}
              className="rounded-full hover:bg-gray-100 transition  cursor-pointer"
            >
              <FaRegCircleXmark className="w-6 h-6 text-gray-600" />
            </button>
          )}
        </div>

        <div className={`pt-3 ${bodyClass}`}>{children}</div>
      </div>
    </div>
  );
}
