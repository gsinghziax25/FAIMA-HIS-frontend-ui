import React from 'react';
import { RiTestTubeLine } from "react-icons/ri";
import { FaHeartbeat } from 'react-icons/fa';
import { MdMedication, MdAddCircleOutline } from 'react-icons/md';
import { FaRegFileLines } from "react-icons/fa6";
import { BiTask } from 'react-icons/bi';
import { TbRefresh } from "react-icons/tb";
import Link from 'next/link';
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const LabManagementComponent = () => {
    const t = useT("dashboard");
    const statusLabel = (status) =>
        t(`dashboardComponentsB.labManagement.status.${keySlug(status)}`, { defaultValue: status });
    const priorityLabel = (priority) =>
        t(`dashboardComponentsB.labManagement.priority.${keySlug(priority)}`, { defaultValue: priority });
    // Dummy test order data
    const testOrders = [
        {
            id: "TST001",
            patientName: "John Doe",
            testType: "Blood Test",
            technician: "Alice Smith",
            status: "Complete",
            priority: "High",
        },
        {
            id: "TST002",
            patientName: "Jane Miller",
            testType: "Urine Test",
            technician: "David Johnson",
            status: "Pending",
            priority: "Medium",
        },
        {
            id: "TST003",
            patientName: "Michael Brown",
            testType: "X-Ray",
            technician: "Rachel Green",
            status: "In Progress",
            priority: "High",
        },
        {
            id: "TST004",
            patientName: "Emily Clark",
            testType: "CT Scan",
            technician: "Robert Davis",
            status: "Pending",
            priority: "Low",
        },
    ];

    // Dummy technician performance data
    const technicianPerformance = [
        { name: "Alice Smith", completed: 25, avgTime: "1h 20m" },
        { name: "David Johnson", completed: 18, avgTime: "1h 45m" },
        { name: "Rachel Green", completed: 30, avgTime: "1h 10m" },
        { name: "Robert Davis", completed: 15, avgTime: "2h 00m" },
    ];

    // Status and Priority color maps
    const statusColors = {
        Complete: "bg-green-100 text-green-700",
        Pending: "bg-yellow-100 text-yellow-700",
        "In Progress": "bg-blue-100 text-blue-700",
    };

    const priorityColors = {
        High: "bg-red-100 text-red-700",
        Medium: "bg-orange-100 text-orange-700",
        Low: "bg-gray-100 text-gray-700",
    };
    const statusColors2 = {
        Pending: "bg-yellow-500",
        "In Progress": "bg-blue-500",
        Complete: "bg-green-500",
        fallback: "bg-gray-300",
    };
    // Compute status counts from testOrders
    const statusCounts = testOrders.reduce((acc, test) => {
        acc[test.status] = (acc[test.status] || 0) + 1;
        return acc;
    }, {});
    const totalTests = Object.values(statusCounts).reduce((a, b) => a + b, 0);

    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);
    const pending = (statusCounts.Pending || 0) / total;
    const inProgress = (statusCounts["In Progress"] || 0) / total;
    const complete = (statusCounts.Complete || 0) / total;
    const radius = 14; // as in your SVG
    const circumference = 2 * Math.PI * radius;

    const pendingLength = pending * circumference;
    const inProgressLength = inProgress * circumference;
    const completeLength = complete * circumference;
    const alerts = [
        {
            type: "error",
            title: t("dashboardComponentsB.labManagement.alerts.resultDelayed.title"),
            message: t("dashboardComponentsB.labManagement.alerts.resultDelayed.message", { name: "John Doe" }),
            time: t("dashboardComponentsB.labManagement.alerts.minutesAgo", { count: 10 }),
        },
        {
            type: "warning",
            title: t("dashboardComponentsB.labManagement.alerts.lowStock.title"),
            message: t("dashboardComponentsB.labManagement.alerts.lowStock.message"),
            time: t("dashboardComponentsB.labManagement.alerts.minutesAgo", { count: 30 }),
        },
        {
            type: "info",
            title: t("dashboardComponentsB.labManagement.alerts.newRequest.title"),
            message: t("dashboardComponentsB.labManagement.alerts.newRequest.message", { name: "Michael Brown" }),
            time: t("dashboardComponentsB.labManagement.alerts.hoursAgo", { count: 1 }),
        },
    ];

    return (
        <>
            <div className="flex flex-col md:flex-row justify-between items-center">
                <h2 className="text-xl font-semibold mb-2">{t("dashboardComponentsB.labManagement.welcome")}</h2>
                <div className="flex flex-col md:flex-row justify-between items-center gap-3">
                    <div className="flex items-center gap-1">
                        <MdAddCircleOutline />
                        <p>{t("dashboardComponentsB.labManagement.actions.addTestOrder")}</p>
                    </div>
                    <div className="flex items-center gap-1">
                        <FaRegFileLines />
                        <p>{t("dashboardComponentsB.labManagement.actions.generateReport")}</p>
                    </div>
                    <div className="flex items-center gap-1">
                        <TbRefresh />
                        <p>{t("dashboardComponentsB.labManagement.actions.refresh")}</p>
                    </div>
                </div>
            </div>
            {/* Dashboard Cards */}
            <StatsGrid
                cards={[
                    { icon: RiTestTubeLine, title: t("dashboardComponentsB.labManagement.cards.totalTestsToday"), value: 90 },
                    { icon: MdMedication, title: t("dashboardComponentsB.labManagement.cards.testsInProgress"), value: 12 },
                    { icon: FaHeartbeat, title: t("dashboardComponentsB.labManagement.cards.patientsAwaitingResults"), value: 32 },
                    { icon: BiTask, title: t("dashboardComponentsB.labManagement.cards.reportsReady"), value: 50 },
                ]}
            />

            <div className="mt-8">
                <div className="flex flex-col lg:flex-row gap-5">
                    <div className="pt-3 w-full md:w-[65%]">
                        {/* Recent Test Orders Table */}
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">
                                {t("dashboardComponentsB.labManagement.recentOrders.title")}
                            </h3>
                            <button className="text-sm text-[#446986] hover:underline">
                                {t("dashboardComponentsB.labManagement.recentOrders.filter")}
                            </button>
                        </div>

                        <div className="overflow-x-auto bg-white shadow-md rounded-xl mt-5">
                            <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                                <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                    <tr>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.testId")}</th>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.patientName")}</th>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.testType")}</th>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.technician")}</th>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.status")}</th>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.priority")}</th>
                                        <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.recentOrders.columns.action")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {testOrders.map((test, index) => (
                                        <tr
                                            key={index}
                                            className="border-b hover:bg-gray-50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-3 font-medium text-gray-800"><bdi>{test.id}</bdi></td>
                                            <td className="px-6 py-3">{test.patientName}</td>
                                            <td className="px-6 py-3">{test.testType}</td>
                                            <td className="px-6 py-3">{test.technician}</td>
                                            <td className="px-6 py-3">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[test.status]}`}
                                                >
                                                    {statusLabel(test.status)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${priorityColors[test.priority]}`}
                                                >
                                                    {priorityLabel(test.priority)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <Link
                                                    href="#"
                                                    className="text-white bg-[#446986] hover:bg-[#152B40] px-3 py-1 rounded-md text-xs font-medium transition-colors"
                                                >
                                                    {t("common.view")}
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Technician Performance Summary */}
                        <div className="mt-8">
                            <h2 className="text-lg font-semibold">{t("dashboardComponentsB.labManagement.technicianPerformance.title")}</h2>
                            <div className="overflow-x-auto bg-white shadow-md rounded-xl mt-5">
                                <table className="min-w-full text-sm text-start text-gray-600 border-collapse">
                                    <thead className="bg-[#E4F5F5] text-black uppercase text-xs sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.technicianPerformance.columns.technician")}</th>
                                            <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.technicianPerformance.columns.completed")}</th>
                                            <th className="px-6 py-3">{t("dashboardComponentsB.labManagement.technicianPerformance.columns.avgTime")}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {technicianPerformance.map((tech, index) => (
                                            <tr
                                                key={index}
                                                className="border-b hover:bg-gray-50 transition-colors duration-200"
                                            >
                                                <td className="px-6 py-3 font-medium text-gray-800">{tech.name}</td>
                                                <td className="px-6 py-3">{tech.completed}</td>
                                                <td className="px-6 py-3"><bdi>{tech.avgTime}</bdi></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="pt-3 w-full md:w-[35%]">
                        <h2 className="text-lg font-semibold mb-2">{t("dashboardComponentsB.labManagement.statusOverview.title")}</h2>
                        <div className="bg-white rounded-lg p-6">
                            <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
                                {/* Left: Labels */}
                                <div className="flex flex-col gap-2">
                                    {/* Total number of tests */}
                                    <p className="font-semibold">
                                        {t("dashboardComponentsB.labManagement.statusOverview.totalTests")}: <bdi>{totalTests}</bdi>
                                    </p>

                                    {/* Status counts with percentages */}
                                    {Object.keys(statusCounts).map((status) => {
                                        const count = statusCounts[status];
                                        const percentage = ((count / totalTests) * 100).toFixed(1); // 1 decimal
                                        const color = statusColors2[status] || statusColors2.fallback;

                                        return (
                                            <p key={status} className="font-medium" style={{ color }}>
                                                {statusLabel(status)}: <bdi>{count} ({percentage}%)</bdi>
                                            </p>
                                        );
                                    })}
                                </div>
                                {/* Right: Colored Border Circle */}
                                <div className="w-34 h-34 relative flex items-center justify-center">
                                    <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
                                        {/* Base Circle */}
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r="14" // reduced from 16 to fit stroke inside
                                            stroke="#e5e7eb"
                                            strokeWidth="8"
                                            fill="transparent"
                                        />
                                        {/* Pending */}
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r={radius}
                                            stroke="#facc15"
                                            strokeWidth="8"
                                            fill="transparent"
                                            strokeDasharray={`${pendingLength} ${circumference}`}
                                            strokeDashoffset={0}
                                        />

                                        <circle
                                            cx="18"
                                            cy="18"
                                            r={radius}
                                            stroke="#3b82f6"
                                            strokeWidth="8"
                                            fill="transparent"
                                            strokeDasharray={`${inProgressLength} ${circumference}`}
                                            strokeDashoffset={-pendingLength}
                                        />

                                        <circle
                                            cx="18"
                                            cy="18"
                                            r={radius}
                                            stroke="#22c55e"
                                            strokeWidth="8"
                                            fill="transparent"
                                            strokeDasharray={`${completeLength} ${circumference}`}
                                            strokeDashoffset={-(pendingLength + inProgressLength)}
                                        />

                                    </svg>

                                    {/* Center Text */}
                                    <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
                                        {t("dashboardComponentsB.labManagement.statusOverview.testsCount", { count: total })}
                                    </div>
                                </div>
                            </div>
                        </div>


                        <h2 className="text-lg font-semibold mb-2 mt-8">{t("dashboardComponentsB.labManagement.alerts.title")}</h2>
                        <div className="bg-white rounded-lg p-6">
                            <div className="flex flex-col gap-4">
                                {/* Example alert */}
                                {alerts.map((alert, index) => (
                                    <div
                                        key={index}
                                        className={`flex items-start gap-3 p-3 rounded-lg border-s-4 ${alert.type === "error"
                                            ? "border-red-500 bg-red-50"
                                            : alert.type === "warning"
                                                ? "border-yellow-500 bg-yellow-50"
                                                : "border-blue-500 bg-blue-50"
                                            }`}
                                    >
                                        {/* Icon based on type */}
                                        <span className="text-xl">
                                            {alert.type === "error"
                                                ? "❌"
                                                : alert.type === "warning"
                                                    ? "⚠️"
                                                    : "ℹ️"}
                                        </span>
                                        <div className="flex flex-col">
                                            <p className="font-medium text-gray-800">{alert.title}</p>
                                            <p className="text-gray-600 text-sm">{alert.message}</p>
                                            <p className="text-gray-400 text-xs">{alert.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default LabManagementComponent;
