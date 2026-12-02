"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import useAllergy from "../hooks/useAllergy";
import { useT } from "@/lib/i18n/useT";
import FormMaster from "@/components/formbuilder/FormMaster";
import DataTable from "@/components/reuseableComponents/DataTable";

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
      <Button
        variant="danger"
        type={type}
        disabled={isLoading}
        onClick={onClick}
      >
        {isLoading ? t("common.saving") : label ?? t("common.save")}
      </Button>
    </div>
  );
};

const AllergySection = ({
  allergyRef,
  handleAllergySubmit,
  savingAllergy,
  patientId,
}) => {
  const t = useT("opd");
  const {
    allergyTypeOptions,
    reactionTypeOptions,
    severityOptions,
    allergyTableData,
  } = useAllergy({ patientId });

  const ALLERGY_FIELDS = [
    {
      label: t("triage.allergy.fields.allergenType"),
      name: "allergenType",
      type: "select",
      options: allergyTypeOptions,
      required: true,
      gridCols: 1,
    },
    {
      label: t("triage.allergy.fields.reaction"),
      name: "reaction",
      type: "select",
      options: reactionTypeOptions,
      required: true,
      gridCols: 1,
    },
    {
      label: t("triage.allergy.fields.severity"),
      name: "severity",
      type: "select",
      options: severityOptions,
      required: true,
      gridCols: 1,
    },
    {
      name: "onsetDate",
      label: t("triage.allergy.fields.onsetDate"),
      type: "date",
      gridCols: 1,
      max: new Date().toISOString().split("T")[0],
    },
    {
      name: "allergenName",
      label: t("triage.allergy.fields.allergenName"),
      type: "text",
      required: true,
      placeholder: t("triage.allergy.fields.allergenNamePlaceholder"),
      gridCols: 2,
    },
  ];

  const allergyColumns = [
    {
      header: t("triage.allergy.columns.allergen"),
      accessor: "allergen",
      render: (row) => (
        <div className="py-2">
          <span className="font-medium text-gray-800 text-md">
            {row.allergen || "-"}
          </span>
        </div>
      ),
    },
    {
      header: t("triage.allergy.columns.allergyType"),
      accessor: "allergyType",
      render: (row) => (
        <span className="text-gray-700">{row.allergyType || "-"}</span>
      ),
    },
    {
      header: t("triage.allergy.columns.severity"),
      accessor: "severity",
      render: (row) => (
        <span
          className={`font-medium ${
            row.severity === "Severe"
              ? "text-red-600"
              : row.severity === "Moderate"
              ? "text-orange-600"
              : "text-green-600"
          }`}
        >
          {row.severity || "-"}
        </span>
      ),
    },
    {
      header: t("triage.allergy.columns.reaction"),
      accessor: "reaction",
      render: (row) => (
        <span className="text-gray-700">{row.reaction || "-"}</span>
      ),
    },
    {
      header: t("triage.allergy.columns.onsetDate"),
      accessor: "onsetDate",
      render: (row) => (
        <span className="text-gray-600">{row.onsetDate || "-"}</span>
      ),
    },
  ];

  return (
    <div className="my-4 p-4">
      <SectionHeader
        title={t("triage.allergy.title")}
        subtitle={t("triage.allergy.subtitle")}
      />
      <FormMaster
        ref={allergyRef}
        fields={ALLERGY_FIELDS}
        isBorder
        title=""
        onSubmit={handleAllergySubmit}
        actions={
          <div className="flex justify-end w-full">
            <SaveButton isLoading={savingAllergy} />
          </div>
        }
      />
      <div className="mt-4">
        <DataTable
          columns={allergyColumns}
          data={allergyTableData}
          height="auto"
          cardShow="true"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>
    </div>
  );
};

export default AllergySection;
