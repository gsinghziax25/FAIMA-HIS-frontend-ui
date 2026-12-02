'use client'

import React from 'react'
import { useT } from '@/lib/i18n/useT'

const SuperAdminPage = () => {
  const t = useT('public')
  return (
    <>
    <div className=" m-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t('superAdmin.dashboard.welcome')}</h1>
        <p className="text-gray-500">{t('superAdmin.dashboard.subtitle')}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white shadow-md rounded-xl p-5 hover:shadow-lg transition">
          <p className="text-gray-500">{t('superAdmin.dashboard.totalUsers')}</p>
          <h2 className="text-2xl font-bold"><bdi>1,200</bdi></h2>
        </div>
        <div className="bg-white shadow-md rounded-xl p-5 hover:shadow-lg transition">
          <p className="text-gray-500">{t('superAdmin.dashboard.activeSessions')}</p>
          <h2 className="text-2xl font-bold"><bdi>350</bdi></h2>
        </div>
        <div className="bg-white shadow-md rounded-xl p-5 hover:shadow-lg transition">
          <p className="text-gray-500">{t('superAdmin.dashboard.pendingApprovals')}</p>
          <h2 className="text-2xl font-bold"><bdi>25</bdi></h2>
        </div>
        <div className="bg-white shadow-md rounded-xl p-5 hover:shadow-lg transition">
          <p className="text-gray-500">{t('superAdmin.dashboard.systemLogs')}</p>
          <h2 className="text-2xl font-bold"><bdi>5,432</bdi></h2>
        </div>
      </div>
      <div className="mt-6">
        <h3 className="text-xl font-semibold mb-4">{t('superAdmin.dashboard.manageUsers')}</h3>
        <div className="overflow-x-auto bg-white shadow-md rounded-xl">
          <table className="min-w-full text-start text-sm text-gray-600">
            <thead className="bg-gray-100 text-gray-800 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">{t('superAdmin.dashboard.name')}</th>
                <th className="px-6 py-3">{t('superAdmin.dashboard.email')}</th>
                <th className="px-6 py-3">{t('superAdmin.dashboard.role')}</th>
                <th className="px-6 py-3">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b hover:bg-gray-50">
                <td className="px-6 py-4">John Doe</td>
                <td className="px-6 py-4"><bdi>john@example.com</bdi></td>
                <td className="px-6 py-4">Admin</td>
                <td className="px-6 py-4 flex gap-2">
                  <button className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200">{t('common.edit')}</button>
                  <button className="px-3 py-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200">{t('superAdmin.dashboard.block')}</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-4">
        <button className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition">{t('superAdmin.dashboard.addUser')}</button>
        <button className="px-4 py-2 bg-yellow-500 text-white rounded-xl hover:bg-yellow-600 transition">{t('superAdmin.dashboard.manageRoles')}</button>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition">{t('superAdmin.dashboard.systemSettings')}</button>
        <button className="px-4 py-2 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition">{t('superAdmin.dashboard.viewLogs')}</button>
      </div>
</div>
    </>
  )
}

export default SuperAdminPage