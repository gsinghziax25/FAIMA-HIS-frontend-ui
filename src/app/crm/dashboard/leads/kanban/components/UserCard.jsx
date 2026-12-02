"use client";

import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import { useRouter } from "next/navigation";
import { RiUserCommunityFill } from "react-icons/ri";
import { useT } from "@/lib/i18n/useT";

const UserCard = ({ user, index, sourceData }) => {
  const t = useT("crm");
  const router = useRouter();

  const leadSourceName =
    sourceData.find((src) => src.id === user.leadSourceId)?.sourceName ||
    t("leadsD.kanban.sourceOther");

  return (
    <Draggable draggableId={user.id} index={index}>
      {(provided, snapshot) => (
        <div
          onClick={() => router.push(`/crm/dashboard/leads/${user.id}`)}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-xl shadow-sm border border-gray-100 cursor-grab overflow-hidden ${
            snapshot.isDragging ? "shadow-lg" : ""
          }`}
        >
          {/* Top */}
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="font-semibold text-gray-800">{user.fullName}</p>
              <p className="text-sm text-gray-500">
                {user.leadType || t("leadsD.kanban.unknownType")}
              </p>
            </div>
            <span className="text-xs bg-red-100 text-red-500 px-2 py-1 rounded">
              {t("leadsD.kanban.score")}: <bdi>{user.leadScore}</bdi>
            </span>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100" />

          {/* Bottom */}
          <div className="flex items-center gap-2 p-4 text-sm text-gray-500">
            <RiUserCommunityFill className="text-red-500" />
            {leadSourceName || t("leadsD.kanban.notAvailable")}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default UserCard;
