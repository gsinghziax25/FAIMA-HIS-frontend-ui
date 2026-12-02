"use client"
import { useDealByIdQuery } from '@/features/api/dealApi'
import { useRouter } from 'next/navigation'
import React, { use } from 'react'
import { FaArrowLeftLong } from 'react-icons/fa6'
import { RiUser3Line } from "react-icons/ri"
import { MdOutlineCalendarToday } from "react-icons/md"
import { HiOutlineChartBar } from "react-icons/hi"
import { FiDollarSign } from "react-icons/fi"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/tabs'
import Activities from '../../leads/[id]/components/Activities'
import { useGetUserByIdQuery } from '@/features/api/authApi'
import { useT } from '@/lib/i18n/useT'
import { keySlug } from '@/lib/i18n/slug'
import { useDirection } from '@/context/DirectionContext'
import { dateLocale } from '@/lib/i18n/format'

const DealDetailPage = ({ params }) => {
    const { id } = use(params)
    const router = useRouter()
    const t = useT("crm")
    const { direction } = useDirection()
    const lang = direction === "rtl" ? "ar" : "en"
    const fmtDate = (d) => new Date(d).toLocaleDateString(dateLocale(lang))
    const enumLabel = (family, value) =>
        value ? t(`deals.enums.${family}.${keySlug(value)}`, { defaultValue: value }) : "-"
    const { data, isLoading } = useDealByIdQuery({ id })
    const deal = data?.data

    const ownerId = deal?.ownerId;

    const { data: ownerData } = useGetUserByIdQuery(ownerId, { skip: !ownerId });
    const ownerName = ownerData?.data?.firstname + " " + ownerData?.data?.lastname || t("deals.detail.unknown");

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-75">
                <div className="animate-spin h-8 w-8 border-b-2 border-red-500 rounded-full"></div>
            </div>
        )
    }

    return (
        <div className='p-2'>

            <div className="flex items-center gap-2 mb-4">
                <button onClick={() => router.back()} className="text-md text-gray-600 cursor-pointer flex items-center gap-1">
                    <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" /> {t("common.back")}
                </button>
            </div>

            <h1 className="text-2xl font-semibold mb-4">{t("deals.detail.title")}</h1>

            <div className="w-full border-2 border-[#648096] rounded-lg overflow-hidden min-h-96">

                <div className="bg-[#446986] p-6">
                    <div className="flex items-center justify-between text-white">
                        <div className="flex gap-4 items-center flex-wrap">
                            <h2 className='text-2xl'>{deal?.dealName || "-"}</h2>
                            <div className="h-5 w-[0.5px] bg-gray-400 hidden sm:block"></div>
                            <p className='text-sm'>{t("deals.detail.probability", { value: deal?.probability || 0 })}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 p-4">

                    <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden lg:col-span-1">

                        <div className="bg-[#18354A] text-white px-5 py-4 font-semibold text-lg">
                            {t("deals.detail.info")}
                        </div>

                        <div className="px-5">

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <FiDollarSign className="text-red-500" />
                                    <span>{t("deals.detail.labels.amount")}</span>
                                </div>
                                <span className='text-gray-800'><bdi>{deal?.amount || 0} {deal?.currency || "-"}</bdi></span>
                            </div>

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <HiOutlineChartBar className="text-red-500" />
                                    <span>{t("deals.detail.labels.stage")}</span>
                                </div>
                                <span className='text-gray-800'>{deal?.stageName || "-"}</span>
                            </div>

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <RiUser3Line className="text-red-500" />
                                    <span>{t("deals.detail.labels.owner")}</span>
                                </div>
                                <span className='text-gray-800'>{ownerName || t("deals.detail.na")}</span>
                            </div>

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <MdOutlineCalendarToday className="text-red-500" />
                                    <span>{t("deals.detail.labels.created")}</span>
                                </div>
                                <span className='text-gray-800'>{deal?.createdOn ? <bdi>{fmtDate(deal.createdOn)}</bdi> : "-"}</span>
                            </div>

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <MdOutlineCalendarToday className="text-red-500" />
                                    <span>{t("deals.detail.labels.modified")}</span>
                                </div>
                                <span className='text-gray-800'>{deal?.modifyOn ? <bdi>{fmtDate(deal.modifyOn)}</bdi> : "-"}</span>
                            </div>

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <MdOutlineCalendarToday className="text-red-500" />
                                    <span>{t("deals.detail.labels.expectedClose")}</span>
                                </div>
                                <span className='text-gray-800'>{deal?.expectedCloseDate ? <bdi>{fmtDate(deal.expectedCloseDate)}</bdi> : "-"}</span>
                            </div>

                            <div className="flex justify-between py-4 border-b">
                                <div className="flex gap-3 text-gray-500">
                                    <MdOutlineCalendarToday className="text-red-500" />
                                    <span>{t("deals.detail.labels.actualClose")}</span>
                                </div>
                                <span className='text-gray-800'>{deal?.actualCloseDate ? <bdi>{fmtDate(deal.actualCloseDate)}</bdi> : "-"}</span>
                            </div>

                        </div>
                    </div>

                    <div className="w-full lg:col-span-4">

                        <Tabs defaultValue="overview" dir={direction}>

                            <TabsList>
                                <TabsTrigger value="overview">{t("deals.detail.tabs.overview")}</TabsTrigger>
                                <TabsTrigger value="activity">{t("deals.detail.tabs.activity")}</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview">

                                <h2 className="text-xl font-bold mb-6">{t("deals.detail.overview")}</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                                    <div>
                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.dealName")}</span>
                                            <span className='capitalize'>{deal?.dealName || "-"}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.pipeline")}</span>
                                            <span>{deal?.pipelineName || "-"}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.stage")}</span>
                                            <span>{deal?.stageName || "-"}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.stageColor")}</span>
                                            <span><bdi>{deal?.stageColor || "-"}</bdi></span>
                                        </div>
                                    </div>

                                    <div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.account")}</span>
                                            <span>{deal?.accountName || "-"}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.contact")}</span>
                                            <span>{deal?.contactName || "-"}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.admissionType")}</span>
                                            <span>{enumLabel("admissionType", deal?.admissionType)}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.department")}</span>
                                            <span>{enumLabel("department", deal?.departmentName)}</span>
                                        </div>


                                    </div>

                                    <div>
                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.amount")}</span>
                                            <span><bdi>{deal?.amount || 0} {deal?.currency}</bdi></span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.probability")}</span>
                                            <span><bdi>{deal?.probability || 0}%</bdi></span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-500 text-sm'>{t("deals.detail.labels.source")}</span>
                                            <span>{enumLabel("source", deal?.dealSource)}</span>
                                        </div>

                                        <div className="flex justify-between border-b py-4">
                                            <span className='text-gray-400 text-sm'>{t("deals.detail.labels.serviceType")}</span>
                                            <span>{enumLabel("serviceType", deal?.serviceType)}</span>
                                        </div>

                                    </div>

                                </div>

                                <div className=" pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">

                                    <div>
                                        <label className="text-sm font-medium text-gray-600">{t("deals.detail.description")}</label>
                                        <textarea
                                            readOnly
                                            rows={4}
                                            value={deal?.description || ""}
                                            className="mt-2 w-full border rounded-lg p-3 bg-gray-50 resize-none"
                                        />
                                    </div>

                                    {deal?.lostReason && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-600">{t("deals.detail.lostReason")}</label>
                                            <textarea
                                                readOnly
                                                rows={4}
                                                value={deal?.lostReason}
                                                className="mt-2 w-full border rounded-lg p-3 bg-gray-50 resize-none"
                                            />
                                        </div>
                                    )}

                                </div>

                            </TabsContent>

                            <TabsContent value="activity">
                                <Activities id={id} relatedToType='Deal' />
                            </TabsContent>

                        </Tabs>

                    </div>

                </div>

            </div>

        </div>
    )
}

export default DealDetailPage