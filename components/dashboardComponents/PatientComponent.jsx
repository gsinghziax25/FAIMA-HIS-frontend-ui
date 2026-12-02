import React from "react";
import { FaRegCalendarPlus } from "react-icons/fa6";
import { FaMoneyCheckDollar } from "react-icons/fa6";
import { FiDownload } from "react-icons/fi";
import { PiChatsCircleBold } from "react-icons/pi";
import { IoVideocamOutline } from "react-icons/io5";
import { RxCross2 } from "react-icons/rx";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import { LuCalendarDays } from "react-icons/lu";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const getAppointmentColumns = (t) => [
  { header: t("dashboardComponentsB.patient.columns.date"), accessor: "date" },
  { header: t("dashboardComponentsB.patient.columns.time"), accessor: "time" },
  { header: t("dashboardComponentsB.patient.columns.doctor"), accessor: "doctor" },
  { header: t("dashboardComponentsB.patient.columns.department"), accessor: "department" },
  {
    header: t("dashboardComponentsB.patient.columns.status"),
    accessor: "status",
    render: (row) => (
      <span
        className={
          row.status === "Confirmed"
            ? "bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full"
            : "bg-yellow-100 text-yellow-700 font-semibold px-3 py-1 rounded-full"
        }
      >
        {t(`dashboardComponentsB.patient.status.${keySlug(row.status)}`, {
          defaultValue: row.status,
        })}
      </span>
    ),
  },
  {
    header: t("dashboardComponentsB.patient.columns.action"),
    render: (row) => (
      <div className="flex items-center gap-3">
        <button className="text-sm text-blue-600 hover:underline cursor-pointer">
          {t("common.view")}
        </button>
        {row.status === "Confirmed" ? (
          <RxCross2 className="w-5 h-5 text-red-500 cursor-pointer" />
        ) : (
          <IoVideocamOutline className="w-5 h-5 text-blue-500 cursor-pointer" />
        )}
      </div>
    ),
  },
];
const PatientComponent = () => {
  const t = useT("dashboard");
  const appointmentColumns = getAppointmentColumns(t);
  const dummyAppointments = Array.from({ length: 8 }).map((_, index) => {
    const statusOptions = ["Pending", "Confirmed"];
    const status = statusOptions[index % 2]; // alternating status
    const statusColors = {
      Pending:
        "bg-yellow-100 text-yellow-700 font-semibold px-3 py-1 rounded-full",
      Confirmed:
        "bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full",
    };

    const doctors = [
      "Dr. Smith",
      "Dr. Johnson",
      "Dr. Lee",
      "Dr. Brown",
      "Dr. Clark",
      "Dr. Lewis",
      "Dr. Walker",
      "Dr. Hall",
    ];
    const departments = [
      "Cardiology",
      "Neurology",
      "Pediatrics",
      "Orthopedics",
      "Dermatology",
      "Oncology",
      "ENT",
      "Gynecology",
    ];
    const dates = [
      "2025-10-14",
      "2025-10-15",
      "2025-10-16",
      "2025-10-17",
      "2025-10-18",
      "2025-10-19",
      "2025-10-20",
      "2025-10-21",
    ];
    const times = [
      "10:00 AM",
      "11:00 AM",
      "12:00 PM",
      "01:00 PM",
      "02:00 PM",
      "03:00 PM",
      "04:00 PM",
      "05:00 PM",
    ];

    return {
      id: index + 1,
      date: dates[index],
      time: times[index],
      doctor: doctors[index],
      department: departments[index],
      status,
    };
  });

  // Dummy BMI data for 7 days
  const bmiData = [22, 23, 22.5, 23.2, 24, 23.8, 24.5];
  const maxBMI = 30; // for scaling
  const minBMI = 20;

  // Convert data to SVG points
  const width = 300;
  const height = 150;
  const padding = 20;

  const points = bmiData
    .map((bmi, index) => {
      const x =
        (index / (bmiData.length - 1)) * (width - 2 * padding) + padding;
      const y =
        height -
        padding -
        ((bmi - minBMI) / (maxBMI - minBMI)) * (height - 2 * padding);
      return `${x},${y}`;
    })
    .join(" ");

  const cholesterolData = [180, 190, 185, 200, 195, 210, 205]; // mg/dL
  const hba1cData = [5.5, 5.7, 5.6, 6, 5.8, 6.2, 6]; // %

  const maxValue = Math.max(...cholesterolData, ...hba1cData) + 10;
  const minValue = Math.min(...cholesterolData, ...hba1cData) - 10;

  const width1 = 300;
  const height1 = 150;
  const padding1 = 20;

  // Helper to convert data to SVG points
  const toPoints = (data) =>
    data
      .map((value, index) => {
        const x =
          (index / (data.length - 1)) * (width1 - 2 * padding1) + padding1;
        const y =
          height -
          padding1 -
          ((value - minValue) / (maxValue - minValue)) *
            (height1 - 2 * padding1);
        return `${x},${y}`;
      })
      .join(" ");

  const cholesterolPoints = toPoints(cholesterolData);
  const hba1cPoints = toPoints(hba1cData);
  return (
    <>
      <h2 className="text-xl font-semibold mb-2">{t("dashboardComponentsB.patient.welcome")}</h2>

      {/* Dashboard Cards */}
      <StatsGrid
        cards={[
          {
            icon: FaRegCalendarPlus,
            title: t("dashboardComponentsB.patient.cards.upcomingAppointments"),
            value: 10,
          },
          { icon: FiDownload, title: t("dashboardComponentsB.patient.cards.reportsReady"), value: 120 },
          { icon: FaMoneyCheckDollar, title: t("dashboardComponentsB.patient.cards.pendingBills"), value: 100 },
          { icon: PiChatsCircleBold, title: t("dashboardComponentsB.patient.cards.newMessages"), value: 5 },
        ]}
      />

      <div className="mt-8">
        <div className="flex flex-col lg:flex-row  gap-5">
          <div className="pt-3 w-full md:w-[65%]">
            <div className="flex items-center justify-between">
              <div>{t("dashboardComponentsB.patient.myAppointments")}</div>
              <div>{t("dashboardComponentsB.patient.filter")}</div>
            </div>
            <DataTable columns={appointmentColumns} data={dummyAppointments} />

            <button
              className="rounded-full w-full flex items-center justify-center gap-3 border border-[#152B40] bg-white text-[#152B40] hover:bg-[#152B40] hover:text-white px-4 
                         py-3 cursor-pointer mt-5"
            >
              {" "}
              <LuCalendarDays /> {t("dashboardComponentsB.patient.scheduleNew")}
            </button>
          </div>

          <div className="pt-3 w-full md:w-[35%]">
            <div className="text-lg font-semibold mb-2">{t("dashboardComponentsB.patient.healthOverview")}</div>
            <div className="rounded-xl border border-gray-200 shadow-md mt-5 p-5 bg-white">
              <p className="text-gray-700 font-medium mb-3">
                {t("dashboardComponentsB.patient.bmiProgress")}
              </p>

              <svg width={width} height={height} className="w-full h-40">
                {/* X and Y axis */}
                <line
                  x1={padding}
                  y1={height - padding}
                  x2={width - padding}
                  y2={height - padding}
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
                <line
                  x1={padding}
                  y1={padding}
                  x2={padding}
                  y2={height - padding}
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />

                {/* Line graph */}
                <polyline
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2"
                  points={points}
                />

                {/* Dots on data points */}
                {bmiData.map((bmi, index) => {
                  const x =
                    (index / (bmiData.length - 1)) * (width - 2 * padding) +
                    padding;
                  const y =
                    height -
                    padding -
                    ((bmi - minBMI) / (maxBMI - minBMI)) *
                      (height - 2 * padding);
                  return (
                    <circle key={index} cx={x} cy={y} r={3} fill="#3B82F6" />
                  );
                })}
              </svg>

              {/* Labels */}
              <div
                dir="ltr"
                className="flex justify-between text-xs text-gray-500 mt-2 px-2"
              >
                {bmiData.map((_, index) => (
                  <span key={index}>{t("dashboardComponentsB.patient.day", { n: index + 1 })}</span>
                ))}
              </div>
            </div>

            <div className="pt-3 w-full mt-8">
              <div className="text-lg font-semibold mb-2">
                {t("dashboardComponentsB.patient.healthComparison")}
              </div>
              <div className="rounded-xl border border-gray-200 shadow-md mt-5 p-5 bg-white">
                <p className="text-gray-700 font-medium mb-3">
                  {t("dashboardComponentsB.patient.cholesterolVsHba1c")}
                </p>

                <svg width={width} height={height} className="w-full h-40">
                  {/* X and Y axis */}
                  <line
                    x1={padding}
                    y1={height - padding}
                    x2={width - padding}
                    y2={height - padding}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                  <line
                    x1={padding}
                    y1={padding}
                    x2={padding}
                    y2={height - padding}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />

                  {/* Cholesterol line - Yellow */}
                  <polyline
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="2"
                    points={cholesterolPoints}
                  />
                  {cholesterolData.map((value, index) => {
                    const x =
                      (index / (cholesterolData.length - 1)) *
                        (width - 2 * padding) +
                      padding;
                    const y =
                      height -
                      padding -
                      ((value - minValue) / (maxValue - minValue)) *
                        (height - 2 * padding);
                    return (
                      <circle
                        key={`chol-${index}`}
                        cx={x}
                        cy={y}
                        r={3}
                        fill="#FACC15"
                      />
                    );
                  })}

                  {/* HbA1c line - Blue */}
                  <polyline
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="2"
                    points={hba1cPoints}
                  />
                  {hba1cData.map((value, index) => {
                    const x =
                      (index / (hba1cData.length - 1)) * (width - 2 * padding) +
                      padding;
                    const y =
                      height -
                      padding -
                      ((value - minValue) / (maxValue - minValue)) *
                        (height - 2 * padding);
                    return (
                      <circle
                        key={`hba1c-${index}`}
                        cx={x}
                        cy={y}
                        r={3}
                        fill="#3B82F6"
                      />
                    );
                  })}
                </svg>

                {/* Labels */}
                <div
                dir="ltr"
                className="flex justify-between text-xs text-gray-500 mt-2 px-2"
              >
                  {cholesterolData.map((_, index) => (
                    <span key={index}>{t("dashboardComponentsB.patient.day", { n: index + 1 })}</span>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex gap-4 mt-3">
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
                    <span className="text-xs text-gray-600">
                      {t("dashboardComponentsB.patient.cholesterol")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                    <span className="text-xs text-gray-600">
                      {t("dashboardComponentsB.patient.hba1c")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PatientComponent;
