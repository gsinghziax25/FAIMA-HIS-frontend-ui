'use client';
import React from 'react';
import { useSelector, useDispatch } from "react-redux";
import MasterTemplate from '@/components/masters/MasterTemplate';
import { setMasterData } from "@/features/slices/masterSlice";

const fields = [
    { label: "Clinic Type", name: "clinicType", type: "text", required: true, placeholder: "e.g. General OPD" , gridCols: 2 },
    { label: "Status", name: "status", type: "select", options: ["Active", "Inactive"], required: true , gridCols: 2 },
    { label: "Description", name: "description", type: "textarea", placeholder: "Optional", gridCols: 3 },
];

const columns = [
    { header: "Clinic Type", accessor: "clinicType",sortable: true, columnSearchable: true  },
    { header: "Description", accessor: "description" },
    { header: "Status", accessor: "status",sortable: true,columnSearchable: true  },
];

export default function ClinicTypeMaster() {
    const dispatch = useDispatch();
    const data = useSelector(state => state.masters.clinicTypes);

    return (
        <div className="p-6">
            <MasterTemplate
                title="Clinic Type Master"
                fields={fields}
                columns={columns}
                initialData={data}
                onDataUpdate={(d) => dispatch(setMasterData({ key: "clinicTypes", data: d }))}
            />
        </div>
    );
}
