import { useEffect } from "react";
import { FiFileText } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";

const NotesSection = ({ isEditMode, notes, setNotes, patientInvoiceInfo }) => {
  const t = useT("billing");
  useEffect(() => {
    if (isEditMode && patientInvoiceInfo?.data?.remarks && !notes) {
      setNotes(patientInvoiceInfo.data.remarks);
    }
  }, [isEditMode, patientInvoiceInfo?.data?.remarks]);

  return (
    <div className="px-6 py-4">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="flex items-center justify-center w-6 h-6 rounded-md bg-(--primary-light) text-(--primary2)">
          <FiFileText className="w-3.5 h-3.5" />
        </span>
        <h3 className="text-sm font-semibold text-gray-800">
          {t("invoiceComponentsC.notes.title")}
        </h3>
      </div>

      <textarea
        name="remarks"
        value={notes || ""}
        onChange={(e) => setNotes(e.target.value)}
        className="w-full h-[120px] p-3 border text-sm rounded-md border-gray-300 bg-gray-50 resize-none focus-visible:ring-1 focus-visible:ring-(--primary2) focus-visible:border-(--primary2) focus:outline-none"
        placeholder={t("invoiceComponentsC.notes.placeholder")}
      />
    </div>
  );
};

export default NotesSection;
