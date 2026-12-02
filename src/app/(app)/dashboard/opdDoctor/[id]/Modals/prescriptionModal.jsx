import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useT } from "@/lib/i18n/useT";

const PrescriptionModal = () => {
  const t = useT("opd");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    medicineName: "Medicine 1",
    dosage: "1-0-1",
    frequency: "Frequency",
    duration: "Days",
    isActive: "Yes",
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
          {t("consultView.prescription.medicineName")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="medicineName"
            value={formData.medicineName}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.medicineName}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.prescription.dosage")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="dosage"
            value={formData.dosage}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">
            <bdi>{formData.dosage}</bdi>
          </p>
        )}
      </div>

      {/* Frequency */}
      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.prescription.frequency")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="frequency"
            value={formData.frequency}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.frequency}</p>
        )}
      </div>

      {/* Duration */}
      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.prescription.duration")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.duration}</p>
        )}
      </div>

      {/* Is Active */}
      <div
        className={`${isEditing ? "py-1" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.prescription.isActive")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="isActive"
            value={formData.isActive}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.isActive}</p>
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
      <div className="flex items-center justify-center gap-3 pt-6">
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

export default PrescriptionModal;
