import React from 'react';
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { MdAddCircleOutline } from 'react-icons/md';
import { RiWalkFill } from "react-icons/ri";
import { FaEllipsisH } from "react-icons/fa";
import { FaRegFileLines } from "react-icons/fa6";
import { TbRefresh, TbUrgent } from "react-icons/tb";
import { FaBed } from "react-icons/fa6";
import { FaAmbulance } from "react-icons/fa";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";

const EmergencyManagementComponent = () => {
    const t = useT("dashboard");
    const tv = (group, value) =>
        t(`dashboardComponentsC.emergency.${group}.${keySlug(value)}`, { defaultValue: value });
    // Centralized dummy data
    const data = {
        triage: [
            { level: "Critical", patient: "John Doe", waitTime: "5 mins", color: "text-red-500" },
            { level: "Urgent", patient: "Jane Smith", waitTime: "15 mins", color: "text-yellow-500" },
            { level: "Normal", patient: "Michael Brown", waitTime: "30 mins", color: "text-green-500" },
        ],
        currentCases: [
            { id: "EC001", name: "John Doe", age: 45, condition: "Critical", doctor: "Dr. Alice", status: "In Treatment", color: "text-green-500" },
            { id: "EC002", name: "Jane Smith", age: 30, condition: "Critical", doctor: "Dr. Bob", status: "Critical", color: "text-red-500" },
            { id: "EC003", name: "Michael Brown", age: 50, condition: "Urgent", doctor: "Dr. Clara", status: "Awaiting X-ray", color: "text-yellow-500" },
        ],
        staffOnDuty: [
            { doctor: "Dr. Alice", department: "Cardiology", status: "Available", patients: 3 },
            { doctor: "Dr. Bob", department: "Neurology", status: "Busy", patients: 5 },
            { doctor: "Dr. Clara", department: "Orthopedics", status: "On Call", patients: 2 },
        ],
        resources: [
            { label: "ER Beds In Progress", value: 70, color: "bg-green-500" },
            { label: "Ventilators", value: 50, color: "bg-red-500" },
            { label: "Ambulances On Duty", value: 80, color: "bg-blue-500" },
            { label: "Lab Slots Available", value: 60, color: "bg-yellow-500" },
        ],
        alerts: [
            "New emergency case registered (ER-1030)",
            "Blood supply below threshold (O-)",
            "Ambulance ETA 3 mins (Accident case #ER-1028)",
            "Ambulance ETA 3 mins (Accident case #ER-1028)",
        ]
    };

    return (
        <>
            <div className="flex flex-col md:flex-row justify-between items-center">
                <h2 className="text-xl font-semibold mb-2">{t("dashboardComponentsC.shared.welcomeBack")}</h2>
                <div className="flex flex-col md:flex-row justify-between items-center gap-3">
                    <div className="flex items-center gap-1 cursor-pointer">
                        <MdAddCircleOutline />
                        <p>{t("dashboardComponentsC.emergency.addCase")}</p>
                    </div>
                    <div className="flex items-center gap-1 cursor-pointer">
                        <FaRegFileLines />
                        <p>{t("dashboardComponentsC.emergency.viewAllCases")}</p>
                    </div>
                    <div className="flex items-center gap-1 cursor-pointer">
                        <TbRefresh />
                        <p>{t("dashboardComponentsC.shared.refresh")}</p>
                    </div>
                </div>
            </div>

            {/* Dashboard Cards */}
            <StatsGrid
                cards={[
                    { icon: TbUrgent, title: t("dashboardComponentsC.emergency.stats.activeCases"), value: 90 },
                    { icon: RiWalkFill, title: t("dashboardComponentsC.emergency.stats.critical"), value: 12 },
                    { icon: FaAmbulance, title: t("dashboardComponentsC.emergency.stats.ambulances"), value: 32 },
                    { icon: FaBed, title: t("dashboardComponentsC.emergency.stats.erBeds"), value: 50 },
                ]}
            />

            <div className="mt-8 flex flex-col lg:flex-row gap-5">
                {/* Left Section */}
                <div className="pt-3 w-full md:w-[65%]">
                    {/* Triage Status */}
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">{t("dashboardComponentsC.emergency.triageOverview")}</h3>
                    </div>
                    <div className="overflow-x-auto bg-white shadow-md rounded-xl mt-5">
                        <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                            <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.triageLevel")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.patient")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.avgWait")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.triage.map((row, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                        <td className={`px-6 py-3 font-medium ${row.color}`}>{tv("levels", row.level)}</td>
                                        <td className="px-6 py-3">{row.patient}</td>
                                        <td className="px-6 py-3">{row.waitTime}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Current Emergency Cases */}
                    <div className="mt-8">
                        <h3 className="text-lg font-semibold">{t("dashboardComponentsC.emergency.currentCases")}</h3>
                    </div>
                    <div className="overflow-x-auto bg-white shadow-md rounded-xl mt-5">
                        <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                            <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.caseId")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.patientName")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.age")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.condition")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.assignedDoctor")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.shared.status")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.shared.action")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.currentCases.map((row, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                        <td className="px-6 py-3 font-medium"><bdi>{row.id}</bdi></td>
                                        <td className="px-6 py-3">{row.name}</td>
                                        <td className="px-6 py-3">{row.age}</td>
                                        <td className="px-6 py-3">{tv("levels", row.condition)}</td>
                                        <td className="px-6 py-3">{row.doctor}</td>
                                        <td className={`px-6 py-3 font-medium ${row.color}`}>{tv("caseStatus", row.status)}</td>
                                        <td className="px-6 py-3 cursor-pointer"><FaEllipsisH /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Doctor & Staff On-Duty Panel */}
                    <div className="mt-8">
                        <h3 className="text-lg font-semibold">{t("dashboardComponentsC.emergency.staffPanel")}</h3>
                    </div>
                    <div className="overflow-x-auto bg-white shadow-md rounded-xl mt-5">
                        <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                            <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.doctor")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.department")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.currentStatus")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.emergency.cols.assignedPatients")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.staffOnDuty.map((row, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                        <td className="px-6 py-3 font-medium">{row.doctor}</td>
                                        <td className="px-6 py-3">{row.department}</td>
                                        <td className="px-6 py-3 font-medium">
                                            <span
                                                className={
                                                    row.status === "Available"
                                                        ? "text-green-500"
                                                        : row.status === "Busy"
                                                            ? "text-red-500"
                                                            : row.status === "On Call"
                                                                ? "text-yellow-500"
                                                                : "text-gray-600" // fallback
                                                }
                                            >
                                                {tv("staffStatus", row.status)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-3">{row.patients}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Section */}
                <div className="pt-3 w-full md:w-[35%]">
                    {/* Resource Availability */}
                    <h2 className="text-lg font-semibold mb-2">{t("dashboardComponentsC.emergency.resourceAvailability")}</h2>
                    <div className="bg-white rounded-lg p-6">
                        <div className="flex flex-col gap-4">
                            {data.resources.map((resource, index) => (
                                <div key={index}>
                                    <p className="text-sm font-medium mb-1">{tv("resources", resource.label)}</p>
                                    <div className="w-full bg-gray-200 rounded-full h-4">
                                        <div
                                            className={`h-4 rounded-full ${resource.color}`}
                                            style={{ width: `${resource.value}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Alerts & Notifications */}
                    <h2 className="text-lg font-semibold mb-2 mt-8">{t("dashboardComponentsC.emergency.alerts")}</h2>
                    <div className="bg-white rounded-lg p-6">
                        <div className="flex flex-col gap-3">
                            {data.alerts.map((alert, index) => (
                                <div
                                    key={index}
                                    className="bg-yellow-50 border-s-4 border-yellow-400 p-3 text-sm rounded-md shadow-sm"
                                >
                                    {alert}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EmergencyManagementComponent;
