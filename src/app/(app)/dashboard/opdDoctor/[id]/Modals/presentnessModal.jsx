import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useT } from "@/lib/i18n/useT";

const PresentnessModal = () => {
  const t = useT("opd");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    symptoms: "Symptoms 1",
    timeline: "2 days",
    isActive: "23 Dec 2000",
    description:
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
          {t("consultView.presentness.symptoms")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="symptoms"
            value={formData.symptoms}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.symptoms}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.presentness.timeline")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="timeline"
            value={formData.timeline}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.timeline}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.presentness.isActive")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="isActive"
            value={formData.isActive}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.isActive}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 pb-9 pt-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.presentness.description")}:
        </p>

        {isEditing ? (
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 leading-6 mt-2">{formData.description}</p>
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

export default PresentnessModal;
