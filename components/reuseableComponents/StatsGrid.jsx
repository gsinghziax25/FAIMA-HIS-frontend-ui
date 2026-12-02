import React from "react";

export default function StatsGrid({ cards }) {
  return (
    <div className="mt-10 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-xl group border border-gray-200 shadow-sm
                     hover:bg-[#152B40] transition-all duration-300
                     flex items-center p-4 sm:p-5 min-h-[100px]"
        >
          <div className="flex items-center gap-3 w-full">
            {/* Icon Container */}
            <div className="bg-[#446986] group-hover:bg-white rounded-full p-3 flex items-center justify-center">
              <card.icon className="text-white group-hover:text-(--text-hover) transition-colors duration-300 w-6 h-6" />
            </div>

            {/* Content */}
            <div className="flex flex-col justify-center">
              <p className="text-gray-500 group-hover:text-white text-xs sm:text-sm transition-colors duration-300">
                {card.title}
              </p>
              <p className="text-black font-bold mt-1 text-base sm:text-lg
                            group-hover:text-white transition-colors duration-300 whitespace-nowrap">
                {card.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
