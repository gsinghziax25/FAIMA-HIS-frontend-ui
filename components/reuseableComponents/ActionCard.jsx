// "use client";

// import React from "react";
// import { useRouter } from "next/navigation";
// import { GoArrowRight } from "react-icons/go";

// const ActionCard = ({
//     id,
//     title,
//     code,
//     description,
//     icon: Icon,
//     href = "/speciality",
// }) => {
//     const router = useRouter();

//     return (
//         <div
//             onClick={() => router.push(`${href}`)}
//             className="
//         border-2 border-gray-200 hover:bg-white
//         p-2
//         rounded-xl
//         cursor-pointer
//         group
//         transition-all
//         duration-300
//         ease-out
//         hover:shadow-lg
//         hover:-translate-y-0.5
//       "
//         >
//             <div className="flex items-center justify-between gap-2">
//                 {/* LEFT SIDE */}
//                 <div className="flex items-center gap-2">
//                     {/* ICON */}
//                     <div
//                         className="
//                         bg-(--primary-red)/20
//                         rounded-full
//                         p-3
//                         transition-all
//                         duration-300
//                         ease-out
//                         "
//                     >
//                         <Icon className="w-6 h-6 text-(--primary-red)" />
//                     </div>

//                     {/* TITLE */}
//                     <p className="md:text-lg text-sm font-medium transition-colors duration-300">
//                         {title}
//                     </p>
//                 </div>

//                 {/* RIGHT ARROW */}
//                 <div>
//                     <div
//                         className="
//                             bg-gray-300
//                             rounded-full
//                             p-2
//                             transition-all
//                             duration-300
//                             ease-out
//                             group-hover:bg-(--primary-red)
//                             "
//                     >
//                         <GoArrowRight
//                             className="
//                             w-5 h-5
//                             transition-all
//                             duration-300
//                             ease-out -rotate-45
//                             group-hover:text-white
//                             group-hover:rotate-0
//                         "
//                         />
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default ActionCard;

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { GoArrowRight } from "react-icons/go";
import { LuUserRound } from "react-icons/lu";
import { useT } from "@/lib/i18n/useT";

const ActionCard = ({
    id,
    title,
    code,
    description,
    icon: Icon,
    doctorCount = 12, // static for now, will be replaced with dynamic data later
    href = "/speciality",
}) => {
    const t = useT("appointment");
    const router = useRouter();

    return (
        <div
            onClick={() => router.push(`${href}`)}
            className="
         border-gray-200 hover:bg-white
        bg-white
        p-5
        rounded-2xl
        cursor-pointer
        group
        flex flex-col
        h-full
        transition-all
        duration-300
        ease-out
        hover:shadow-lg
      "
        >
            {/* ICON + CODE + TITLE (single line) */}
            <div className="flex items-center gap-3 mb-3">
                {/* ICON */}
                <div
                    className="
                    bg-(--primary-red)/10
                    rounded-full
                    p-3
                    w-12 h-12
                    shrink-0
                    flex items-center justify-center
                    transition-all
                    duration-300
                    ease-out
                    "
                >
                    <Icon className="w-6 h-6 text-(--primary-red)" />
                </div>

                {/* CODE + TITLE */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                    <p className="text-lg font-semibold text-gray-700 truncate">
                        {title}
                    </p>
                    {code && (
                        <span
                            className="
                            shrink-0
                            text-xs font-medium
                            text-red-500
                            bg-red-50
                            rounded-full
                            px-2 py-0.5
                            "
                        >
                            {code}
                        </span>
                    )}
                </div>
            </div>

            {/* DESCRIPTION - clamped to 2 lines so every card matches in height */}
            <p title={description} className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-5 min-h-10">
                {description}
            </p>

            {/* FOOTER - pushed to bottom via mt-auto so cards align regardless of description length */}
            <div className="flex items-center justify-between gap-2 mt-auto">
                {/* DOCTOR COUNT PILL */}
                <div
                    className="
                    flex items-center gap-1.5
                    bg-(--primary-red)/10
                    text-(--primary-red)
                    text-xs font-medium
                    rounded-full
                    ps-2 pe-3 py-1.5
                    "
                >
                    <span className="bg-(--primary-red) rounded-full p-1 flex items-center justify-center">
                        <LuUserRound className="w-3 h-3 text-white" />
                    </span>
                    - {t("cards.action.doctors")}
                </div>

                {/* ARROW BUTTON */}
                <div>
                    <div
                        className="
                            bg-gray-300
                            rounded-full
                            p-2
                            transition-all
                            duration-300
                            ease-out
                            group-hover:bg-(--primary-red)
                            "
                    >
                        <GoArrowRight
                            className="
                            w-5 h-5
                            transition-all
                            duration-300
                            ease-out -rotate-45
                            rtl:rotate-45 rtl:-scale-x-100
                            group-hover:text-white
                            group-hover:rotate-0
                            rtl:group-hover:rotate-0
                        "
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActionCard;