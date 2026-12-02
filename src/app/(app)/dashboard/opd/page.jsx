'use client';
import Link from 'next/link';
import React from 'react';
import { FaTools } from 'react-icons/fa';
import { useT } from '@/lib/i18n/useT';

const ComingSoonPage = () => {
    const t = useT('opd');
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
            {/* Icon */}
            <div className="bg-blue-100 text-blue-600 p-6 rounded-full mb-6">
                <FaTools className="text-4xl sm:text-6xl" />
            </div>

            {/* Heading */}
            <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-4 text-center">
                {t('opdHome.title')}
            </h1>

            {/* Description */}
            <p className="text-gray-600 text-center max-w-md">
                {t('opdHome.description')}
            </p>

            {/* Optional Button */}
            <Link href="/dashboard" className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                {t('opdHome.backHome')}
            </Link>
        </div>
    );
};

export default ComingSoonPage;
