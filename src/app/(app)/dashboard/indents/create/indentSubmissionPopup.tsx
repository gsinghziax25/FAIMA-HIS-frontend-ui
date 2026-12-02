import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { FaRegCircleXmark } from "react-icons/fa6";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

export default function IndentSubmissionPopup({ setShowModal }) {
  const t = useT("stock");
  const router = useRouter();
  return (
    <Modal
      title=""
      bgWhite="true"
      isButtonHidden="true"
      hideTopBorder="true"
      onClose={() => {
        setShowModal((prev) => ({
          ...prev,
          isSuccessModalOpen: false,
        }));
      }}
    >
      <div className="py-2">
        {/* Header with checkmark and title */}
        <div className="flex gap-4 items-start mb-6 pb-6 border-b">
          <div className="flex-shrink-0">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-100">
              <svg
                className="w-6 h-6 text-green-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
          <div className="flex-1 pt-0">
            <h2 className="text-xl font-bold text-gray-900">
              {t("indentsB.submitPopup.title")}
            </h2>
            <p className="text-sm text-gray-600 mt-0">
              <bdi>IND-2026-0048</bdi>
            </p>
          </div>
          <button
            onClick={() => {
              setShowModal((prev) => ({
                ...prev,
                isSuccessModalOpen: false,
              }));
            }}
            className="rounded-full hover:bg-gray-100 transition  cursor-pointer"
            aria-label={t("common.close")}
          >
            <FaRegCircleXmark className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Message */}
        <p className="text-gray-700 mb-6 text-sm leading-relaxed">
          <Trans
            t={t}
            i18nKey="indentsB.submitPopup.submitted"
            values={{ indentNo: "IND-2026-0048" }}
            components={{ b: <bdi className="font-semibold" /> }}
          />{" "}
          <Trans
            t={t}
            i18nKey="indentsB.submitPopup.vendorsNotified"
            count={5}
            values={{ count: 5 }}
            components={{ b: <span className="font-semibold" /> }}
          />
        </p>

        {/* Checkmarks */}
        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-3">
            <svg
              className="w-5 h-5 text-green-600 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-gray-700 text-sm">
              {t("indentsB.submitPopup.itemsAdded", { count: 4 })}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <svg
              className="w-5 h-5 text-green-600 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-gray-700 text-sm">
              {t("indentsB.submitPopup.vendorsMapped", { count: 4 })}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <svg
              className="w-5 h-5 text-green-600 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-gray-700 text-sm">
              {t("indentsB.submitPopup.routed")}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-center pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setShowModal((prev) => ({
                ...prev,
                isSuccessModalOpen: false,
              }))
            }
          >
            {t("indentsB.submitPopup.stayHere")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              setShowModal((prev) => ({
                ...prev,
                isSuccessModalOpen: false,
              }));
              router.push("/dashboard/indents");
            }}
          >
            {t("indentsB.submitPopup.goToList")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
