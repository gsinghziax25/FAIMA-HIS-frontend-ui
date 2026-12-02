import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useT } from "@/lib/i18n/useT";

const RadiologyModal = () => {
  const t = useT("opd");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    testName: "X-Ray",
    bodyPart: "Body part name",
    contrast: "No",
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
    <div className="space-y-2 text-sm">
      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.radiology.testName")}:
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
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.radiology.bodyPart")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="bodyPart"
            value={formData.bodyPart}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.bodyPart}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.radiology.contrast")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="contrast"
            value={formData.contrast}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.contrast}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.radiology.date")}:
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
        className={`${isEditing ? "py-1" : "border-b border-gray-200 pb-9 pt-2"}`}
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
      w-[120px]
      rounded-lg
       transition-none
    transform-none
      border-[#5A7CA5]
      text-[#4D6F96]
      hover:bg-[#F4F8FC]
      hover:text-[#3D628C]
      hover:border-[#4D6F96]
      shadow-none
      font-medium
      flex items-center justify-center gap-2
    "
        >
          <span className="w-4 flex justify-center">
            {!isEditing && <FiEdit className="w-4 h-4" />}
          </span>

          {isEditing ? t("common.cancel") : t("common.edit")}
        </Button>

        <Button
          variant={isEditing ? "default" : "outline"}
          size="sm"
          className={`
      h-10
      w-[120px]
      rounded-lg
      border-[#5A7CA5]
      shadow-none
      font-medium
      flex items-center justify-center gap-2
      ${
        isEditing
          ? "text-white"
          : `
            text-[#4D6F96]
            hover:bg-red-50
            hover:text-red-600
            hover:border-red-300
          `
      }
    `}
        >
          <span className="w-4 flex justify-center">
            {!isEditing && <RiDeleteBin6Line className="w-4 h-4" />}
          </span>

          {isEditing ? t("common.save") : t("common.delete")}
        </Button>
      </div>
    </div>
  );
};

export default RadiologyModal;
