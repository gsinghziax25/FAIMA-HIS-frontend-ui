// 'use client';

// import React from 'react';
// import { GoArrowRight } from 'react-icons/go';
// import { TiPlusOutline } from 'react-icons/ti';
// import { useRouter } from 'next/navigation';

// export default function ServiceCard({
//     title,
//     code,
//     price,
//     description,
//     onClickUrl,
//     icon: Icon = TiPlusOutline,
// }) {
//     const router = useRouter();

//     return (
//         <div
//             onClick={() => onClickUrl && router.push(onClickUrl)}
//             className="bg-white rounded-md border border-gray-300 group hover:shadow-lg cursor-pointer duration-300 transition"
//         >
//             {/* Top section */}
//             <div className="flex items-center justify-between gap-2 p-4">
//                 <div className="flex items-center gap-2">
//                     <div className="bg-(--primary-red)/20 p-3 rounded-full">
//                         <Icon className="w-8 h-8 text-(--primary-red)" />
//                     </div>

//                     <div>
//                         <h1 className="text-base font-bold">{title}</h1>
//                         <p className="text-xs text-primary">{code}</p>
//                         <h2 className="text-base text-gray-500">
//                             Starts From:{' '}
//                             <span className="text-(--primary-red) font-bold">
//                                 {price}
//                             </span>
//                         </h2>
//                     </div>
//                 </div>

//                 <div className="bg-gray-200 p-2 rounded-full group-hover:bg-(--primary-red) duration-300 transition">
//                     <GoArrowRight className="w-5 h-5 group-hover:text-white duration-300 transition" />
//                 </div>
//             </div>

//             {/* Bottom section */}
//             <div className="flex gap-4 p-4 bg-gray-100 rounded-b-md items-center">
//                 <div className="font-bold text-sm">Description:</div>
//                 <p className="text-xs text-gray-500">{description}</p>
//             </div>
//         </div>
//     );
// }


'use client';

import React from 'react';
import { GoArrowRight } from 'react-icons/go';
import { TiPlusOutline } from 'react-icons/ti';
import { useRouter } from 'next/navigation';
import { useT } from '@/lib/i18n/useT';

export default function ServiceCard({
    title,
    code,
    price,
    description,
    onClickUrl,
    icon: Icon = TiPlusOutline,
}) {
    const t = useT('appointment');
    const router = useRouter();

    return (
        <div
            onClick={() => onClickUrl && router.push(onClickUrl)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && onClickUrl) {
                    router.push(onClickUrl);
                }
            }}
            className="bg-white rounded-2xl border border-gray-200 group hover:shadow-lg hover:-translate-y-0.5 cursor-pointer duration-300 transition-all overflow-hidden"
        >
            {/* Top section */}
            <div className="flex items-start gap-3 p-5 pb-4">
                {/* Icon */}
                <div className="bg-(--primary-red)/10 p-3 rounded-full shrink-0">
                    <Icon className="w-6 h-6 text-(--primary-red)" />
                </div>

                {/* Content */}
                <div className="min-w-0">
                    <h1 className="text-base font-bold text-gray-900 leading-5 line-clamp-2 max-h-10">
                        {title}
                    </h1>
                    <p className="text-xs text-gray-400 mt-1">{code}</p>
                </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-500 px-5 pb-5 line-clamp-2 leading-5 h-10 overflow-hidden">
                {description || t('cards.service.defaultDescription')}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-5 mt-2 py-4 bg-gray-50 border-t border-gray-100">
                <div>
                    <p className="text-[11px] text-gray-400 mb-0.5">{t('cards.service.estDuration')}</p>
                    <p className="text-sm font-bold text-(--primary-red)">
                        {price}
                    </p>
                </div>

                <div>
                    <div className="bg-gray-300 rounded-full p-2 transition-all duration-300 ease-out group-hover:bg-(--primary-red)">
                        <GoArrowRight className="w-5 h-5 -rotate-45 rtl:rotate-45 rtl:-scale-x-100 transition-all duration-300 ease-out group-hover:rotate-0 rtl:group-hover:rotate-0 group-hover:text-white" />
                    </div>
                </div>
            </div>
        </div>
    );
}