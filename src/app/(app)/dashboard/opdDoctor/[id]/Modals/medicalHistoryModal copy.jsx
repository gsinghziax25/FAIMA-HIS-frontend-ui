import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin6Line } from "react-icons/ri";

const MedicalHistoryModal = () => {
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    historyType: "Procedures & Surgeries",
    condition: "Normal",
    diagnosedDate: "23 Dec 2000",
    status: "Active",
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
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">History Type:</p>

        {isEditing ? (
          <input
            type="text"
            name="historyType"
            value={formData.historyType}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-3">{formData.historyType}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">Condition:</p>

        {isEditing ? (
          <input
            type="text"
            name="condition"
            value={formData.condition}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-3">{formData.condition}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">Diagnosed Date:</p>

        {isEditing ? (
          <input
            type="text"
            name="diagnosedDate"
            value={formData.diagnosedDate}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 mt-3">{formData.diagnosedDate}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 py-2"}`}
      >
        <p className="font-semibold text-gray-700">Status:</p>

        {isEditing ? (
          <input
            type="text"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-green-600 font-medium mt-3">{formData.status}</p>
        )}
      </div>

      <div
        className={`${isEditing ? "py-2" : "border-b border-gray-200 pb-9 pt-2"}`}
      >
        <p className="font-semibold text-gray-700">Notes:</p>

        {isEditing ? (
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            className="mt-3 w-full border rounded-md px-3 py-2"
          />
        ) : (
          <p className="text-gray-500 leading-5 mt-3">{formData.notes}</p>
        )}
      </div>

      {/* Footer Buttons */}

      <div className="flex items-center justify-center gap-3 pt-8">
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
          {isEditing ? "Cancel" : "Edit"}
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
          {isEditing ? "Save" : "Delete"}
        </Button>
      </div>
    </div>
  );
};

export default MedicalHistoryModal;
