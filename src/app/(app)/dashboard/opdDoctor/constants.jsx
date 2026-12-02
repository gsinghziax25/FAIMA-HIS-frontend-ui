import { MdRemoveRedEye } from "react-icons/md";
import { BsPlusSquare } from "react-icons/bs";
import { useT } from "@/lib/i18n/useT";

// `t` is the `opd` module translator. Helpers that other screens still call without it
// fall back to the English text.
const L = (t, key, en) => (t ? t(key) : en);

export const getGenderLabel = (g, t) => {
  if (g === 0) return L(t, "doctorList.gender.male", "Male");
  if (g === 1) return L(t, "doctorList.gender.female", "Female");
  if (g === 2) return L(t, "doctorList.gender.others", "Others");
  return "-";
};
export const getDoctorColumns = (
  selectedPatients,
  currentData,
  setSelectedPatients,
  router,
  t
) => [
  // {
  //   header: (
  //     <input
  //       type="checkbox"
  //       className="cursor-pointer w-4 h-4 accent-(--primary-red)"
  //       checked={
  //         selectedPatients.length === currentData.length &&
  //         currentData.length > 0
  //       }
  //       onChange={(e) => {
  //         if (e.target.checked) {
  //           setSelectedPatients(currentData.map((p) => p.id));
  //         } else {
  //           setSelectedPatients([]);
  //         }
  //       }}
  //     />
  //   ),
  //   accessor: "select",
  //   render: (row) => (
  //     <input
  //       type="checkbox"
  //       className="cursor-pointer  w-4 h-4 accent-(--primary-red)"
  //       checked={selectedPatients.includes(row.id)}
  //       onChange={(e) => {
  //         if (e.target.checked) {
  //           setSelectedPatients((prev) => [...prev, row.id]);
  //         } else {
  //           setSelectedPatients((prev) => prev.filter((id) => id !== row.id));
  //         }
  //       }}
  //     />
  //   ),
  // },
  // {
  //   header: "Appointment No.",
  //   accessor: "appointmentNo",
  //   sortable: true,
  // },
  {
    header: t("doctorList.columns.aptNo"),
    accessor: "appointmentNo",
    sortable: true,
    render: (row) => (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-md font-semibold text-primary">
            <bdi>{row.appointmentNo || "-"}</bdi>
          </span>

          {row?.isWalkIn === true && (
            <span className="inline-flex items-center rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-700 ring-1 ring-inset ring-orange-200">
              {t("doctorList.columns.walkIn")}
            </span>
          )}
        </div>

        <span className="text-xs text-gray-500">
          {row.appointmentType || "-"}
        </span>
        <div className="flex">
            <span className="text-md font-semibold text-primary"><bdi>{row?.visitNumber || ""}</bdi></span>
          </div>
      </div>
    ),
  },

  {
    header: t("doctorList.columns.patientName"),
    accessor: "name",
    sortable: true,
    columnSearchable: true,
    render: (row) => {
      const phoneNumber = row?.patient?.contactNumber
          ? String(row.patient.contactNumber)
          : "";

        const displayPhone = row?.patient?.isConfidential
          ? `xxxxxx${phoneNumber.slice(-4)}`
          : phoneNumber;
      return (
        <div className="flex flex-col">
          <span className="capitalize text-semibold">{row.name}</span>
          {row?.nameArabic && (
            <span dir="rtl" className="text-sm text-gray-500 text-start">
              {row.nameArabic}
            </span>
          )}
          <div className="">
            <span className="text-sm text-gray-500">
              <bdi>{row?.patient?.mrnNumber || "-"}</bdi>
            </span>
          </div>
          <div className="flex items-center text-sm text-gray-500 mb-1 mt-0.5">
            <span className="me-1">
              <Phone className="w-3 h-3" />
            </span>
            <bdi>{displayPhone || "-"}</bdi>
          </div>
          <div className="flex shrink-0 items-center gap-1">
              {row?.patient?.isVIP && (
                <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-700 ring-1 ring-inset ring-purple-200">
                  {t("doctorList.columns.vip")}
                </span>
              )}

              {row?.patient?.isConfidential && (
                <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-yellow-600 ring-1 ring-inset ring-yellow-300">
                  {t("doctorList.columns.confidential")}
                </span>
              )}
            </div>
        </div>
      );
    },
  },
  {
    header: t("doctorList.columns.provider"),
    accessor: "provider",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("doctorList.columns.appointmentType"),
    accessor: "appointmentType",
    sortable: true,
  },
  {
    header: t("doctorList.columns.dateTime"),
    accessor: "date",
    sortable: true,
    render: (row) => {
      return (
        <div className="flex flex-col">
          <span>{row.date}</span>
          <span className="text-sm text-gray-500">
            {t("doctorList.columns.time")}: <bdi>{row.time}</bdi>
          </span>
        </div>
      );
    },
  },
  {
    header: t("doctorList.columns.status"),
    accessor: "finalStatus",
    render: (row) => {
      return <StatusBadge status={row.finalStatus} />;
    },
  },
  {
    header: t("doctorList.columns.action"),
    accessor: "",
    render: (row) => {
      return (
        <>
          {row.finalStatus !== "Confirmed" && row.finalStatus !== "Checked In" ? (
            <div className="flex ms-5">
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/dashboard/opdDoctor/add?patientId=${row?.patientId}&opVisitId=${row?.opdAppointmentId}&opdAppId=${row?.OPDAppointmentId}&AppointmentNumber=${row.appointmentNo}&OpdAppointmentId=${row.id}`
                  )
                }
                className="cursor-pointer transition hover:scale-110"
              >
                <BsPlusSquare className="w-5 h-5 text-(--primary-red)" />
              </button>
            </div>
          ) : (
            <div className="flex ms-5">--</div>
          )}
        </>
      );
    },
  },
];

import { FaArrowRight, FaPlus } from "react-icons/fa";
import { Phone } from "lucide-react";
import StatusBadge from "../appointmentCreation/components/StatusBadge";

export const InfoCard = ({ icon: Icon, title, value, arrow }) => (
  <div className="flex items-center justify-between p-3 border border-[#E5E5E5] rounded-lg bg-white gap-2">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full bg-[#F5F5F5]">
        <Icon className="text-base text-red-500" />
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-gray-900 truncate">
          {title}
        </p>

        <p className="text-xs text-[#747474] truncate">{value}</p>
      </div>
    </div>
    {arrow && (
      <button className="flex items-center justify-center w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
        <FaArrowRight className="w-3 h-3 text-gray-500 rtl:rotate-180" />
      </button>
    )}
  </div>
);

// ─── VitalRow ─────────────────────────────────────────────────────────────────
export const VitalRow = ({
  icon: Icon,
  title,
  value,
  dotColor = "#6b7280",
}) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-gray-400" />
      <p className="text-[14px] font-medium text-[#747474] truncate">{title}</p>
    </div>
    <div className="flex items-center gap-2">
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      <span className="text-[14px] font-medium text-[#747474] truncate">
        {value}
      </span>
    </div>
  </div>
);

export const SectionHeader = ({ icon: Icon, title, onAdd }) => {
  const t = useT("opd");
  return (
    <div className="flex items-center justify-between border-b border-gray-200 p-4">
      <h1 className="md:text-xl text-lg font-semibold flex items-center gap-2">
        <Icon className="w-4 h-4 text-red-500" />
        {title}
      </h1>

      {onAdd && (
        <button
          onClick={onAdd}
          className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
        >
          <FaPlus className="w-3 h-3" />
          {t("common.add")}
        </button>
      )}
    </div>
  );
};

export const getDiagnosisFields = (doctorTypeOptions, t) => [
  {
    name: "name",
    type: "select",
    label: L(t, "doctorList.forms.diagnosis.name", "Diagnosis Name"),
    placeholder: L(
      t,
      "doctorList.forms.diagnosis.namePlaceholder",
      "Search or enter diagnosis..."
    ),
    required: true,
    gridCols: 2,
    options: doctorTypeOptions,
  },

  {
    name: "type",
    type: "text",
    label: L(t, "doctorList.forms.diagnosis.type", "Diagnosis Type"),
    required: true,
    gridCols: 1,
  },
];
export const getPrescriptionColumns = (t) => [
  { header: L(t, "doctorList.forms.prescription.medicineName", "Medicine Name"), accessor: "id" },
  { header: L(t, "doctorList.forms.prescription.dosage", "Dosage"), accessor: "patient" },
  { header: L(t, "doctorList.forms.prescription.frequency", "Frequency"), accessor: "patient" },
  { header: L(t, "doctorList.forms.prescription.duration", "Duration"), accessor: "Duration" },
  { header: L(t, "doctorList.forms.prescription.instructions", "Instructions"), accessor: "Duration" },
  {
    header: L(t, "doctorList.columns.action", "Action"),
    accessor: "action",
    render: () => (
      <button className="text-blue-500 underline">
        {L(t, "common.view", "View")}
      </button>
    ),
  },
];

// Legacy English-only export; pass `t` to getPrescriptionColumns for localized headers.
export const prescriptionColumns = getPrescriptionColumns();

export const getPrescriptionForm = (medicineOptions, t) => [
  {
    name: "name",
    type: "select",
    label: L(t, "doctorList.forms.prescription.medicineName", "Medicine Name"),
    placeholder: L(
      t,
      "doctorList.forms.prescription.medicinePlaceholder",
      "e.g. Ibuprofen 400mg"
    ),
    required: true,
    gridCols: 2,
    options: medicineOptions,
  },
  {
    name: "dosage",
    type: "text",
    label: L(t, "doctorList.forms.prescription.dosage", "Dosage"),
    placeholder: L(t, "doctorList.forms.prescription.dosagePlaceholder", "e.g. 1-0-1"),
    required: true,
    gridCols: 1,
  },
  {
    name: "frequency",
    type: "text",
    label: L(t, "doctorList.forms.prescription.frequency", "Frequency"),
    placeholder: L(
      t,
      "doctorList.forms.prescription.frequencyPlaceholder",
      "e.g. Daily / BD / PRN"
    ),
    required: true,
    gridCols: 1,
  },
  {
    name: "duration",
    type: "text",
    label: L(t, "doctorList.forms.prescription.duration", "Duration"),
    placeholder: L(t, "doctorList.forms.prescription.durationPlaceholder", "e.g. 5 Days"),
    required: true,
    gridCols: 1,
  },
  {
    name: "notes",
    type: "text",
    label: L(t, "doctorList.forms.prescription.notes", "Instructions / Notes"),
    placeholder: L(
      t,
      "doctorList.forms.prescription.notesPlaceholder",
      "Take after food, avoid alcohol..."
    ),
    required: false,
    gridCols: 3,
  },
];

export const investigationsFormColumns = (investigationsOptions, t) => [
  { header: L(t, "doctorList.forms.investigation.name", "Investigations Name"), accessor: "id" },
  { header: L(t, "doctorList.forms.prescription.dosage", "Dosage"), accessor: "patient" },
  { header: L(t, "doctorList.forms.prescription.frequency", "Frequency"), accessor: "patient" },
  { header: L(t, "doctorList.forms.prescription.duration", "Duration"), accessor: "Duration" },
  { header: L(t, "doctorList.forms.prescription.instructions", "Instructions"), accessor: "Duration" },
  {
    header: L(t, "doctorList.columns.action", "Action"),
    accessor: "action",
    render: () => (
      <button className="text-blue-500 underline">
        {L(t, "common.view", "View")}
      </button>
    ),
  },
];
