"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
// import LeadColumn from "./components/LeadColumn";
import {
  useLeadSourcesQuery,
  useLeadsQuery,
  useLeadStatusActiveQuery,
  useUpdateLeadMutation,
} from "@/features/api/leadApi";
import { useAuth } from "@/hooks/useAuth";
import { DragDropContext } from "@hello-pangea/dnd";
import LeadColumn from "./components/LeadColumn";

const Page = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const scrollRef = useRef(null);
  const animationRef = useRef(null);
  const mouseX = useRef(0);
  const isDragging = useRef(false);

  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;

  /* -------- fetch columns -------- */
  const { data: statusData, isLoading: isLoadingColumns } =
    useLeadStatusActiveQuery(
      { tenantId, entityId },
      {
        skip: !tenantId || !entityId,
      }
    );

  const leadStatusColumn = statusData?.data || [];
  const [updateLead] = useUpdateLeadMutation();

  const { data } = useLeadSourcesQuery();
  const leadSource = data?.data || [];

  const sourceData = leadSource.map((item) => ({
    id: item.id,
    sourceName: item.sourceName,
  }));

  /* -------- fetch all leads -------- */
  const { data: leadData, isLoading: isLoadingLeads } = useLeadsQuery();

  const totalLeads = leadData?.data || [];

  useEffect(() => {
    setLeads(totalLeads);
  }, [totalLeads]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.current = e.clientX;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const autoScroll = () => {
    if (!isDragging.current || !scrollRef.current) return;
    const container = scrollRef.current;
    const rect = container.getBoundingClientRect();
    const edge = 150; // distance from edge to trigger scroll
    const speed = 18; // scroll speed

    if (mouseX.current > rect.right - edge) {
      container.scrollLeft += speed;
    }
    if (mouseX.current < rect.left + edge) {
      container.scrollLeft -= speed;
    }
    animationRef.current = requestAnimationFrame(autoScroll);
  };

  const handleDragStart = () => {
    isDragging.current = true;
    animationRef.current = requestAnimationFrame(autoScroll);
  };

  /* -------- group leads by status -------- */
  const leadsGroupedByStatus = useMemo(() => {
    const grouped = {};

    totalLeads.forEach((lead) => {
      const statusId = lead.leadStatusId;

      if (!grouped[statusId]) {
        grouped[statusId] = [];
      }

      grouped[statusId].push(lead);
    });

    return grouped;
  }, [totalLeads]);

  /* -------- sort columns -------- */
  const sortedColumns = useMemo(() => {
    return [...leadStatusColumn].sort((a, b) => a.statusOrder - b.statusOrder);
  }, [leadStatusColumn]);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    /* find moved lead */
    const movedLead = leads.find((lead) => lead.id === draggableId);

    if (!movedLead) return;
    const newStatusId = destination.droppableId;
    const statusObj = leadStatusColumn.find((s) => s.id === newStatusId);

    /* optimistic update */
    const updatedLead = {
      ...movedLead,
      leadStatusId: newStatusId,
      leadStatusName: statusObj?.statusName,
    };

    const updatedLeads = leads.map((lead) =>
      lead.id === draggableId ? updatedLead : lead
    );

    setLeads(updatedLeads);

    /* call api */
    try {
      await updateLead({
        ...updatedLead,
      });
    } catch (err) {
      console.log("update failed", err);
      setLeads(leads);
    }
  };

  const KanbanSkeleton = () => {
    return (
      <div className="flex gap-3 p-4">
        {Array.from({ length: 4 }).map((_, colIndex) => (
          <div
            key={colIndex}
            className="min-w-80 bg-gray-100 rounded-lg p-3 animate-pulse"
          >
            {/* Column Header */}
            <div className="h-5 w-32 bg-gray-300 rounded mb-4"></div>

            {/* Cards */}
            {Array.from({ length: 3 }).map((_, cardIndex) => (
              <div
                key={cardIndex}
                className="bg-white rounded-md p-3 mb-3 shadow-sm"
              >
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  return (
    <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="bg-gray-50 min-h-225">
        <div ref={scrollRef} className="flex gap-3 overflow-x-auto p-4">
          {isLoadingColumns || isLoadingLeads ? (
            <KanbanSkeleton />
          ) : (
            sortedColumns.map((column) => {
              const columnLeads = leadsGroupedByStatus[column.id] || [];

              return (
                <LeadColumn
                  key={column.id}
                  id={column.id}
                  title={column.statusName}
                  color={column.colorCode}
                  count={columnLeads.length}
                  users={columnLeads}
                  sourceData={sourceData}
                />
              );
            })
          )}
        </div>
      </div>
    </DragDropContext>
  );
};

export default Page;
