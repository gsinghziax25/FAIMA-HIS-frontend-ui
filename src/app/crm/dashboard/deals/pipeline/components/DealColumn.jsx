import React from "react";
import DealCard from "./DealCard";
import { Droppable } from "@hello-pangea/dnd";
import { useT } from "@/lib/i18n/useT";

const DealColumn = ({
  id,
  title,
  count,
  deals,
  color = "#4E6F8B",
  probability,
}) => {
  const t = useT("crm");
  return (
    <div className="bg-gray-100 rounded-2xl flex flex-col h-[75vh] min-w-[320px] max-w-[320px]">

      {/* header */}
      <div
        className="text-white px-5 py-4 rounded-t-2xl flex justify-between items-center"
        style={{ backgroundColor: color }}
      >
        <div>
          <h3 className="font-semibold text-lg">{title}</h3>
          {probability !== undefined && (
            <p className="text-xs opacity-80">{t("deals.pipeline.probability", { value: probability })}</p>
          )}
        </div>
        <span className="bg-white text-red-500 w-10 h-10 flex items-center justify-center rounded-full font-semibold">
          {count}
        </span>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={id}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {deals.length > 0 ? (
              deals.map((deal, index) => (
                <DealCard key={deal.id} deal={deal} index={index} />
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-6">
                {t("deals.pipeline.noDeals")}
              </p>
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

    </div>
  );
};

export default DealColumn;