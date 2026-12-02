"use client";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import MasterTemplate from "@/components/masters/MasterTemplate";
import { setMasterData } from "@/features/slices/masterSlice";

const fields = [
  {
    label: "Location Name",
    name: "locationName",
    type: "text",
    required: true,
    placeholder: "e.g. Mumbai",
    gridCols: 2,
  },
  {
    label: "Status",
    name: "status",
    type: "select",
    options: ["Active", "Inactive"],
    required: true,
    gridCols: 2,
  },
  {
    label: "Description",
    name: "description",
    type: "textarea",
    placeholder: "Optional",
    gridCols: 3,
    minLength: 0,
    maxLength: 250,
    validationMessage: "Description must be between 10 and 500 characters.",
  },
];

const columns = [
  {
    header: "Location",
    accessor: "locationName",
    sortable: true,
    columnSearchable: true,
  },
  { header: "Description", accessor: "description" },
  {
    header: "Status",
    accessor: "status",
    sortable: true,
    columnSearchable: true,
  },
];

export default function LocationMaster() {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.masters.locations);

  return (
    <div className="p-6">
      <MasterTemplate
        title="Location Master"
        fields={fields}
        columns={columns}
        initialData={data}
        onDataUpdate={(d) =>
          dispatch(setMasterData({ key: "locations", data: d }))
        }
      />
    </div>
  );
}
