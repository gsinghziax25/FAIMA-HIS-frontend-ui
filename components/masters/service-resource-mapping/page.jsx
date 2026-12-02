// FILE: src/components/masters/service-resource-mapping/page.jsx
'use client';
import React from 'react';
import MasterTemplate from '@/components/masters/MasterTemplate';
import { setMasterData } from "@/features/slices/masterSlice";
import { useDispatch, useSelector } from "react-redux";

const fields = [
  { label: 'Mapping Name', name: 'mappingName', type: 'text', required: true, gridCols: 2 },
  { label: 'Status', name: 'status', type: 'select', options: ['Active', 'Inactive'], required: true , gridCols: 2},
  { label: 'Description', name: 'description', type: 'textarea', gridCols: 3 },
];

const columns = [
  { header: 'Mapping', accessor: 'mappingName', sortable: true },
  { header: 'Description', accessor: 'description' },
  { header: 'Status', accessor: 'status', sortable: true },
];

export default function ServiceResourceMappingMaster() {
  const dispatch = useDispatch();
  const data = useSelector(state => state.masters.serviceResourceMapping);

  return (
    <div className="p-6">
      <MasterTemplate
        title="Service-Resource Mapping Master"
        fields={fields}
        columns={columns}
        initialData={data}
        onDataUpdate={(data) => dispatch(setMasterData({ key: "serviceResourceMapping", data }))}
      />
    </div>
  );
}
