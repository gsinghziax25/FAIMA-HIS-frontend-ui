"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import DealColumn from "./components/DealColumn";
import {
  useDealStagesByPipelineQuery,
  usePipelinesQuery,
} from "@/features/api/pipelineApi";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import {
  useDealsByPipelineQuery,
  useUpdateDealStageMutation,
} from "@/features/api/dealApi";
import { useAuth } from "@/hooks/useAuth";
import { DragDropContext } from "@hello-pangea/dnd";
import { useT } from "@/lib/i18n/useT";

const DealPipeline = () => {
  const t = useT("crm");
  const { user } = useAuth();

  const [selectedPipeline, setSelectedPipeline] = useState("");
  const [localDeals, setLocalDeals] = useState([]);

  const scrollRef = useRef(null);
  const animationRef = useRef(null);
  const mouseX = useRef(0);
  const isDragging = useRef(false);

  const tenantId = user?.userData?.user?.tenantId;
  const entityId = user?.userData?.user?.selectedEntityId;
  const modifiedBy = user?.userData?.user?.id;

  /* -------- get pipelines -------- */
  const { data, isLoading } = usePipelinesQuery();
  const pipelineData = data?.data || [];

  const [updateDealStage] = useUpdateDealStageMutation();

  /* -------- get deals by pipeline -------- */
  const { data: deal } = useDealsByPipelineQuery(
    { pipelineId: selectedPipeline, tenantId, entityId },
    { skip: !selectedPipeline || !tenantId || !entityId }
  );

  const dealDataByPipeline = deal?.data || [];

  /* sync server data -> local state */
  useEffect(() => {
    setLocalDeals(dealDataByPipeline);
  }, [dealDataByPipeline]);

  /* -------- auto select first pipeline -------- */
  useEffect(() => {
    if (pipelineData.length > 0 && !selectedPipeline) {
      setSelectedPipeline(pipelineData[0].id);
    }
  }, [pipelineData]);

  /* -------- group local deals by stageId -------- */
  const dealsGrouped = useMemo(() => {
    const grouped = {};
    localDeals.forEach((d) => {
      const stageId = d.dealStageId;
      if (!grouped[stageId]) grouped[stageId] = [];
      grouped[stageId].push(d);
    });
    return grouped;
  }, [localDeals]);

  /* -------- get stages by pipeline -------- */
  const { data: dealStage } = useDealStagesByPipelineQuery(
    { pipelineId: selectedPipeline },
    { skip: !selectedPipeline }
  );

  const dealStageList = dealStage?.data || [];

  /* -------- sort stages by order -------- */
  const sortedStages = useMemo(() => {
    return [...dealStageList].sort((a, b) => a.stageOrder - b.stageOrder);
  }, [dealStageList]);

  /* -------- dropdown options -------- */
  const pipelineOptions = pipelineData.map((item) => ({
    label: item.pipelineName,
    value: item.id,
  }));

  /* -------- auto-scroll helpers -------- */
  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.current = e.clientX;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const autoScroll = () => {
    if (!isDragging.current || !scrollRef.current) return;
    const container = scrollRef.current;
    const rect = container.getBoundingClientRect();
    const edge = 150;
    const speed = 18;
    if (mouseX.current > rect.right - edge) container.scrollLeft += speed;
    if (mouseX.current < rect.left + edge) container.scrollLeft -= speed;
    animationRef.current = requestAnimationFrame(autoScroll);
  };

  const handleDragStart = () => {
    isDragging.current = true;
    animationRef.current = requestAnimationFrame(autoScroll);
  };

  /* -------- drag end -------- */
  const handleDragEnd = async (result) => {
    isDragging.current = false;
    cancelAnimationFrame(animationRef.current);

    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const newStageId = destination.droppableId;

    /* optimistic update */
    const snapshot = [...localDeals];
    setLocalDeals((prev) =>
      prev.map((d) =>
        d.id === draggableId ? { ...d, dealStageId: newStageId } : d
      )
    );

    /* call API */
    try {
      await updateDealStage({ id: draggableId, newStageId, modifiedBy });
    } catch (err) {
      console.log("updateDealStage failed", err);
      setLocalDeals(snapshot); // rollback on error
    }
  };

  return (
    <DragDropContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="bg-white rounded-2xl shadow-md mt-4">
        {/* header */}
        <div className="p-5 border-b flex items-center justify-between">
          <p className="text-gray-700 text-xl">{t("deals.pipeline.title")}</p>
          <div className="w-56">
            <CustomSelect
              name="Select Pipeline"
              options={pipelineOptions}
              value={selectedPipeline}
              onChange={(val) => setSelectedPipeline(val)}
            />
          </div>
        </div>

        {/* pipeline columns */}
        <div ref={scrollRef} className="flex gap-6 overflow-x-auto p-4">
          {sortedStages.map((stage) => {
            const stageDeals = dealsGrouped[stage.id] || [];
            return (
              <DealColumn
                key={stage.id}
                id={stage.id}
                title={stage.stageName}
                color={stage.colorCode}
                probability={stage.probabilityPercentage}
                count={stageDeals.length}
                deals={stageDeals}
              />
            );
          })}
        </div>
      </div>
    </DragDropContext>
  );
};

export default DealPipeline;