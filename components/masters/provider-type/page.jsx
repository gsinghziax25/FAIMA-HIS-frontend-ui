// ✅ Provider Type Master
// ==========================================
// FILE: src/components/masters/provider-type/page.jsx
'use client';
import React from 'react';
import MasterTemplate from '@/components/masters/MasterTemplate';
import { setMasterData } from "@/features/slices/masterSlice";
import { useDispatch, useSelector } from "react-redux";


const fieldsPT = [
    { label: 'Provider Type', name: 'providerType', type: 'text', required: true, placeholder: 'e.g. Surgeon' , gridCols: 2},
    { label: 'Status', name: 'status', type: 'select', options: ['Active', 'Inactive'], required: true , gridCols: 2},
    { label: 'Description', name: 'description', type: 'textarea', placeholder: 'Optional' , gridCols: 3 },
];


const columnsPT = [
    { header: 'Provider Type', accessor: 'providerType', sortable: true },
    { header: 'Description', accessor: 'description' },
    { header: 'Status', accessor: 'status', sortable: true },
];


export default function ProviderType() {
    const dispatch = useDispatch();
    const data = useSelector(state => state.masters.providerTypes);


    return (
        <div className="p-6">
            <MasterTemplate
                title="Provider Type Master"
                fields={fieldsPT}
                columns={columnsPT}
                initialData={data}
                onDataUpdate={(data) => dispatch(setMasterData({ key: "providerTypes", data: data }))}
            />
        </div>
    );
}