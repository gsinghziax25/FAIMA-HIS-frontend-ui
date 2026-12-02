"use client";
import { useGetAssessmentMasterQuery } from '@/features/api/opdMasterApi';
import { useGetPhysicalExaminationOpdVisitQuery } from '@/features/api/physicalExamination';
import React from 'react'
import { useMemo } from 'react';
import { useLocaleFormat, dateLocale } from '@/lib/i18n/format';

const usePhysicalExamination = ({ opVisitId }) => {
    const { lang } = useLocaleFormat();
    const { data: assessmentTypes } = useGetAssessmentMasterQuery()
    const { data: physicalExamination } = useGetPhysicalExaminationOpdVisitQuery(
        opVisitId,
        { skip: !opVisitId }
    );

    const physicalExaminationHistory = (physicalExamination ?? []).map((item) => ({
        id: item.id,
        assessmentTypeId: item.assessmentTypeId,
        assessmentTypeName: item.assessmentTypeName ?? "-", // if backend adds it
        findings: item.findings,
        isNormal: item.isNormal,
        abnormalFindings: item.abnormalFindings,
        examinedBy: item.examinedByName,
        examinationTime: new Date(item.examinationTime).toLocaleString(dateLocale(lang), {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }),
    }));

    const assessmentTypeOptions = useMemo(
        () =>
            assessmentTypes?.data?.filter((item) => item.isActive)?.map((item) => ({
                label: item.name,
                value: item.id,
            })) || [],
        [assessmentTypes?.data]
    );
    return {
        assessmentTypeOptions,
        physicalExaminationHistory
    }
}

export default usePhysicalExamination