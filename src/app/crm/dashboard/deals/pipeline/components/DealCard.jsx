import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";

const DealCard = ({ deal, index }) => {
  const t = useT("crm");
  const router = useRouter();
  const { id, dealName, amount, probability = 25, closeDate } = deal;

  return (
    <Draggable draggableId={id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => {router.push(`/crm/dashboard/deals/${id}`)}}
          className={`bg-white rounded-xl shadow-sm cursor-pointer border border-gray-100 overflow-hidden transition-shadow ${snapshot.isDragging ? "shadow-lg ring-2 ring-blue-300" : ""
            }`}
        >
          {/* Top Section */}
          <div className="p-4">
            <p className="text-gray-800 text-lg font-medium">{dealName}</p>
            <p className="text-red-600 font-semibold text-md mt-1">
              <bdi>SAR {amount?.toLocaleString()}</bdi>
            </p>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100"></div>

          {/* Bottom Section */}
          <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-500">
            <div>
              <span>{t("deals.pipeline.prob", { value: probability })}</span>
            </div>
            <div>
              <span>{closeDate}</span>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default DealCard;