import React from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { MdAddCircleOutline, MdOutlineAssignmentInd } from "react-icons/md";
import { PiUploadSimpleBold } from "react-icons/pi";
import { TbRefresh } from "react-icons/tb";
import { FaBed } from "react-icons/fa";
import { SiSmartthings } from "react-icons/si";
import { FaMaskVentilator } from "react-icons/fa6";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";

const IcuManagementComponent = () => {
    const t = useT("dashboard");
    const tv = (group, value) =>
        t(`dashboardComponentsC.icu.${group}.${keySlug(value)}`, { defaultValue: value });
    // Dummy data for tables
    const patientData = [
        { id: "P001", name: "John Doe", bedNo: "ICU-101", condition: "Stable", doctor: "Dr. Smith", status: "Stable" },
        { id: "P002", name: "Jane Smith", bedNo: "ICU-102", condition: "Critical", doctor: "Dr. Alice", status: "Critical" },
        { id: "P003", name: "Mike Johnson", bedNo: "ICU-103", condition: "On Ventilator", doctor: "Dr. Clara", status: "On Ventilator" },
    ];

    const staffData = [
        { name: "Dr. Smith", role: "ICU Doctor", shift: "Morning", status: "Active" },
        { name: "Nurse Amy", role: "ICU Nurse", shift: "Evening", status: "On Call" },
        { name: "Dr. Bob", role: "ICU Doctor", shift: "Night", status: "Busy" },
    ];

    // Bed availability data
    const bedStatusCounts = {
        Available: 30,
        Occupied: 50,
        Isolation: 20,
    };

    const totalBeds = Object.values(bedStatusCounts).reduce((a, b) => a + b, 0);

    const bedPercentages = {
        Available: (bedStatusCounts.Available / totalBeds) * 100,
        Occupied: (bedStatusCounts.Occupied / totalBeds) * 100,
        Isolation: (bedStatusCounts.Isolation / totalBeds) * 100,
    };

    const radius = 14;
    const circumference = 2 * Math.PI * radius;

    const availableLength = (bedPercentages.Available / 100) * circumference;
    const occupiedLength = (bedPercentages.Occupied / 100) * circumference;
    const isolationLength = (bedPercentages.Isolation / 100) * circumference;

    const statusColors = {
        Stable: "text-green-500",
        Critical: "text-red-500",
        "On Ventilator": "text-yellow-500",
        Active: "text-green-500",
        Busy: "text-red-500",
        "On Call": "text-yellow-500",
    };

    const bedColors = {
        Available: "#22c55e", // green
        Occupied: "#ef4444",  // red
        Isolation: "#facc15", // yellow
    };


    return (
        <div className="p-4">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <h2 className="text-xl font-semibold mb-2">{t("dashboardComponentsC.shared.welcomeBack")}</h2>
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex items-center gap-1 cursor-pointer">
                        <MdAddCircleOutline />
                        <p>{t("dashboardComponentsC.icu.admitNew")}</p>
                    </div>
                    <div className="flex items-center gap-1 cursor-pointer">
                        <MdOutlineAssignmentInd />
                        <p>{t("dashboardComponentsC.icu.assignStaff")}</p>
                    </div>
                    <div className="flex items-center gap-1 cursor-pointer">
                        <PiUploadSimpleBold />
                        <p>{t("dashboardComponentsC.icu.generateReport")}</p>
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
                    { icon: FaBed, title: t("dashboardComponentsC.icu.stats.totalBeds"), value: totalBeds },
                    { icon: FaBed, title: t("dashboardComponentsC.icu.stats.occupiedBeds"), value: bedStatusCounts.Occupied },
                    { icon: SiSmartthings, title: t("dashboardComponentsC.icu.stats.critical"), value: 32 },
                    { icon: FaMaskVentilator, title: t("dashboardComponentsC.icu.stats.ventilator"), value: 50 },
                    { icon: MdOutlineAssignmentInd, title: t("dashboardComponentsC.icu.stats.staffOnDuty"), value: 50 },
                ]}
            />

            <div className="flex flex-col lg:flex-row gap-5 mt-8">
                {/* Left side: Tables */}
                <div className="w-full md:w-[65%]">
                    {/* Patient Status Table */}
                    {/* Patient Status Table */}
                    <h3 className="text-lg font-semibold mb-2">{t("dashboardComponentsC.icu.patientStatus")}</h3>
                    <div className="overflow-x-auto bg-white shadow-md rounded-xl">
                        <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                            <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.patientId")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.name")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.bedNo")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.condition")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.assignedDoctor")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.shared.status")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.shared.action")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {patientData.map((row, idx) => (
                                    <tr key={idx} className="border-b hover:bg-gray-50">
                                        <td className="px-6 py-3 font-medium"><bdi>{row.id}</bdi></td>
                                        <td className="px-6 py-3">{row.name}</td>
                                        <td className="px-6 py-3 font-medium"><bdi>{row.bedNo || "-"}</bdi></td> {/* Bed No. */}
                                        <td className="px-6 py-3">{tv("status", row.condition)}</td>
                                        <td className="px-6 py-3">{row.doctor}</td>
                                        <td className={`px-6 py-3 font-medium ${statusColors[row.status]}`}>{tv("status", row.status)}</td>
                                        <td className="px-6 py-3">
                                            <button className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                                                {t("common.view")}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>


                    {/* Staff Duty Roster */}
                    <h3 className="text-lg font-semibold mt-8 mb-2">{t("dashboardComponentsC.icu.staffRoster")}</h3>
                    <div className="overflow-x-auto bg-white shadow-md rounded-xl">
                        <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                            <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.staffName")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.role")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.icu.cols.shift")}</th>
                                    <th className="px-6 py-3">{t("dashboardComponentsC.shared.status")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {staffData.map((row, idx) => (
                                    <tr key={idx} className="border-b hover:bg-gray-50">
                                        <td className="px-6 py-3 font-medium">{row.name}</td>
                                        <td className="px-6 py-3">{tv("roles", row.role)}</td>
                                        <td className="px-6 py-3">{tv("shifts", row.shift)}</td>
                                        <td className={`px-6 py-3 font-medium ${statusColors[row.status]}`}>{tv("status", row.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right side: Bed Availability */}
                <div className="w-full md:w-[35%]">
                    <h2 className="text-lg font-semibold mb-2">{t("dashboardComponentsC.icu.bedAvailability")}</h2>
                    <div className="bg-white rounded-lg p-6">
                        <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
                            {/* Left: labels */}
                            <div className="flex flex-col gap-2">
                                {Object.keys(bedStatusCounts).map((key) => (
                                    <p key={key}>
                                        <span className="font-bold">  {tv("beds", key)}: </span> <br />
                                        <span style={{ color: bedColors[key] }}> <bdi>{bedStatusCounts[key]} ({bedPercentages[key].toFixed(1)}%)</bdi> </span>
                                    </p>
                                ))}
                            </div>

                            {/* Right: Circle */}
                            <div className="w-36 h-36 relative flex items-center justify-center">
                                <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r={radius} stroke="#e5e7eb" strokeWidth="8" fill="transparent" />

                                    <circle
                                        cx="18"
                                        cy="18"
                                        r={radius}
                                        stroke={bedColors.Available}
                                        strokeWidth="8"
                                        fill="transparent"
                                        strokeDasharray={`${availableLength} ${circumference}`}
                                        strokeDashoffset={0}
                                    />
                                    <circle
                                        cx="18"
                                        cy={18}
                                        r={radius}
                                        stroke={bedColors.Occupied}
                                        strokeWidth="8"
                                        fill="transparent"
                                        strokeDasharray={`${occupiedLength} ${circumference}`}
                                        strokeDashoffset={-availableLength}
                                    />
                                    <circle
                                        cx="18"
                                        cy={18}
                                        r={radius}
                                        stroke={bedColors.Isolation}
                                        strokeWidth="8"
                                        fill="transparent"
                                        strokeDasharray={`${isolationLength} ${circumference}`}
                                        strokeDashoffset={-(availableLength + occupiedLength)}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
                                    {t("dashboardComponentsC.icu.totalBedsLabel", { count: totalBeds })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IcuManagementComponent;
