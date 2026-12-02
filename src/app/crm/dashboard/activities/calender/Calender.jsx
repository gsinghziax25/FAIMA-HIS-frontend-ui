"use client";

import React, { useMemo, useState } from "react";

import {
    Calendar,
    dateFnsLocalizer
} from "react-big-calendar";

import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";

import "react-big-calendar/lib/css/react-big-calendar.css";

import { enUS } from "date-fns/locale/en-US";
import { arSA } from "date-fns/locale/ar-SA";

import { useActivitiesQuery } from "@/features/api/activityApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const locales = {
    "en-US": enUS,
    "ar-SA": arSA
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales
});


export default function CalendarView() {
    const [date, setDate] = useState(new Date());
    const [view, setView] = useState("month");
    const { data } = useActivitiesQuery();
    const t = useT("crm");
    const { lang } = useLocaleFormat();
    const isAr = lang === "ar";

    const activities = data?.data || [];

    /* convert API data to calendar events */

    const events = useMemo(() => {

        return activities.map(activity => ({

            id: activity.id,

            title: `${activity.subject} (${t(`activities.type.${keySlug(activity.activityType)}`, { defaultValue: activity.activityType })})`,

            start: new Date(activity.dueDate),

            end: new Date(activity.dueDate),

            priority: activity.priority

        }));

    }, [activities, t]);

    const messages = useMemo(() => ({
        today: t("activities.calendar.today"),
        previous: t("activities.calendar.previous"),
        next: t("activities.calendar.next"),
        month: t("activities.calendar.month"),
        week: t("activities.calendar.week"),
        day: t("activities.calendar.day"),
        agenda: t("activities.calendar.agenda"),
        date: t("activities.calendar.date"),
        time: t("activities.calendar.time"),
        event: t("activities.calendar.event"),
        noEventsInRange: t("activities.calendar.noEvents"),
        allDay: t("activities.calendar.allDay"),
        showMore: (total) => t("activities.calendar.showMore", { count: total }),
    }), [t]);


    return (

        <div className="bg-white rounded-xl p-5">

            <Calendar
                localizer={localizer}
                culture={isAr ? "ar-SA" : "en-US"}
                rtl={isAr}
                messages={messages}
                events={events}
                startAccessor="start"
                endAccessor="end"
                date={date}

                view={view}

                onNavigate={(newDate) => setDate(newDate)}

                onView={(newView) => setView(newView)}
                style={{
                    height: "75vh",
                    width: "80vw"
                }}
                views={[
                    "month",
                    "week",
                    "day"
                ]}
            />

        </div>

    );

}