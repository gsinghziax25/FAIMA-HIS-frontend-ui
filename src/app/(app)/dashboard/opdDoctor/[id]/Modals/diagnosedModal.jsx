import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useT } from "@/lib/i18n/useT";

const DiagnosedModal = () => {
  const t = useT("opd");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    type: "Diagnosed 1",
    isActive: "Yes",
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
          {t("consultView.diagnosed.type")}:
        </p>

        {isEditing ? (
          <input
            type="text"
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="mt-2 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-2">{formData.type}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-3"}`}
      >
        <p className="font-semibold text-gray-700">
          {t("consultView.diagnosed.isActive")}:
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

      {/* Footer Buttons */}
      <div className="flex items-center justify-center gap-3 pt-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEditing(!isEditing)}
          className={`
            h-10
            px-5
            rounded-lg
            border-[#5A7CA5]
            ${
              isEditing
                ? "bg-[#4D6F96] text-white hover:bg-[#3D628C]"
                : "text-[#4D6F96] hover:bg-[#F4F8FC] hover:text-[#3D628C]"
            }
            shadow-none
            font-medium
            flex items-center gap-2
          `}
        >
          {!isEditing && <FiEdit className="w-4 h-4" />}
          {isEditing ? t("common.cancel") : t("common.edit")}
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="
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
          "
        >
          <RiDeleteBin6Line className="w-4 h-4" />
          {t("common.delete")}
        </Button>
      </div>
    </div>
  );
};

export default DiagnosedModal;
