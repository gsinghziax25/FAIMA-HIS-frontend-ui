"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import FormMaster from "@/components/formbuilder/FormMaster";
import usePhysicalExamination from "../hooks/usePhysicalExamination";
import DataTable from "@/components/reuseableComponents/DataTable";
import { BsEyeFill } from "react-icons/bs";
import { useState } from "react";
import PhysicalAssessmentViewModal from "./PhysicalAssessmentViewModal";
import { useT } from "@/lib/i18n/useT";

// ── sub-components ──
const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <p className="text-2xl font-semibold">{title}</p>
    {subtitle && <p className="text-sm text-[#747474]">{subtitle}</p>}
  </div>
);

const SaveButton = ({ isLoading, label, onClick, type = "submit" }) => {
  const t = useT("opd");
  return (
    <div className="flex justify-end mt-4">
      <Button variant="danger" type={type} disabled={isLoading} onClick={onClick}>
        {isLoading ? t("common.saving") : (label ?? t("common.save"))}
      </Button>
    </div>
  );
};

const PhysicalExaminationSection = ({
  physicalExamRef,
  handlePhysicalExamSubmit,
  savingPhysical,
  opVisitId,
}) => {
  const t = useT("opd");
  const { assessmentTypeOptions, physicalExaminationHistory } =
    usePhysicalExamination({ opVisitId });

  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [openViewModal, setOpenViewModal] = useState(false);

  const [isNormal, setIsNormal] = useState(null);

  const handleFormChange = (data) => {
    console.log("Data", data)
    if (data?.isNormal !== undefined) {
      setIsNormal(data.isNormal);
    }
  };

  const physicalExaminationForm = [
    {
      name: "assessmentTypeId",
      label: t("exam.physical.form.assessmentType"),
      type: "select",
      gridCols: 2,
      required: true,
      options: assessmentTypeOptions,
    },
    {
      name: "isNormal",
      label: t("exam.physical.form.isNormal"),
      type: "radio",
      gridCols: 1,
      required: true,
      options: [
        { label: t("common.yes"), value: "true" },
        { label: t("common.no"), value: "false" },
      ],
    },
    {
      name: "findings",
      label: t("exam.physical.form.findings"),
      type: "textarea",
      gridCols: 2,
      placeholder: t("exam.physical.form.findingsPlaceholder"),
    },
    ...(isNormal === "false"
      ? [
          {
            name: "abnormalFindings",
            label: t("exam.physical.form.abnormalFindings"),
            type: "textarea",
            gridCols: 2,
            placeholder: t("exam.physical.form.abnormalPlaceholder"),
          },
        ]
      : []),
  ];

  const physicalExaminationColumns = [
    {
      header: t("exam.physical.columns.assessmentType"),
      accessor: "assessmentTypeName",
      render: (row) => (
        <div className="py-2 max-w-30">
          <span className="font-medium text-gray-800 text-md">
            {row.assessmentTypeName || "-"}
          </span>
        </div>
      ),
    },
    {
      header: t("exam.physical.columns.findings"),
      accessor: "findings",
      render: (row) => (
        <div className="max-w-40">
          <span title={row.findings} className="text-gray-700">{row.findings || "-"}</span>
        </div>
      ),
    },
    {
      header: t("exam.physical.columns.status"),
      accessor: "isNormal",
      render: (row) => (
        <span
          className={`font-medium ${
            row.isNormal ? "text-green-600" : "text-red-600"
          }`}
        >
          {row.isNormal ? t("exam.physical.normal") : t("exam.physical.abnormal")}
        </span>
      ),
    },
    {
      header: t("exam.physical.columns.abnormalFindings"),
      accessor: "abnormalFindings",
      render: (row) => (
        <div className="max-w-40">
          <span title={row.abnormalFindings} className="text-gray-700">{row.abnormalFindings || "-"}</span>
        </div>
      ),
    },
    {
      header: t("exam.physical.columns.examinedAt"),
      accessor: "examinationTime",
      render: (row) => (
        <div className="max-w-30">
          <span className="text-gray-600">{row.examinationTime || "-"}</span>
        </div>
      ),
    },
    {
      header: t("exam.physical.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            type="button"
            title={t("common.view")}
            aria-label={t("common.view")}
            onClick={() => {
              setSelectedAssessment(row);
              setOpenViewModal(true);
            }}
            className="cursor-pointer transition hover:scale-110"
          >
            <BsEyeFill className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="my-4 p-4">
      <SectionHeader
        title={t("exam.physical.title")}
        subtitle={t("exam.physical.subtitle")}
      />
      <FormMaster
        ref={physicalExamRef}
        fields={physicalExaminationForm}
        onChange={handleFormChange}
        isBorder
        onSubmit={handlePhysicalExamSubmit}
        title=""
        actions={
          <div className="flex justify-end w-full">
            <SaveButton isLoading={savingPhysical} />
          </div>
        }
      />

      {physicalExaminationHistory.length > 0 && (
        <div className="mt-4">
          <DataTable
            columns={physicalExaminationColumns}
            data={physicalExaminationHistory}
            height="auto"
            cardShow="true"
            showSearchAndFilter={false}
            showGlobalSearch={false}
          />
        </div>
      )}

      <PhysicalAssessmentViewModal
        open={openViewModal}
        onOpenChange={setOpenViewModal}
        assessment={selectedAssessment}
      />
    </div>
  );
};

export default PhysicalExaminationSection;
