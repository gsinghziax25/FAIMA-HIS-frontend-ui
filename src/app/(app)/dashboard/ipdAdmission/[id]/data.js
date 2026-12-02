import { dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { optionLabel } from "../optionLabels";

const formatDate = (date, lang = "en") => {
    if (!date) return "-";

    return new Date(date).toLocaleString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
        // hour: "2-digit",
        // minute: "2-digit",
    });
};

const calculateAge = (dob) => {
    if (!dob) return null;

    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference =
        today.getMonth() - birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 &&
            today.getDate() < birthDate.getDate())
    ) {
        age--;
    }

    return age;
};

const formatDateOnly = (date, lang = "en") => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    return value;
};

// t = useT("ipd") and lang = current UI language. Both are optional: without them the
// cards come back in English exactly as before.
export const getAdmissionCardData = (data, patientData, t, lang = "en") => {
    if (!data) return [];

    // L("fields.ward", "Ward") -> t("admDetail.fields.ward", { defaultValue: "Ward" })
    const L = (key, en) =>
        t ? t(`admDetail.${key}`, { defaultValue: en }) : en;

    const yesNo = (value) => {
        if (value === null || value === undefined) return "-";
        if (value) return t ? t("common.yes") : "Yes";
        return t ? t("common.no") : "No";
    };

    // Admission option values (patient class, priority, ...) are translated by value;
    // the stored English value is never changed.
    const opt = (group, value) => {
        const v = getValue(value);
        if (v === "-" || !t) return v;
        return optionLabel(t, group, v, v);
    };

    const statusLabel = (status) => {
        const v = getValue(status);
        if (v === "-" || !t) return v;
        return t(`admission.status.${keySlug(v)}`, { defaultValue: v });
    };

    const getGenderText = (gender) => {
        if (gender === 0 || gender === "male") return L("gender.male", "Male");
        if (gender === 1 || gender === "female")
            return L("gender.female", "Female");

        return L("gender.other", "Other");
    };

    const lengthOfStay = () => {
        const days = data.lengthOfStayDays ? data.lengthOfStayDays : 1;
        if (!t) return `${days} Day${days > 1 ? "s" : ""}`;
        return t("admDetail.lengthOfStay", { count: days });
    };

    const dischargeStatusValue =
        data.isDischargeReady && data.status !== "Discharged"
            ? L("values.dischargeReady", "Discharge Ready")
            : statusLabel(data.status);

    const patient = patientData?.data || patientData;

    const patientFullName = [
        patient?.title,
        patient?.patientName,
        patient?.patientMiddleName,
        patient?.patientLastName,
    ]
        .filter(Boolean)
        .join(" ");

    const patientAge =
        patient?.age ?? calculateAge(patient?.dob);

    return [
        // =====================================================
        // PATIENT SUMMARY
        // =====================================================
        {
            id: "patient-summary",
            title: L("cards.patientSummary", "Patient Summary"),
            type: "patient-summary",
            order: 1,
            colSpan: 3,

            patient: {
                id: patient?.id,
                name: getValue(patientFullName),
                mrn: getValue(patient?.mrnNumber),
                age: patientAge ?? "-",
                gender: getGenderText(patient?.gender),
                dob: formatDate(patient?.dob, lang),
                mobile: getValue(patient?.contactNumber),
                image: patient?.patientImageUrl || null,
                profileUrl: patient?.id
                    ? `/dashboard/patientCreation/create?id=${patient.id}`
                    : null,
            },
        },

        // =========================================================
        // ADMISSION OVERVIEW
        // =========================================================
        {
            id: "admission-overview",
            title: L("cards.admissionOverview", "Admission Overview"),
            order: 1,
            colSpan: 5,

            items: [
                {
                    label: L("fields.hospitalService", "Hospital Service"),
                    value: getValue(data.hospitalServiceName),
                    order: 1,
                    colSpan: 1,
                },
                {
                    label: L("fields.admissionDate", "Admission Date"),
                    value: formatDate(data.admissionDate, lang),
                    order: 2,
                    colSpan: 1,
                },
                {
                    label: L("fields.lengthOfStay", "Length of Stay"),
                    value: lengthOfStay(),
                    order: 3,
                    colSpan: 1,
                },

                {
                    label: L("fields.patientClass", "Patient Class"),
                    value: opt("patientClass", data.patientClass),
                    order: 4,
                    colSpan: 1,
                },
                {
                    label: L("fields.admissionSource", "Admission Source"),
                    value: opt("admitSource", data.admitSource),
                    order: 5,
                    colSpan: 1,
                },
                {
                    label: L("fields.arrivalMode", "Arrival Mode"),
                    value: opt("arrivalMode", data.arrivalMode),
                    order: 6,
                    colSpan: 1,
                },

                {
                    label: L("fields.priority", "Priority"),
                    value: opt("priority", data.priority),
                    order: 7,
                    colSpan: 1,
                },
                {
                    label: L("fields.financialClass", "Financial Class"),
                    value: opt("financialClass", data.financialClass),
                    order: 8,
                    colSpan: 1,
                },
                {
                    label: L("fields.reAdmission", "Re-admission"),
                    value: yesNo(data.isReAdmission),
                    order: 9,
                    colSpan: 1,
                },
            ],
        },

        // =========================================================
        // BED LOCATION
        // =========================================================
        {
            id: "bed-location",
            title: L("cards.bedLocation", "Bed Location"),
            order: 2,
            colSpan: 2,

            items: [
                {
                    label: L("fields.ward", "Ward"),
                    value: getValue(data.wardName),
                    order: 1,
                    colSpan: 1,
                },
                {
                    label: L("fields.room", "Room"),
                    value: getValue(data.roomName),
                    order: 2,
                    colSpan: 1,
                },
                {
                    label: L("fields.bed", "Bed"),
                    value: getValue(data.bedCode),
                    order: 3,
                    colSpan: 1,
                },
            ],
        },

        // =========================================================
        // CARE TEAM
        // =========================================================
        {
            id: "care-team",
            title: L("cards.careTeam", "Care Team"),
            order: 3,
            colSpan: 2,

            items: [
                {
                    label: L("fields.admittingPhysician", "Admitting Physician"),
                    value: getValue(data.admittingPhysicianName),
                    order: 1,
                    colSpan: 1,
                },
                {
                    label: L("fields.attendingPhysician", "Attending Physician"),
                    value: getValue(data.attendingPhysicianName),
                    order: 2,
                    colSpan: 1,
                },
                {
                    label: L("fields.referringPhysician", "Referring Physician"),
                    value: getValue(data.referringPhysicianName),
                    order: 3,
                    colSpan: 1,
                },
            ],
        },

        // =========================================================
        // CLINICAL INFORMATION
        // =========================================================
        {
            id: "clinical-information",
            title: L("cards.clinicalInformation", "Clinical Information"),
            order: 5,
            colSpan: 5,

            items: [
                {
                    label: L("fields.admittingDiagnosis", "Admitting Diagnosis"),
                    value: getValue(data.admittingDiagnosis),
                    order: 1,
                    colSpan: 3,
                    type: "textarea",
                },

                {
                    label: L("fields.hospitalService", "Hospital Service"),
                    value: getValue(data.hospitalServiceName),
                    order: 2,
                    colSpan: 1,
                },
                {
                    label: L("fields.levelOfCare", "Level of Care"),
                    value: opt("levelOfCare", data.levelOfCare),
                    order: 3,
                    colSpan: 1,
                },
                {
                    label: L("fields.isolation", "Isolation"),
                    value: opt("isolationPrecaution", data.isolationPrecaution),
                    order: 4,
                    colSpan: 1,
                },

                {
                    label: L("fields.codeStatus", "Code Status"),
                    value: opt("codeStatus", data.codeStatus),
                    order: 5,
                    colSpan: 1,
                    status: "danger",
                },
                {
                    label: L("fields.advanceDirective", "Advance Directive"),
                    value: data.advanceDirectiveOnFile
                        ? L("values.onFile", "On File")
                        : L("values.notOnFile", "Not on File"),
                    order: 6,
                    colSpan: 1,
                    status: data.advanceDirectiveOnFile
                        ? "success"
                        : "danger",
                },
                {
                    label: L("fields.allergiesReviewed", "Allergies Reviewed"),
                    value: data.allergiesReviewed
                        ? L("values.reviewed", "Reviewed")
                        : L("values.notReviewed", "Not Reviewed"),
                    order: 7,
                    colSpan: 1,
                    status: data.allergiesReviewed
                        ? "success"
                        : "danger",
                },

                {
                    label: L("fields.consentObtained", "Consent Obtained"),
                    value: yesNo(data.consentObtained),
                    order: 8,
                    colSpan: 1,
                    status: data.consentObtained ? "success" : "danger",
                },
                {
                    label: L("fields.secondaryDiagnoses", "Secondary Diagnoses"),
                    value: getValue(data.secondaryDiagnoses),
                    order: 9,
                    colSpan: 1,
                },
                {
                    label: L("fields.heightWeight", "Height / Weight"),
                    value: `${getValue(data.heightCm)} cm / ${getValue(
                        data.weightKg
                    )} kg`,
                    ltr: true,
                    order: 10,
                    colSpan: 1,
                },
            ],
        },

        // =========================================================
        // DISCHARGE STATUS
        // =========================================================
        {
            id: "discharge-status",
            title: L("cards.dischargeStatus", "Discharge Status"),
            order: 6,
            colSpan: 4,

            items: [
                {
                    label: L("fields.dischargeStatus", "Discharge Status"),
                    value: dischargeStatusValue,
                    order: 1,
                    colSpan: 3,
                    type: "status",
                    status: data.isDischargeReady
                        ? "success"
                        : "danger",
                },

                {
                    label: L("fields.expectedDischarge", "Expected Discharge"),
                    value: formatDateOnly(data.expectedDischargeDate, lang),
                    order: 2,
                    colSpan: 1,
                },
                {
                    label: L("fields.actualDischarge", "Actual Discharge"),
                    value: formatDateOnly(data.dischargeDate, lang),
                    order: 3,
                    colSpan: 1,
                },
                {
                    label: L("fields.disposition", "Disposition"),
                    value: opt("dischargeDisposition", data.dischargeDisposition),
                    order: 4,
                    colSpan: 1,
                },

                {
                    label: L("fields.medicationReconciled", "Medication Reconciled"),
                    value: data.dischargeMedicationsReconciled
                        ? L("values.completed", "Completed")
                        : L("values.notCompleted", "Not Completed"),
                    order: 5,
                    colSpan: 1,
                    status: data.dischargeMedicationsReconciled
                        ? "success"
                        : "danger",
                },
                {
                    label: L("fields.educationProvided", "Education Provided"),
                    value: data.dischargeEducationProvided
                        ? L("values.completed", "Completed")
                        : L("values.notCompleted", "Not Completed"),
                    order: 6,
                    colSpan: 1,
                    status: data.dischargeEducationProvided
                        ? "success"
                        : "danger",
                },
                {
                    label: L("fields.summaryProvided", "Summary Provided"),
                    value: data.dischargeSummaryProvidedToPatient
                        ? L("values.provided", "Provided")
                        : L("values.notProvided", "Not Provided"),
                    order: 7,
                    colSpan: 1,
                    status: data.dischargeSummaryProvidedToPatient
                        ? "success"
                        : "danger",
                },
            ],
        },

        // =========================================================
        // ADDITIONAL INFORMATION
        // =========================================================
        {
            id: "additional-information",
            title: L("cards.additionalInformation", "Additional Information"),
            order: 7,
            colSpan: 5,

            items: [
                {
                    label: L("fields.mlcCase", "MLC Case"),
                    value: yesNo(data.isMedicoLegalCase),
                    order: 1,
                    colSpan: 1,
                },
                {
                    label: L("fields.vip", "VIP"),
                    value: yesNo(data.isVIP),
                    order: 2,
                    colSpan: 1,
                },
                {
                    label: L("fields.dietPreference", "Diet Preference"),
                    value: opt("dietPreference", data.dietPreference),
                    order: 3,
                    colSpan: 1,
                },

                {
                    label: L("fields.specialArrangements", "Special Arrangements"),
                    value: getValue(data.specialArrangements),
                    order: 4,
                    colSpan: 1,
                },
                {
                    label: L("fields.preferredLanguage", "Preferred Language"),
                    value: getValue(data.preferredLanguage),
                    order: 5,
                    colSpan: 1,
                },
                {
                    label: L("fields.remarks", "Remarks"),
                    value: getValue(data.remarks),
                    order: 6,
                    colSpan: 1,
                },
            ],
        },

        // =========================================================
        // CURRENT STATUS
        // =========================================================
        {
            id: "current-status",
            title: L("cards.currentStatus", "Current Status"),
            order: 8,
            colSpan: 3,

            items: [
                {
                    label: L("fields.status", "Status"),
                    value: dischargeStatusValue,
                    order: 1,
                    colSpan: 1,
                    type: "status",
                    status: data.status
                        ? "success"
                        : "warning",
                },
                {
                    label: L("fields.since", "Since"),
                    value: formatDate(data.createdOn, lang),
                    order: 2,
                    colSpan: 1,
                },
            ],
        },
    ];
};
