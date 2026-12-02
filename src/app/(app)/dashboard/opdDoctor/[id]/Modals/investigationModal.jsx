import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useT } from "@/lib/i18n/useT";

const InvestigationModal = () => {
  const t = useT("opd");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    testName: "Test 1",
    priority: "Urgent",
    sampleType: "Sample type",
    date: "23 Dec 2025",
    notes:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="space-y-1 text-sm">
      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.investigation.testName")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="testName"
            value={formData.testName}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.testName}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.investigation.priority")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.priority}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.investigation.sampleType")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="sampleType"
            value={formData.sampleType}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.sampleType}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.investigation.date")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.date}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 pb-9 pt-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("common.notes")}:
        </p>

        {isEditing ? (
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 leading-6 mt-2">{formData.notes}</p>
        )}
      </div>

      {/* Footer Buttons */}
      <div className="flex items-center justify-center gap-3 pt-7">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEditing(!isEditing)}
          className="
            h-10
            px-5
            rounded-lg
            border-[#5A7CA5]
            text-[#4D6F96]
            hover:bg-[#F4F8FC]
            hover:text-[#3D628C]
            hover:border-[#4D6F96]
            shadow-none
            font-medium
            flex items-center gap-2
          "
        >
          {isEditing ? null : <FiEdit className="w-4 h-4" />}
          {isEditing ? t("common.cancel") : t("common.edit")}
        </Button>

        <Button
          variant={isEditing ? "default" : "outline"}
          size="sm"
          className={`${
            isEditing
              ? `
      h-10
      px-10
      rounded-lg
      border-[#5A7CA5]
      text-white
    `
              : `
      h-10
      px-5
      rounded-lg
      border-[#5A7CA5]
      text-[#4D6F96]
      hover:bg-red-50
      hover:text-red-600
      hover:border-red-300
      shadow-none
      font-medium
      flex items-center gap-2
    `
          }`}
        >
          {isEditing ? null : <RiDeleteBin6Line className="w-4 h-4" />}
          {isEditing ? t("common.save") : t("common.delete")}
        </Button>
      </div>
    </div>
  );
};

export default InvestigationModal;
