import { useGetAllergenTypeMasterQuery, useGetAllergySeverityMasterQuery, useGetReactionTypeMasterQuery } from '@/features/api/opdMasterApi'
import { useGetPatientAllergiesQuery } from '@/features/api/opdWorkflowApi'
import React from 'react'
import { useMemo } from 'react'
import { useLocaleFormat, dateLocale } from '@/lib/i18n/format'

const useAllergy = ({ patientId }) => {
    const { lang } = useLocaleFormat()
    const { data: allergyType } = useGetAllergenTypeMasterQuery()
    const { data: reactionType } = useGetReactionTypeMasterQuery()
    const { data: severity } = useGetAllergySeverityMasterQuery()

    const { data: allergiesResponse } = useGetPatientAllergiesQuery(patientId, {
        skip: !patientId,
    });

    const allergyTableData = (allergiesResponse?.data?.allergies ?? []).map(
        (allergy) => ({
            id: allergy.id,
            allergen: allergy.allergen,
            allergyType: allergy.allergyTypeName,
            severity: allergy.severity,
            reaction: allergy.reaction,
            onsetDate: new Date(allergy.onsetDate).toLocaleString(dateLocale(lang), {
                day: "numeric",
                month: "long",
                year: "numeric",
            }),
        })
    );


    const allergyTypeOptions = useMemo(
        () =>
            allergyType?.data?.filter((item) => item.isActive).map((item) => ({
                label: item.name,
                value: item.name,
            })) || [],
        [allergyType?.data]
    );

    const reactionTypeOptions = useMemo(
        () =>
            reactionType?.data?.filter((item) => item.isActive).map((item) => ({
                label: item.name,
                value: item.name,
            })) || [],
        [reactionType?.data]
    );

    const severityOptions = useMemo(
        () =>
            severity?.data?.filter((item) => item.isActive).map((item) => ({
                label: item.name,
                value: item.name,
            })) || [],
        [severity?.data]
    );

    return {
        allergyTypeOptions,
        reactionTypeOptions,
        severityOptions,
        allergyTableData
    }
}

export default useAllergy