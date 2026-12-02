"use client";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { RxExit } from "react-icons/rx";
import { Button } from "@/components/ui/button";
import { GoPlus } from "react-icons/go";
import { FiEdit } from "react-icons/fi";
import { MdDeleteOutline } from "react-icons/md";
import { CiMenuKebab } from "react-icons/ci";
import { Input } from "@/components/ui/input";
import CustomSwitch from "@/components/ui/CustomSwitch";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  usePipelinesQuery,
  useCreatePipelineMutation,
  useUpdatePipelineMutation,
  useDeletePipelineMutation,
  useDealStagesByPipelineQuery,
  useCreateDealStageMutation,
  useUpdateDealStageMutation,
  useDeleteDealStageMutation,
} from "@/features/api/pipelineApi";

const getUserData = () => {
  try {
    const raw = localStorage.getItem("hisuser");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed?.userData?.user || {};
  } catch {
    return {};
  }
};

// ─── Default form states ───
const defaultPipelineForm = {
  pipelineName: "",
  pipelineType: "",
  description: "",
  isDefault: false,
  isActive: true,
};

const defaultStageForm = {
  stageName: "",
  stageCode: "",
  stageOrder: "",
  probabilityPercentage: "",
  colorCode: "#000000",
  isClosedStage: false,
  isWonStage: false,
  isActive: true,
};

const Page = () => {
  const { direction } = useDirection();
  const router = useRouter();
  const t = useT("crm");

  // ── Pipeline state ───
  const [activePipelineId, setActivePipelineId] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("create"); // 'create' | 'edit'
  const [editingPipeline, setEditingPipeline] = useState(null);
  const [pipelineForm, setPipelineForm] = useState(defaultPipelineForm);
  const [pipelineError, setPipelineError] = useState({});

  // ── Deal Stage state ──
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [stageDialogOpen, setStageDialogOpen] = useState(false);
  const [stageDialogMode, setStageDialogMode] = useState("create");
  const [editingStage, setEditingStage] = useState(null);
  const [stageForm, setStageForm] = useState(defaultStageForm);
  const [dealStageError, setDealStageError] = useState({});

  // ── API hooks ───
  const { data: pipelinesData, isLoading: pipelinesLoading } =
    usePipelinesQuery();
  const pipelines = pipelinesData?.data || [];

  const { data: stagesData, isLoading: stagesLoading } =
    useDealStagesByPipelineQuery(
      { pipelineId: activePipelineId },
      { skip: !activePipelineId }
    );
  const stages = stagesData?.data || [];

  const [createPipeline, { isLoading: creatingPipeline }] =
    useCreatePipelineMutation();
  const [updatePipeline, { isLoading: updatingPipeline }] =
    useUpdatePipelineMutation();
  const [deletePipeline] = useDeletePipelineMutation();

  const [createDealStage, { isLoading: creatingStage }] =
    useCreateDealStageMutation();
  const [updateDealStage, { isLoading: updatingStage }] =
    useUpdateDealStageMutation();
  const [deleteDealStage] = useDeleteDealStageMutation();

  // Auto-select first pipeline
  useEffect(() => {
    if (pipelines.length > 0 && !activePipelineId) {
      setActivePipelineId(pipelines[0].id);
    }
  }, [pipelines]);

  const activePipeline = pipelines.find((p) => p.id === activePipelineId);

  // ── Pagination ──
  const totalPages = Math.max(1, Math.ceil(stages.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedStages = stages.slice(startIndex, startIndex + rowsPerPage);

  // ── Handlers: Pipeline ──
  const openCreatePipeline = () => {
    setDialogMode("create");
    setEditingPipeline(null);
    setPipelineForm(defaultPipelineForm);
    setIsDialogOpen(true);
  };

  const openEditPipeline = (pipeline) => {
    setDialogMode("edit");
    setEditingPipeline(pipeline);
    setPipelineForm({
      pipelineName: pipeline.pipelineName || "",
      pipelineType: pipeline.pipelineType || "",
      description: pipeline.description || "",
      isDefault: pipeline.isDefault ?? false,
      isActive: pipeline.isActive ?? true,
    });
    setIsDialogOpen(true);
  };

  const handleSavePipeline = async () => {
    const user = getUserData();
    const now = new Date().toISOString();

    const errors = {};

    if (!pipelineForm.pipelineName.trim()) {
      errors.pipelineName = t("settingsA.pipelines.errors.pipelineName");
    }

    setPipelineError(errors);

    // ❌ Stop if error exists
    if (Object.keys(errors).length > 0) return;

    if (dialogMode === "create") {
      const payload = {
        tenantId: user.tenantId || "",
        entityId: user.selectedEntityId || "",
        pipelineName: pipelineForm.pipelineName,
        pipelineType: pipelineForm.pipelineType,
        description: pipelineForm.description,
        isDefault: pipelineForm.isDefault,
        isActive: pipelineForm.isActive,
        isDelete: false,
        createdOn: now,
        createdBy: user.id || "",
      };
      await createPipeline(payload);
    } else {
      const payload = {
        id: editingPipeline.id,
        tenantId: editingPipeline.tenantId,
        entityId: editingPipeline.entityId,
        pipelineName: pipelineForm.pipelineName,
        pipelineType: pipelineForm.pipelineType,
        description: pipelineForm.description,
        isDefault: pipelineForm.isDefault,
        isActive: pipelineForm.isActive,
        isDelete: false,
        modifyOn: now,
        modifyBy: user.id || "",
      };
      await updatePipeline(payload);
    }
    setIsDialogOpen(false);
  };

  const handleDeletePipeline = async (id) => {
    await deletePipeline({ id });
    if (activePipelineId === id) {
      const remaining = pipelines.filter((p) => p.id !== id);
      setActivePipelineId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // ── Handlers: Deal Stage ──
  const openCreateStage = () => {
    setStageDialogMode("create");
    setEditingStage(null);
    setStageForm(defaultStageForm);
    setStageDialogOpen(true);
  };

  const openEditStage = (stage) => {
    setStageDialogMode("edit");
    setEditingStage(stage);
    setStageForm({
      stageName: stage.stageName || "",
      stageCode: stage.stageCode || "",
      stageOrder: stage.stageOrder ?? "",
      probabilityPercentage: stage.probabilityPercentage ?? "",
      colorCode: stage.colorCode || "#000000",
      isClosedStage: stage.isClosedStage ?? false,
      isWonStage: stage.isWonStage ?? false,
      isActive: stage.isActive ?? true,
    });
    setStageDialogOpen(true);
  };

  const handleSaveStage = async () => {
    const user = getUserData();
    const now = new Date().toISOString();

    const errors = {};

    if (!stageForm.stageName.trim()) {
      errors.stageName = t("settingsA.pipelines.errors.stageName");
    }

    if (!stageForm.stageCode.trim()) {
      errors.stageCode = t("settingsA.pipelines.errors.stageCode");
    }

    if (!stageForm.stageOrder) {
      errors.stageOrder = t("settingsA.pipelines.errors.stageOrder");
    }

    if (
      stageForm.probabilityPercentage === "" ||
      stageForm.probabilityPercentage < 0 ||
      stageForm.probabilityPercentage > 100
    ) {
      errors.probabilityPercentage = t("settingsA.pipelines.errors.probability");
    }

    if (!stageForm.colorCode) {
      errors.colorCode = t("settingsA.pipelines.errors.color");
    }

    setDealStageError(errors);

    if (Object.keys(errors).length > 0) return;

    if (stageDialogMode === "create") {
      const payload = {
        pipelineId: activePipelineId,
        pipelineName: activePipeline?.pipelineName || "",
        stageName: stageForm.stageName,
        stageCode: stageForm.stageCode,
        stageOrder: Number(stageForm.stageOrder) || 0,
        probabilityPercentage: Number(stageForm.probabilityPercentage) || 0,
        colorCode: stageForm.colorCode,
        isClosedStage: stageForm.isClosedStage,
        isWonStage: stageForm.isWonStage,
        isActive: stageForm.isActive,
        isDelete: false,
        createdOn: now,
        createdBy: user.id || "",
      };
      await createDealStage(payload);
    } else {
      const payload = {
        id: editingStage.id,
        pipelineId: editingStage.pipelineId,
        pipelineName:
          activePipeline?.pipelineName || editingStage.pipelineName || "",
        stageName: stageForm.stageName,
        stageCode: stageForm.stageCode,
        stageOrder: Number(stageForm.stageOrder) || 0,
        probabilityPercentage: Number(stageForm.probabilityPercentage) || 0,
        colorCode: stageForm.colorCode,
        isClosedStage: stageForm.isClosedStage,
        isWonStage: stageForm.isWonStage,
        isActive: stageForm.isActive,
        isDelete: false,
        modifyOn: now,
        modifyBy: user.id || "",
      };
      await updateDealStage(payload);
    }
    setStageDialogOpen(false);
  };

  const handleDeleteStage = async (id) => {
    await deleteDealStage({ id });
  };

  // ── Stage table columns ─
  const columns = [
    {
      header: t("settingsA.pipelines.columns.stage"),
      accessor: "stageName",
      render: (row) => <div className="py-2">{row.stageName}</div>,
    },
    {
      header: t("settingsA.pipelines.columns.code"),
      accessor: "stageCode",
      render: (row) => <div className="py-2">{row.stageCode}</div>,
    },
    {
      header: t("settingsA.pipelines.columns.order"),
      accessor: "stageOrder",
      render: (row) => <div className="py-2">{row.stageOrder}</div>,
    },
    {
      header: t("settingsA.pipelines.columns.winProbability"),
      accessor: "probabilityPercentage",
      render: (row) => <div className="py-2"><bdi>{row.probabilityPercentage}%</bdi></div>,
    },
    {
      header: t("settingsA.pipelines.columns.status"),
      accessor: "isWonStage",
      render: (row) => (
        <div className="py-2">
          {row.isWonStage ? (
            <span className="text-green-500 font-medium">{t("settingsA.pipelines.stageStatus.won")}</span>
          ) : row.isClosedStage ? (
            <span className="text-red-500 font-medium">{t("settingsA.pipelines.stageStatus.closed")}</span>
          ) : (
            <span className="text-gray-400">{t("settingsA.pipelines.stageStatus.open")}</span>
          )}
        </div>
      ),
    },
    {
      header: t("common.actions"),
      accessor: "action",
      render: (row) => (
        <div className="flex items-center gap-3 py-2 justify-start">
          <FiEdit
            className="w-5 h-5 cursor-pointer text-gray-500 hover:text-gray-800"
            onClick={() => openEditStage(row)}
          />
          <MdDeleteOutline
            className="w-5 h-5 cursor-pointer text-gray-500 hover:text-red-600"
            onClick={() => handleDeleteStage(row.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 w-full">
      {/* Page Header */}
      <div className="flex justify-between mb-6">
        <p className="text-2xl font-semibold text-gray-700">{t("settingsA.pipelines.title")}</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={openCreatePipeline}>
            <GoPlus size={16} />
            <span>{t("settingsA.pipelines.newPipeline")}</span>
          </Button>
          <Button
            variant="outline"
            className="border-gray-300"
            onClick={() => router.push("/crm/dashboard")}
          >
            <RxExit size={16} className="rtl:rotate-180" />
            <span>{t("settingsA.pipelines.exit")}</span>
          </Button>
        </div>
      </div>

      {/* Main Card */}
      <div className="flex w-full shadow-md rounded-xl bg-white min-h-150">
        {/* Sidebar */}
        <div className="w-64 shrink-0 bg-gray-50 rounded-s-lg border-e border-gray-200">
          <div className="p-5 border-b border-gray-200">
            <h3 className="text-lg text-gray-700 font-semibold">
              {t("settingsA.pipelines.listTitle")}
            </h3>
          </div>
          <div className="py-2">
            {pipelinesLoading ? (
              <p className="text-sm text-gray-400 px-4 py-3">{t("common.loading")}</p>
            ) : pipelines.length === 0 ? (
              <p className="text-sm text-gray-400 px-4 py-3">
                {t("settingsA.pipelines.noPipelines")}
              </p>
            ) : (
              pipelines.map((pipeline, index) => {
                const isActive = activePipelineId === pipeline.id;
                return (
                  <div
                    key={pipeline.id}
                    className={`w-full flex items-center justify-between px-4 py-3 cursor-pointer transition-colors ${
                      isActive
                        ? "bg-red-500 text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    onClick={() => {
                      setActivePipelineId(pipeline.id);
                      setCurrentPage(1);
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium leading-tight truncate ${isActive ? "text-white" : "text-gray-700"}`}
                      >
                        {pipeline.pipelineName}
                        {pipeline.isDefault && (
                          <span
                            className={`ms-1 text-xs font-normal ${isActive ? "text-red-100" : "text-gray-400"}`}
                          >
                            {index === 0 && t("settingsA.pipelines.defaultTag")}
                          </span>
                        )}
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${isActive ? "text-red-100" : "text-gray-400"}`}
                      >
                        {pipeline.pipelineType || t("settingsA.pipelines.defaultType")}
                      </p>
                    </div>

                    {/* Kebab menu */}
                    <DropdownMenu dir={direction}>
                      <DropdownMenuTrigger
                        asChild
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          className={`ms-2 p-1 rounded hover:bg-black/10 transition-colors ${isActive ? "text-white" : "text-gray-400 hover:text-gray-700"}`}
                        >
                          <CiMenuKebab size={16} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem
                          className="cursor-pointer gap-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditPipeline(pipeline);
                          }}
                        >
                          <FiEdit className="w-4 h-4 text-gray-500" />
                          <span>{t("common.edit")}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2 text-red-600 focus:text-red-600 focus:bg-red-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePipeline(pipeline.id);
                          }}
                        >
                          <MdDeleteOutline className="w-4 h-4" />
                          <span>{t("common.delete")}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="flex-1 flex flex-col">
          {/* Right Header */}
          <div className="px-6 py-3.5 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-700">
              {activePipeline?.pipelineName || t("settingsA.pipelines.stages")}
            </h3>
            <Button
              variant="danger"
              onClick={openCreateStage}
              disabled={!activePipelineId}
            >
              <GoPlus size={16} />
              <span>{t("settingsA.pipelines.addStage")}</span>
            </Button>
          </div>

          {/* Stages Table */}
          <div className="p-6 flex-1 flex flex-col">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              {t("settingsA.pipelines.stages")}
            </h4>
            {stagesLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-10 w-full rounded-md bg-gray-100 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={paginatedStages}
                height="auto"
                cardShow={false}
                showSearchAndFilter={false}
              />
            )}
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-100 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              {t("settingsA.pipelines.showing", {
                from: stages.length === 0 ? 0 : startIndex + 1,
                to: Math.min(startIndex + rowsPerPage, stages.length),
                total: stages.length,
              })}
            </div>
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
              onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              onPage={(p) => setCurrentPage(p)}
            />
          </div>
        </div>
      </div>

      {/* ── Add/Edit Pipeline Dialog ── */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl outline-0 mx-auto">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>
                {dialogMode === "edit"
                  ? t("settingsA.pipelines.pipelineDialog.editTitle")
                  : t("settingsA.pipelines.pipelineDialog.addTitle")}
              </h2>
            </div>
          </DialogHeader>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsA.pipelines.pipelineDialog.name")} <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder={t("settingsA.pipelines.pipelineDialog.namePlaceholder")}
                  value={pipelineForm.pipelineName}
                  // onChange={(e) => setPipelineForm((f) => ({ ...f, pipelineName: e.target.value }))}
                  onChange={(e) => {
                    const value = e.target.value;

                    setPipelineForm((f) => ({
                      ...f,
                      pipelineName: value,
                    }));

                    setPipelineError((prev) => ({
                      ...prev,
                      pipelineName: value.trim() ? "" : prev.pipelineName,
                    }));
                  }}
                />
                {pipelineError.pipelineName && (
                  <p className="text-red-500 text-xs mt-1">
                    {pipelineError.pipelineName}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-700">{t("settingsA.pipelines.pipelineDialog.type")}</label>
                <Input
                  placeholder={t("settingsA.pipelines.pipelineDialog.typePlaceholder")}
                  value={pipelineForm.pipelineType}
                  onChange={(e) =>
                    setPipelineForm((f) => ({
                      ...f,
                      pipelineType: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="mt-6">
              <label className="text-sm text-gray-700">{t("settingsA.pipelines.pipelineDialog.description")}</label>
              <Input
                placeholder={t("settingsA.pipelines.pipelineDialog.descriptionPlaceholder")}
                value={pipelineForm.description}
                onChange={(e) =>
                  setPipelineForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-700">{t("settingsA.pipelines.pipelineDialog.setDefault")}</label>
                <CustomSwitch
                  checked={pipelineForm.isDefault}
                  onChange={(val) =>
                    setPipelineForm((f) => ({ ...f, isDefault: val }))
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-700">{t("settingsA.pipelines.activeStatus")}</label>
                <CustomSwitch
                  checked={pipelineForm.isActive}
                  onChange={(val) =>
                    setPipelineForm((f) => ({ ...f, isActive: val }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter className="border-t p-4">
            <div className="w-full flex justify-center gap-3">
              <DialogClose>
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={handleSavePipeline}
                disabled={creatingPipeline || updatingPipeline}
              >
                {creatingPipeline || updatingPipeline
                  ? t("common.saving")
                  : t("settingsA.pipelines.saveNow")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Add/Edit Stage Dialog ── */}
      <Dialog open={stageDialogOpen} onOpenChange={setStageDialogOpen}>
        <DialogContent className="max-w-4xl mx-auto outline-0">
          <DialogHeader>
            <div className="bg-[#152B40] p-5 text-white text-xl outline-0">
              <h2>
                {stageDialogMode === "edit"
                  ? t("settingsA.pipelines.stageDialog.editTitle")
                  : t("settingsA.pipelines.stageDialog.addTitle")}
              </h2>
            </div>
          </DialogHeader>
          <div className="p-6">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsA.pipelines.stageDialog.name")} <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder={t("settingsA.pipelines.stageDialog.namePlaceholder")}
                  value={stageForm.stageName}
                  // onChange={(e) => setStageForm((f) => ({ ...f, stageName: e.target.value }))}
                  onChange={(e) => {
                    const value = e.target.value;

                    setStageForm((f) => ({
                      ...f,
                      stageName: value,
                    }));

                    setDealStageError((prev) => ({
                      ...prev,
                      stageName: value.trim() ? "" : prev.stageName,
                    }));
                  }}
                />
                {dealStageError.stageName && (
                  <p className="text-red-500 text-xs mt-1">
                    {dealStageError.stageName}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsA.pipelines.stageDialog.code")} <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder={t("settingsA.pipelines.stageDialog.codePlaceholder")}
                  value={stageForm.stageCode}
                  // onChange={(e) => setStageForm((f) => ({ ...f, stageCode: e.target.value }))}
                  onChange={(e) => {
                    const value = e.target.value;

                    setStageForm((f) => ({
                      ...f,
                      stageCode: value,
                    }));

                    setDealStageError((prev) => ({
                      ...prev,
                      stageCode: value.trim() ? "" : prev.stageCode,
                    }));
                  }}
                />
                {dealStageError.stageCode && (
                  <p className="text-red-500 text-xs mt-1">
                    {dealStageError.stageCode}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsA.pipelines.stageDialog.order")} <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder={t("settingsA.pipelines.stageDialog.orderPlaceholder")}
                  type="number"
                  value={stageForm.stageOrder}
                  // onChange={(e) => setStageForm((f) => ({ ...f, stageOrder: e.target.value }))}
                  onChange={(e) => {
                    const value = e.target.value;

                    setStageForm((f) => ({
                      ...f,
                      stageOrder: value,
                    }));

                    setDealStageError((prev) => ({
                      ...prev,
                      stageOrder: value ? "" : prev.stageOrder,
                    }));
                  }}
                />
                {dealStageError.stageOrder && (
                  <p className="text-red-500 text-xs mt-1">
                    {dealStageError.stageOrder}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6 mt-6">
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsA.pipelines.stageDialog.winProbability")} <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder={t("settingsA.pipelines.stageDialog.probabilityPlaceholder")}
                  type="number"
                  className="mt-1"
                  value={stageForm.probabilityPercentage}
                  onChange={(e) => {
                    const value = e.target.value;

                    setStageForm((f) => ({
                      ...f,
                      probabilityPercentage: value,
                    }));

                    setDealStageError((prev) => {
                      const newErrors = { ...prev };

                      if (
                        value !== "" &&
                        Number(value) >= 0 &&
                        Number(value) <= 100
                      ) {
                        delete newErrors.probabilityPercentage;
                      }

                      return newErrors;
                    });
                  }}
                />
                {dealStageError.probabilityPercentage && (
                  <p className="text-red-500 text-xs mt-1">
                    {dealStageError.probabilityPercentage}
                  </p>
                )}
              </div>
              {/* <div>
                <label className="text-sm text-gray-700">Stage Color</label>
                <Input
                  type="color"
                  className="h-10"
                  value={stageForm.colorCode}
                  onChange={(e) => setStageForm((f) => ({ ...f, colorCode: e.target.value }))}
                />
              </div> */}
              <div>
                <label className="text-sm text-gray-700">
                  {t("settingsA.pipelines.stageDialog.color")} <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col mt-1">
                  <div className="flex items-center gap-2">
                    {/* 🎨 Color Picker */}
                    <input
                      type="color"
                      value={stageForm.colorCode || "#000000"}
                      onChange={(e) =>
                        setStageForm((prev) => ({
                          ...prev,
                          colorCode: e.target.value,
                        }))
                      }
                      className="w-10 h-9 rounded border border-gray-200 cursor-pointer p-0.5"
                    />

                    {/* Hex Input */}
                    <Input
                      name="colorCode"
                      placeholder="#000000"
                      value={stageForm.colorCode || ""}
                      onChange={(e) => {
                        let value = e.target.value;

                        // allow only valid hex format
                        value = value.replace(/[^#0-9A-Fa-f]/g, "");

                        // ensure starts with #
                        if (!value.startsWith("#")) {
                          value = "#" + value.replace(/#/g, "");
                        }

                        // limit to 7 chars (# + 6 hex)
                        value = value.slice(0, 7);

                        setStageForm((prev) => ({
                          ...prev,
                          colorCode: value,
                        }));
                      }}
                    />
                  </div>
                </div>
              </div>

              {stageDialogMode === "edit" && (
                <div className="flex flex-col gap-2 mt-1">
                  <label className="text-sm text-gray-700">{t("settingsA.pipelines.activeStatus")}</label>
                  <CustomSwitch
                    checked={stageForm.isActive}
                    onChange={(val) =>
                      setStageForm((f) => ({ ...f, isActive: val }))
                    }
                  />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-700">{t("settingsA.pipelines.stageDialog.isWon")}</label>
                <CustomSwitch
                  checked={stageForm.isWonStage}
                  onChange={(val) =>
                    setStageForm((f) => ({ ...f, isWonStage: val }))
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-700">{t("settingsA.pipelines.stageDialog.isClosed")}</label>
                <CustomSwitch
                  checked={stageForm.isClosedStage}
                  onChange={(val) =>
                    setStageForm((f) => ({ ...f, isClosedStage: val }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter className="border-t p-4">
            <div className="w-full flex justify-center gap-3">
              <DialogClose>
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={handleSaveStage}
                disabled={creatingStage || updatingStage}
              >
                {creatingStage || updatingStage
                  ? t("common.saving")
                  : t("settingsA.pipelines.saveNow")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;
