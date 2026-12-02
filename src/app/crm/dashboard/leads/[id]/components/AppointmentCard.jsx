"use client";
import React from 'react'
import { FaStethoscope } from "react-icons/fa";
import { FiCalendar } from 'react-icons/fi';
import { MdLocationOn } from "react-icons/md";
import { RiUser3Line } from 'react-icons/ri';
import { useT } from '@/lib/i18n/useT';
import { dateLocale, timeLocale } from '@/lib/i18n/format';
import { useTranslation } from 'react-i18next';

const formatDateTime = (date, time, lang) => {
    if (!date) return "-";

    const d = new Date(date);

    const formattedDate = d.toLocaleDateString(dateLocale(lang), {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    let formattedTime = "";
    if (time) {
        const [h, m] = time.split(":");
        const temp = new Date();
        temp.setHours(h);
        temp.setMinutes(m);

        formattedTime = temp.toLocaleTimeString(timeLocale(lang), {
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    return `${formattedDate} | ${formattedTime}`;
};

const getStatus = (status, t) => {
    switch (status) {
        case 1:
            return {
                label: t("leadsD.appointmentCard.status.confirmed"),
                color: "bg-green-600",
            };
        case 2:
            return {
                label: t("leadsD.appointmentCard.status.pending"),
                color: "bg-yellow-500",
            };
        case 3:
            return {
                label: t("leadsD.appointmentCard.status.cancelled"),
                color: "bg-red-500",
            };
        default:
            return {
                label: t("leadsD.appointmentCard.status.unknown"),
                color: "bg-gray-400",
            };
    }
};

const AppointmentCard = ({ item }) => {
    const t = useT("crm");
    const { i18n } = useTranslation();
    const status = getStatus(item.status, t);

    return (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden w-90">

            {/* header */}
            <div className="bg-[#4F6F8A] text-white p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm opacity-80">{t("leadsD.appointmentCard.appointmentNo")}</p>
                    <p className="font-semibold"><bdi>#{item.appointmentNumber}</bdi></p>
                </div>

                <span
                    className={`${status.color} text-white text-xs px-3 py-1 rounded-full font-medium`}
                >
                    {status.label}
                </span>
            </div>

            {/* body */}
            <div className="p-5 space-y-5 text-sm">

                <div className="flex gap-3 items-start border-b pb-4">
                    <FiCalendar className="text-red-500 text-lg mt-1" />
                    <div>
                        <p className="text-gray-500">{t("leadsD.appointmentCard.dateTime")}</p>
                        <p className="font-medium text-gray-800">
                            <bdi>{formatDateTime(item.appointmentDate, item.startTime, i18n.language)}</bdi>
                        </p>
                    </div>
                </div>

                <div className="flex gap-3 items-start border-b pb-4">
                    <RiUser3Line className="text-red-500 text-lg mt-1" />
                    <div>
                        <p className="text-gray-500">{t("leadsD.appointmentCard.doctorName")}</p>
                        <p className="font-medium text-gray-800">
                            {item.providerName || "-"}
                        </p>
                    </div>
                </div>

                <div className="flex gap-3 items-start border-b pb-4">
                    <FaStethoscope className="text-red-500 text-lg mt-1" />
                    <div>
                        <p className="text-gray-500">{t("leadsD.appointmentCard.speciality")}</p>
                        <p className="font-medium text-gray-800">
                            {item.specialityName || "-"}
                        </p>
                    </div>
                </div>

                <div className="flex gap-3 items-start">
                    <MdLocationOn className="text-red-500 text-lg mt-1" />
                    <div>
                        <p className="text-gray-500">{t("leadsD.appointmentCard.location")}</p>
                        <p className="font-medium text-gray-800">
                            {item.locationName || "-"}
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AppointmentCard