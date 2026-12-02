// FILE: src/components/masters/sub-service/page.jsx
'use client';
import React from 'react';
import MasterTemplate from '@/components/masters/MasterTemplate';
import { setMasterData } from "@/features/slices/masterSlice";
import { useDispatch, useSelector } from "react-redux";

const fields = [
  { label: 'Sub Service Name', name: 'subService', type: 'text', required: true , gridCols: 2},
  { label: 'Status', name: 'status', type: 'select', options: ['Active', 'Inactive'], required: true , gridCols: 2},
  { label: 'Description', name: 'description', type: 'textarea', gridCols: 3 },
];

const columns = [
  { header: 'Sub Service', accessor: 'subService', sortable: true },
  { header: 'Description', accessor: 'description' },
  { header: 'Status', accessor: 'status', sortable: true },
];

export default function SubServiceMaster() {
  const dispatch = useDispatch();
  const data = useSelector(state => state.masters.subServices);

  return (
    <div className="p-6">
      <MasterTemplate
        title="Sub Service Master"
        fields={fields}
        columns={columns}
        initialData={data}
        onDataUpdate={(data) => dispatch(setMasterData({ key: "subServices", data }))}
      />
    </div>
  );
}
