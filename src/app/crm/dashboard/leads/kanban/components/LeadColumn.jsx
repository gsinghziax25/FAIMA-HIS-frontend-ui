import React from "react";
import UserCard from "./UserCard";
import { Droppable } from "@hello-pangea/dnd";

const LeadColumn = ({ id, title, count, users, color, sourceData }) => {
  return (
    <div className="bg-gray-100 rounded-2xl flex flex-col h-[70vh] min-w-[320px] max-w-[320px]">
      {/* Header */}
      <div
        style={{
          backgroundColor: color,
        }}
        className="text-white px-5 py-4 rounded-t-2xl flex justify-between items-center"
      >
        <h3 className="font-semibold text-lg">{title}</h3>

        <span className="bg-white text-red-500 w-10 h-10 flex items-center justify-center rounded-full font-semibold">
          {count}
        </span>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={id}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex-1 overflow-y-auto p-3 space-y-3 hide-scrollbar"
          >
            {users.map((user, index) => (
              <UserCard
                key={user.id}
                user={user}
                index={index}
                sourceData={sourceData}
              />
            ))}

            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* Hide Scrollbar CSS */}
      <style jsx>{`
        .hide-scrollbar {
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE and Edge */
        }

        .hide-scrollbar::-webkit-scrollbar {
          display: none; /* Chrome, Safari */
        }
      `}</style>
    </div>
  );
};

export default LeadColumn;
