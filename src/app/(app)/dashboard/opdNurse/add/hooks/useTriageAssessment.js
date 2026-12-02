import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useT } from "@/lib/i18n/useT";

import {
    useRecordTriageMutation,
    useGetTriageCategoriesQuery,
    useGetTriageByVisitIdQuery,
    useUpdateVisitStatusMutation,
} from "@/features/api/opdWorkflowApi";

import { useGetComplaintMasterQuery } from "@/features/api/opdMasterApi";

// safe array extractor
const toArray = (response) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.patients)) return data.patients;

    return [];
};

const useTriageAssessment = ({
    opVisitId,
    userId,
    tenantId,
    entityId,
}) => {
    const t = useT("opd");

    // ==========================================================
    // State
    // ==========================================================

    const [selectedSeverityId, setSelectedSeverityId] = useState(null);
    const [selectedSeverityName, setSelectedSeverityName] = useState("");
    const [selectedComplaints, setSelectedComplaints] = useState([]);
    const [triageNotes, setTriageNotes] = useState("");

    // ==========================================================
    // Queries
    // ==========================================================

    const { data: triageCategoriesResponse } =
        useGetTriageCategoriesQuery();

    const { data: complaintsResponse } =
        useGetComplaintMasterQuery();

    const { data: triageData } = useGetTriageByVisitIdQuery(
        { opVisitId },
        {
            skip: !opVisitId,
        }
    );

    // ==========================================================
    // Mutations
    // ==========================================================

    const [recordTriage, { isLoading: savingTriage }] =
        useRecordTriageMutation();

    const [updateVisitStatus] =
        useUpdateVisitStatusMutation();

    // ==========================================================
    // Derived Data
    // ==========================================================

    const triageCategories = useMemo(
        () => toArray(triageCategoriesResponse).filter(({ isActive }) => isActive),
        [triageCategoriesResponse]
    );

    const complaintOptions = useMemo(() => {
        return toArray(complaintsResponse)
            .filter((item) => item.id)
            .map((item) => ({
                label: item.complaintText ?? item.name,
                value: item.id,
            }));
    }, [complaintsResponse]);

    const triageHistory = triageData?.map((item) => ({
        id: item.id,
        severity: {
            id: item.triageCategory?.id,
            name: item.triageCategory?.name,
            code: item.triageCategory?.code,
            color: item.triageCategory?.colorCode,
            level: item.triageCategory?.level,
        },
        triageTime: item.triageTime,
        notes: item.notes,
        chiefComplaints: item.chiefComplaints.map(
            (complaint) => complaint.complaintInfo.complaintText
        ),
        nurseName: "N/A", 
    }));


    const showAlert = (icon, text) =>
        Swal.fire({
            icon,
            text,
            confirmButtonColor: "#446986",
        });

    const selectSeverity = (category) => {
        setSelectedSeverityId(category.id);
        setSelectedSeverityName(category.name);
    };

    const updateComplaints = (value) => {
        setSelectedComplaints(value);
    };

    const updateNotes = (value) => {
        setTriageNotes(value);
    };

    const resetForm = () => {
        setSelectedSeverityId(null);
        setSelectedSeverityName("");
        setSelectedComplaints([]);
        setTriageNotes("");
    };


    const handleSubmit = async () => {
        if (!selectedSeverityId) {
            showAlert("warning", t("triage.toast.selectSeverity"));
            return;
        }

        try {
            await recordTriage({
                opVisitId,
                severity: selectedSeverityId,
                notes: triageNotes,
                chiefComplaints: selectedComplaints.map((id) => ({
                    complaintMasterId: id,
                })),
                triageBy: userId,
                triageTime: new Date().toISOString(),
                tenantId,
                entityId,
            }).unwrap();

            await updateVisitStatus({
                visitId: opVisitId,
                newStatus: "Triaged",
                updatedBy: userId,
                notes: "Patient triaged",
            }).unwrap();

            Swal.fire({
                icon: "success",
                title: t("triage.toast.triaged", {
                    priority: `\u2068${selectedSeverityName}\u2069`,
                }),
                confirmButtonColor: "#446986",
            });

            resetForm();
        } catch (error) {
            console.error(error);

            showAlert(
                "error",
                error?.data?.message || t("triage.toast.triageFailed")
            );
        }
    };

    return {
        triageCategories,
        complaintOptions,

        selectedSeverityId,
        selectedComplaints,
        triageNotes,

        savingTriage,

        selectSeverity,
        updateComplaints,
        updateNotes,

        handleSubmit,
        triageHistory,
    };
};

export default useTriageAssessment;