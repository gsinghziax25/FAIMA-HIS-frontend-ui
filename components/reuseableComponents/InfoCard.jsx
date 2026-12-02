"use client";
import React from "react";
import { GoArrowRight } from "react-icons/go";

const InfoCard = ({
  icon: Icon,
  title,
  value,
  arrow = false,
  iconBg = "bg-gray-200",
  iconColor = "text-(--primary-red)",
}) => {
  return (
    <div
      className={`flex items-center rounded-md hover:bg-white duration-300 hover:shadow-lg border gap-4 p-3 border-gray-200 group ${arrow ? "justify-between px-5" : ""}`}
    >
      {!arrow && (
        <div
          className={`${iconBg} rounded-full p-3 group-hover:bg-(--primary-red) duration-300`}
        >
          {Icon && (
            <Icon
              className={`w-8 h-8 ${iconColor} group-hover:text-white duration-300`}
            />
          )}
        </div>
      )}

      <div>
        <h1 className="text-lg font-medium">{title}</h1>
        <p className="text-sm text-gray-500">{value}</p>
      </div>
      <div className="">
        {arrow && (
          <div className="group-hover:bg-(--primary-red) bg-gray-200 group-hover:text-white duration-300 rounded-full p-2">
            <GoArrowRight className="w-6 h-6 text-black group-hover:text-white rtl:rotate-180" />
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoCard;
