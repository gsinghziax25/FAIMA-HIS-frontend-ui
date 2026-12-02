// FILE: src/components/masters/resource-type/page.jsx
'use client';
import React from 'react';
import MasterTemplate from '@/components/masters/MasterTemplate';
import { setMasterData } from "@/features/slices/masterSlice";
import { useDispatch, useSelector } from "react-redux";

const fields = [
  { label: 'Resource Type', name: 'resourceType', type: 'text', required: true, gridCols: 2 },
  { label: 'Status', name: 'status', type: 'select', options: ['Active', 'Inactive'], required: true, gridCols: 2 },
  { label: 'Description', name: 'description', type: 'textarea'  , gridCols: 3 },
];

const columns = [
  { header: 'Resource Type', accessor: 'resourceType', sortable: true },
  { header: 'Description', accessor: 'description' },
  { header: 'Status', accessor: 'status', sortable: true },
];

export default function ResourceTypeMaster() {
  const dispatch = useDispatch();
  const data = useSelector(state => state.masters.resourceTypes);

  return (
    <div className="p-6">
      <MasterTemplate
        title="Resource Type Master"
        fields={fields}
        columns={columns}
        initialData={data}
        onDataUpdate={(data) => dispatch(setMasterData({ key: "resourceTypes", data }))}
      />
    </div>
  );
}
