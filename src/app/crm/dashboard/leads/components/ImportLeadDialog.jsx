"use client";

import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogTitle,
} from "@/components/ui/Dialog";
import { useBulkImportLeadsMutation } from "@/features/api/leadApi";
import { UploadCloud, FileText } from "lucide-react";
import { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { FileSpreadsheet, CheckCircle2, Copy, AlertTriangle } from "lucide-react";
import StatCard from "../../components/StatCard";
import { useT } from "@/lib/i18n/useT";


const ImportLeadDialog = ({ open, onOpenChange }) => {
    const t = useT("crm");
    const fileInputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [progress, setProgress] = useState(0);

    const [showSummary, setShowSummary] = useState(false);
    const [showDuplicates, setShowDuplicates] = useState(false);
    const [summaryData, setSummaryData] = useState(null);

    const [bulkImportLeads, { isLoading, isSuccess }] = useBulkImportLeadsMutation();

    useEffect(() => {
        let timer;

        if (isLoading) {
            setProgress(0);

            timer = setInterval(() => {
                setProgress((prev) => {
                    // slow near end for realistic feel
                    if (prev >= 95) return prev;
                    if (prev > 80) return prev + 1;
                    if (prev > 50) return prev + 2;
                    return prev + 4;
                });
            }, 200);
        } else {
            setProgress(100);
        }

        return () => clearInterval(timer);
    }, [isLoading]);

    // handle file selection
    const handleFile = (selectedFile) => {
        if (!selectedFile) return;

        // allow csv only
        const allowedTypes = ["text/csv"];
        if (!allowedTypes.includes(selectedFile.type)) {
            alert(t("leadsC.import.csvOnlyAlert"));
            return;
        }

        setFile(selectedFile);
    };

    // drag events
    const handleDragOver = (e) => {
        e.preventDefault();
        setDragActive(true);
    };

    const handleDragLeave = () => {
        setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);

        const droppedFile = e.dataTransfer.files[0];
        handleFile(droppedFile);
    };

    const handleBrowseClick = () => {
        fileInputRef.current.click();
    };

    // upload api
    const handleUpload = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file); // 👈 required key

        try {
            const res = await bulkImportLeads(formData).unwrap();
            setProgress(100);
            setFile(null);

            setTimeout(() => {
                setSummaryData(res.data);
                setShowSummary(true);
                setFile(null);
            }, 400);


            // onOpenChange(false);
        } catch (error) {
            console.error("Upload failed", error);
        }
    };

    const resetDialog = () => {
        setShowSummary(false);
        setShowDuplicates(false);
        setSummaryData(null);
        setFile(null);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="p-0 overflow-hidden max-w-5xl mx-auto ">
                {/* Header */}
                <div className="bg-slate-800 text-white px-6 py-4 flex justify-between items-center">
                    <DialogTitle className="text-lg">
                        {t("leadsC.import.title")}
                    </DialogTitle>
                </div>

                {isLoading && (
                    <div className="flex flex-col items-center justify-center p-12 gap-6 min-h-100">

                        {/* animated icon */}
                        <div className="relative">
                            <UploadCloud
                                size={52}
                                className="text-red-500 animate-bounce"
                            />

                            <span className="absolute inset-0 rounded-full border-2 border-red-300 animate-ping"></span>
                        </div>

                        {/* text */}
                        <p className="text-sm text-gray-600 font-medium">
                            {t("leadsC.import.uploadingFile")}
                        </p>

                        {/* progress effect */}
                        <div className="w-72 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-red-500 transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                    </div>
                )}

                {!isLoading && !showSummary && (
                    <>
                        {/* Body */}
                        <div className="p-6">
                            {/* Drag Area */}
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={handleBrowseClick}
                                className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition
                                        ${dragActive
                                        ? "border-red-500 bg-red-50"
                                        : "border-gray-300 bg-gray-50"
                                    }`}
                            >
                                <UploadCloud size={40} className="text-gray-400 mb-3" />

                                <p className="text-gray-600 font-medium">
                                    {t("leadsC.import.dragDrop")}
                                </p>

                                <span className="text-gray-400 text-sm my-2">{t("leadsC.import.or")}</span>

                                <Button
                                    type="button"
                                    variant="outline"
                                    className="text-sm"
                                >
                                    {t("leadsC.import.browse")}
                                </Button>

                                {/* hidden input */}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".csv"
                                    className="hidden"
                                    onChange={(e) => handleFile(e.target.files[0])}
                                />
                            </div>

                            {/* file preview */}
                            {file && (
                                <div className="flex items-center gap-2 mt-4 text-sm text-gray-700">
                                    <FileText size={16} />
                                    {file.name}
                                </div>
                            )}

                            {/* note */}
                            <div className="text-xs text-gray-400 mt-3">
                                {t("leadsC.import.supported")} &nbsp; • &nbsp; {t("leadsC.import.maxSize")} <bdi>5MB</bdi>
                            </div>
                        </div>

                        {/* footer */}
                        <DialogFooter className="px-6 pb-5 gap-3">
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                {t("common.cancel")}
                            </Button>

                            <Button
                                variant="danger"
                                onClick={handleUpload}
                                disabled={!file || isLoading}
                            >
                                {isLoading ? t("leadsC.import.uploading") : t("leadsC.import.upload")}
                            </Button>
                        </DialogFooter>
                    </>
                )}

                {/* Summary UI */}
                {showSummary && summaryData && !isLoading && (
                    <div className="p-6 space-y-6">

                        {/* Success icon */}
                        <div className="flex items-center gap-2 text-green-600">
                            <CheckCircle2 size={20} />
                            <span className="font-semibold">
                                {t("leadsC.import.completed")}
                            </span>
                        </div>

                        {/* summary cards */}
                        {/* <div className="grid grid-cols-4 gap-4">

                            <div className="border rounded-lg p-4 bg-gray-50">
                                <p className="text-xs text-gray-500">Total Rows</p>
                                <p className="text-lg font-semibold">
                                    {summaryData.totalRows}
                                </p>
                            </div>

                            <div className="border rounded-lg p-4 bg-green-50">
                                <p className="text-xs text-gray-500">Success</p>
                                <p className="text-lg font-semibold text-green-600">
                                    {summaryData.successCount}
                                </p>
                            </div>

                            <div className="border rounded-lg p-4 bg-yellow-50">
                                <p className="text-xs text-gray-500">Duplicates</p>
                                <p className="text-lg font-semibold text-yellow-600">
                                    {summaryData.duplicateCount}
                                </p>
                            </div>

                            <div className="border rounded-lg p-4 bg-red-50">
                                <p className="text-xs text-gray-500">Failed</p>
                                <p className="text-lg font-semibold text-red-600">
                                    {summaryData.failedCount}
                                </p>
                            </div>

                        </div> */}
                        <div className="grid grid-cols-4 gap-4">

                            <StatCard
                                icon={FileSpreadsheet}
                                iconBg="bg-blue-500"
                                borderColor="bg-blue-500"
                                label={t("leadsC.import.totalRows")}
                                value={summaryData.totalRows}
                            />

                            <StatCard
                                icon={CheckCircle2}
                                iconBg="bg-green-500"
                                borderColor="bg-green-500"
                                label={t("leadsC.import.success")}
                                value={summaryData.successCount}
                            />

                            <StatCard
                                icon={Copy}
                                iconBg="bg-yellow-500"
                                borderColor="bg-yellow-500"
                                label={t("leadsC.import.duplicates")}
                                value={summaryData.duplicateCount}
                            />

                            <StatCard
                                icon={AlertTriangle}
                                iconBg="bg-red-500"
                                borderColor="bg-red-500"
                                label={t("leadsC.import.failed")}
                                value={summaryData.failedCount}
                            />

                        </div>

                        {/* duplicate button */}
                        {summaryData.duplicateCount > 0 && (
                            <Button
                                variant="outline"
                                onClick={() => setShowDuplicates(!showDuplicates)}
                            >
                                {showDuplicates ? t("leadsC.import.hideDuplicates") : t("leadsC.import.viewDuplicates")}
                            </Button>
                        )}

                        {/* duplicate table */}
                        {showDuplicates && (
                            <div className="border rounded-lg overflow-hidden">
                                <div className="bg-gray-50 px-4 py-2 text-sm font-medium">
                                    {t("leadsC.import.duplicateRecords")}
                                </div>

                                <table className="w-full text-sm">
                                    <thead className="bg-gray-100 text-gray-600">
                                        <tr>
                                            <th className="text-start p-2">{t("leadsC.import.row")}</th>
                                            <th className="text-start p-2">{t("leadsC.import.email")}</th>
                                            <th className="text-start p-2">{t("leadsC.import.phone")}</th>
                                            <th className="text-start p-2">{t("leadsC.import.reason")}</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {summaryData.errors.map((item, index) => (
                                            <tr key={index} className="border-t">
                                                <td className="p-2">
                                                    <bdi>{item.rowNumber}</bdi>
                                                </td>
                                                <td className="p-2">
                                                    <bdi>{item.email}</bdi>
                                                </td>
                                                <td className="p-2">
                                                    <bdi>{item.phone}</bdi>
                                                </td>
                                                <td className="p-2 text-red-500 flex items-center gap-1">
                                                    <AlertCircle size={14} />
                                                    {item.reason}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <DialogFooter>
                            <Button variant={"danger"} onClick={resetDialog}>
                                {t("leadsC.import.done")}
                            </Button>
                        </DialogFooter>

                    </div>
                )}

            </DialogContent>
        </Dialog >
    );
};

export default ImportLeadDialog;