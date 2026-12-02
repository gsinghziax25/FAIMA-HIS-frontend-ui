"use client";

import React from "react";
import { useActivitiesByRelatedQuery } from "@/features/api/activityApi";
import {
    FiPhone,
    FiMail,
    FiCheckCircle,
    FiCalendar,
} from "react-icons/fi";
import { Activity } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

// helper: format date
const formatDate = (date, lang) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString(dateLocale(lang), {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

// helper: icon based on activity type
const getActivityIcon = (type) => {
    switch (type) {
        case "Call":
            return <FiPhone className="text-red-500 text-xl" />;
        case "Email":
            return <FiMail className="text-blue-500 text-xl" />;
        default:
            return <FiCalendar className="text-gray-500 text-xl" />;
    }
};

const getStatusUI = (status, t) => {
    if (status === "Completed") {
        return <FiCheckCircle className="text-green-500 text-2xl" title={t("contacts.activities.status.completed")} aria-label={t("contacts.activities.status.completed")} />;
    }

    return (
        <span className="bg-yellow-100 text-yellow-600 px-3 py-1 rounded-md text-sm font-medium">
            {t(`contacts.activities.status.${keySlug(status)}`, { defaultValue: status })}
        </span>
    );
};

const ContactActivities = ({ id }) => {
    const t = useT("crm");
    const { lang } = useLocaleFormat();
    const { data, error, isLoading } = useActivitiesByRelatedQuery({
        relatedToId: id,
        relatedToType: "Contact",
    });

    const activities = data?.data || [];

    if (isLoading) return <div>{t("contacts.activities.loading")}</div>;
    return (
        <div>
            {/* Header */}
            <div className="flex items-center gap-2.5 mb-5">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 shrink-0">
                    <Activity size={15} />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 tracking-tight">
                    {t("contacts.activities.title")}
                </h2>
                {!isLoading && (
                    <span className="ms-auto text-[11px] font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                        {t("contacts.activities.total", { total: activities.length })}
                    </span>
                )}
            </div>

            <div className="space-y-3">
                {activities.length === 0 && (
                    <div className="flex flex-col items-center gap-2 py-6 text-center">
                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300">
                            <Activity size={18} />
                        </div>
                        <p className="text-xs text-gray-400">{t("contacts.activities.empty")}</p>
                    </div>
                )}

                {activities.map((activity) => (
                    <div
                        key={activity.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between bg-gray-100 rounded-lg p-4 gap-3"
                    >
                        {/* LEFT */}
                        <div className="flex items-center gap-3 text-gray-700 flex-wrap">
                            {getActivityIcon(activity.activityType)}

                            <span className="font-medium">
                                {t(`contacts.activities.type.${keySlug(activity.activityType)}`, { defaultValue: activity.activityType })}
                            </span>

                            <span className="hidden sm:inline text-gray-400">•</span>

                            <span>{activity.subject}</span>

                            <span className="hidden sm:inline text-gray-400">•</span>

                            <span className="text-gray-500">
                                {formatDate(activity.dueDate, lang)}
                            </span>
                        </div>

                        {/* RIGHT */}
                        <div className="self-start sm:self-auto">
                            {getStatusUI(activity.status, t)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ContactActivities

// import React from "react";
// import { useActivitiesByRelatedQuery } from "@/features/api/activityApi";
// import { FiPhone, FiMail, FiCheckCircle, FiCalendar } from "react-icons/fi";
// import { Activity } from "lucide-react";

// // helper: format date
// const formatDate = (date) => {
//     if (!date) return "";
//     return new Date(date).toLocaleDateString("en-US", {
//         month: "short",
//         day: "numeric",
//         year: "numeric",
//     });
// };

// // helper: icon based on activity type
// const getActivityIcon = (type) => {
//     switch (type) {
//         case "Call":
//             return <FiPhone className="text-rose-500" size={14} />;
//         case "Email":
//             return <FiMail className="text-blue-500" size={14} />;
//         default:
//             return <FiCalendar className="text-gray-400" size={14} />;
//     }
// };

// const getActivityIconBg = (type) => {
//     switch (type) {
//         case "Call":  return "bg-rose-50 border border-rose-100";
//         case "Email": return "bg-blue-50 border border-blue-100";
//         default:      return "bg-gray-50 border border-gray-200";
//     }
// };

// const getStatusUI = (status) => {
//     if (status === "Completed") {
//         return (
//             <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
//                 <FiCheckCircle size={11} />
//                 Completed
//             </span>
//         );
//     }
//     return (
//         <span className="inline-flex items-center text-[11px] font-semibold text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
//             {status}
//         </span>
//     );
// };

// const ContactActivities = ({ id }) => {
//     const { data, error, isLoading } = useActivitiesByRelatedQuery({
//         relatedToId: id,
//         relatedToType: "Contact",
//     });

//     const activities = data?.data || [];

//     return (
//         <div className="bg-white">

//             {/* Header */}
//             <div className="flex items-center gap-2.5 mb-5">
//                 <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 shrink-0">
//                     <Activity size={15} />
//                 </div>
//                 <h2 className="text-sm font-semibold text-gray-900 tracking-tight">
//                     Activities
//                 </h2>
//                 {!isLoading && (
//                     <span className="ml-auto text-[11px] font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
//                         {activities.length} total
//                     </span>
//                 )}
//             </div>

//             <hr className="border-gray-100 mb-5" />

//             {/* Loading skeleton */}
//             {isLoading ? (
//                 <div className="flex flex-col gap-3">
//                     {[1, 2, 3].map((i) => (
//                         <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 animate-pulse">
//                             <div className="w-7 h-7 rounded-lg bg-gray-100 shrink-0" />
//                             <div className="flex flex-col gap-1.5 flex-1">
//                                 <div className="h-2.5 w-24 bg-gray-100 rounded-full" />
//                                 <div className="h-2.5 w-40 bg-gray-100 rounded-full" />
//                             </div>
//                             <div className="h-5 w-16 bg-gray-100 rounded-full" />
//                         </div>
//                     ))}
//                 </div>
//             ) : activities.length === 0 ? (
//                 /* Empty state */
//                 <div className="flex flex-col items-center gap-2 py-6 text-center">
//                     <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300">
//                         <Activity size={18} />
//                     </div>
//                     <p className="text-xs text-gray-400">No activities found</p>
//                 </div>
//             ) : (
//                 /* Activity list */
//                 <div className="flex flex-col divide-y divide-gray-100">
//                     {activities.map((activity) => (
//                         <div
//                             key={activity.id}
//                             className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
//                         >
//                             {/* Left */}
//                             <div className="flex items-center gap-2.5 min-w-0">
//                                 <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${getActivityIconBg(activity.activityType)}`}>
//                                     {getActivityIcon(activity.activityType)}
//                                 </div>
//                                 <div className="flex flex-col min-w-0">
//                                     <span className="text-xs font-semibold text-gray-700 truncate">
//                                         {activity.subject}
//                                     </span>
//                                     <span className="text-[11px] text-gray-400">
//                                         {activity.activityType} · {formatDate(activity.dueDate)}
//                                     </span>
//                                 </div>
//                             </div>

//                             {/* Right */}
//                             <div className="shrink-0">
//                                 {getStatusUI(activity.status)}
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// };

// export default ContactActivities;