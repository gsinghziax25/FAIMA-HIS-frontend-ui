"use client";

import React from 'react';
import { IoSettingsOutline } from 'react-icons/io5';
import { useT } from "@/lib/i18n/useT";

const SettingsPage = () => {
  const t = useT("dashboard");
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white shadow-lg rounded-xl w-full max-w-3xl p-8">
        <div className="flex items-center space-x-4 mb-6">
          <IoSettingsOutline className="w-10 h-10 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-800">{t("settings.title")}</h1>
        </div>

        <p className="text-gray-600 mb-6">
          {t("settings.description")}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-indigo-50 p-6 rounded-lg shadow hover:shadow-lg transition">
            <h2 className="font-semibold text-indigo-700 mb-2">{t("settings.profile.title")}</h2>
            <p className="text-gray-600 text-sm">{t("settings.profile.description")}</p>
          </div>

          <div className="bg-indigo-50 p-6 rounded-lg shadow hover:shadow-lg transition">
            <h2 className="font-semibold text-indigo-700 mb-2">{t("settings.security.title")}</h2>
            <p className="text-gray-600 text-sm">{t("settings.security.description")}</p>
          </div>

          <div className="bg-indigo-50 p-6 rounded-lg shadow hover:shadow-lg transition">
            <h2 className="font-semibold text-indigo-700 mb-2">{t("settings.notifications.title")}</h2>
            <p className="text-gray-600 text-sm">{t("settings.notifications.description")}</p>
          </div>

          <div className="bg-indigo-50 p-6 rounded-lg shadow hover:shadow-lg transition">
            <h2 className="font-semibold text-indigo-700 mb-2">{t("settings.preferences.title")}</h2>
            <p className="text-gray-600 text-sm">{t("settings.preferences.description")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
