import React, { useState } from 'react';
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { FcDepartment } from "react-icons/fc";
import { FaUserDoctor } from "react-icons/fa6";
import { Users } from "lucide-react";
import { FaRegCalendarPlus } from "react-icons/fa";
import { FaRegFileAlt } from "react-icons/fa";
import { TbCashRegister } from "react-icons/tb";
import { FaPrescriptionBottleMedical } from "react-icons/fa6";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
    PieChart, Pie
} from "recharts";

import StatsGrid from "@/components/reuseableComponents/StatsGrid";

const FrontDesk = () => {
    const t = useT("dashboard");
    const tMonth = (month) =>
        t(`dashboardComponentsC.months.${keySlug(month)}`, { defaultValue: month });
    const data = [
        { month: "Jan", users: 50 },
        { month: "Feb", users: 75 },
        { month: "Mar", users: 100 },
        { month: "Apr", users: 60 },
        { month: "May", users: 90 },
        { month: "Jun", users: 120 },
        { month: "Jul", users: 80 },
        { month: "Aug", users: 110 },
        { month: "Sep", users: 70 },
        { month: "Oct", users: 95 },
        { month: "Nov", users: 130 },
        { month: "Dec", users: 85 },
    ];

    const barColors = ["#152B40", "#26AC15", "#ED1B24", "#E8A82C"];

    // Donut chart state
    const [activeTab, setActiveTab] = useState('Weekly');

    const monthlyEarningData = [
        { name: 'Earnings', label: t("dashboardComponentsC.frontDesk.earnings"), value: 400 },
        { name: 'Expenses', label: t("dashboardComponentsC.frontDesk.expenses"), value: 100 },
    ];

    const weeklyEarningData = [
        { name: 'Earnings', label: t("dashboardComponentsC.frontDesk.earnings"), value: 100 },
        { name: 'Expenses', label: t("dashboardComponentsC.frontDesk.expenses"), value: 50 },
    ];

    const donutColors = ["#152B40", "#26AC15", "#ED1B24", "#E8A82C"];

    return (
        <div className="p-4">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <h2 className="text-xl font-semibold mb-2 md:mb-0">{t("dashboardComponentsC.shared.welcomeBack")}</h2>
            </div>

            {/* Dashboard Cards */}
            <StatsGrid
                cards={[
                    { icon: FcDepartment, title: t("dashboardComponentsC.frontDesk.stats.department"), value: 10 },
                    { icon: FaUserDoctor, title: t("dashboardComponentsC.frontDesk.stats.doctor"), value: 20 },
                    { icon: Users, title: t("dashboardComponentsC.frontDesk.stats.patient"), value: 1000 },
                    { icon: FaRegCalendarPlus, title: t("dashboardComponentsC.frontDesk.stats.patientAppointment"), value: 50 },
                    { icon: FaRegFileAlt, title: t("dashboardComponentsC.frontDesk.stats.caseStudies"), value: 50 },
                    { icon: TbCashRegister, title: t("dashboardComponentsC.frontDesk.stats.invoice"), value: 50 },
                    { icon: FaPrescriptionBottleMedical, title: t("dashboardComponentsC.frontDesk.stats.prescription"), value: 50 },
                    { icon: RiMoneyDollarCircleFill, title: t("dashboardComponentsC.frontDesk.stats.payment"), value: 50 },
                ]}
            />

            {/* Graph Section */}
            <div className="flex flex-col md:flex-row gap-5 mt-8">
                {/* Left side: Monthly Users Graph */}
                <div className="w-full md:w-[65%]  p-4 rounded-lg ">
                    <h3 className="text-lg font-semibold mb-4">{t("dashboardComponentsC.frontDesk.monthlyUsers")}</h3>
                    <div className=" bg-white p-4 rounded-lg shadow">
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" tickFormatter={tMonth} />
                                <YAxis />
                                <Tooltip labelFormatter={tMonth} />
                                <Legend />
                                <Bar dataKey="users" name={t("dashboardComponentsC.frontDesk.registeredUsers")} radius={[50, 50, 0, 0]}>
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} width={30} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right side: Monthly Earnings */}
                <div className="w-full md:w-[35%]  p-4 ">
                    <h3 className="text-lg font-semibold mb-4">{t("dashboardComponentsC.frontDesk.earningsTitle")}</h3>
                    <div className=" p-4 rounded-lg shadow">
                        {/* Tabs */}
                        <div className="flex mb-4 border-b border-gray-200 ">
                            {['Weekly', 'Monthly'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`py-2 px-4 font-medium transition-colors  ${activeTab === tab
                                        ? 'border-b-2 border-blue-500 text-blue-500'
                                        : 'text-gray-500 hover:text-blue-400 cursor-pointer'
                                        }`}
                                >
                                    {t(`dashboardComponentsC.frontDesk.tabs.${keySlug(tab)}`)}
                                </button>
                            ))}

                        </div>
                        {/* Donut Chart */}
                        <div className="mb-4 text-center font-medium">
                            {activeTab === 'Monthly' ? (
                                <>{t("dashboardComponentsC.frontDesk.lastMonthEarning")}: <bdi>${monthlyEarningData.reduce((acc, item) => acc + item.value, 0)}</bdi></>
                            ) : (
                                <>{t("dashboardComponentsC.frontDesk.lastWeekEarning")}: <bdi>${weeklyEarningData.reduce((acc, item) => acc + item.value, 0)}</bdi></>
                            )}
                        </div>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={activeTab === 'Monthly' ? monthlyEarningData : weeklyEarningData}
                                    dataKey="value"
                                    nameKey="label"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    label
                                >
                                    {(activeTab === 'Monthly' ? monthlyEarningData : weeklyEarningData).map(
                                        (entry, index) => (
                                            <Cell key={`cell-${index}`} fill={donutColors[index % donutColors.length]} />
                                        )
                                    )}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FrontDesk;
