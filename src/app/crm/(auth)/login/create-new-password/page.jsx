"use client";

import React, { useState } from "react";
import LanguageToggleButton from "@/components/reuseableComponents/LanguageToggleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";
import { useRouter } from "next/navigation";
import { VscEye, VscEyeClosed } from "react-icons/vsc";
import Image from "next/image";
import { MdOutlineArrowForward } from "react-icons/md";

const ResetPassword = () => {
    const t = useT("crm");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const router = useRouter();

    const handleSubmit = async () => {
        if (!newPassword || !confirmPassword) return;
        if (newPassword !== confirmPassword) {
            alert(t("crmAuth.reset.mismatch"));
            return;
        }

        try {
            console.log("New Password:", newPassword);
            if (newPassword === confirmPassword) {
                setShowSuccess(true);
            }
            // router.push("/crm/login");
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="relative w-full h-full flex items-center justify-center">
            {/* Language Toggle */}
            <div className="absolute top-5 end-5">
                <LanguageToggleButton variant="danger" />
            </div>

            <div className="w-full max-w-xl px-8 md:px-12 py-8 text-center">
                {/* Title */}
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    {t("crmAuth.reset.title")}
                </h1>

                <p className="text-gray-500 text-sm mb-10">{t("crmAuth.reset.subtitle")}</p>

                {/* New Password */}
                <div className="mb-6 text-start">
                    <label className="block mb-2 text-sm text-gray-700">
                        {t("crmAuth.reset.newPassword")}
                    </label>

                    <div className="relative">
                        <Input
                            type={showNew ? "text" : "password"}
                            placeholder={t("crmAuth.reset.placeholder")}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="border border-gray-200 text-start pe-10"
                        />

                        <button
                            type="button"
                            onClick={() => setShowNew(!showNew)}
                            className="absolute top-1/2 -translate-y-1/2 end-3 text-gray-500"
                        >
                            {showNew ? <VscEye size={24} className="cursor-pointer" /> : <VscEyeClosed size={24} className="cursor-pointer" />}
                        </button>
                    </div>
                </div>

                {/* Confirm Password */}
                <div className="mb-6 text-start">
                    <label className="block mb-2 text-sm text-gray-700">
                        {t("crmAuth.reset.confirmPassword")}
                    </label>

                    <div className="relative">
                        <Input
                            type={showConfirm ? "text" : "password"}
                            placeholder={t("crmAuth.reset.placeholder")}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="border border-gray-200 text-start pe-10"
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            className="absolute top-1/2 -translate-y-1/2 end-3 text-gray-500"
                        >
                            {showConfirm ? <VscEye size={24} className="cursor-pointer" /> : <VscEyeClosed size={24} className="cursor-pointer" />}
                        </button>
                    </div>
                </div>

                {/* Button */}
                <Button
                    variant="danger"
                    className="w-full mb-6"
                    disabled={!newPassword || !confirmPassword}
                    onClick={handleSubmit}
                >
                    {t("crmAuth.reset.button")}
                </Button>

                {/* Footer */}
                <div className="absolute left-1/2 transform -translate-x-1/2 bottom-2 text-xs text-gray-400">
                    {t("crmAuth.footer.copyright")}
                    <br />
                    {t("crmAuth.footer.links")}
                </div>
            </div>

            {/* Success Modal */}
            {showSuccess && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white rounded-4xl p-6 w-full max-w-md text-center">
                        <div className="flex items-center justify-center">
                            <svg width="144px" height="144px" viewBox="-4.8 -4.8 57.60 57.60" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#CCCCCC" stroke-width="0.096"></g><g id="SVGRepo_iconCarrier"> <rect width="48" height="48" fill="white" fill-opacity="0.01"></rect> <path d="M24 4L29.2533 7.83204L35.7557 7.81966L37.7533 14.0077L43.0211 17.8197L41 24L43.0211 30.1803L37.7533 33.9923L35.7557 40.1803L29.2533 40.168L24 44L18.7467 40.168L12.2443 40.1803L10.2467 33.9923L4.97887 30.1803L7 24L4.97887 17.8197L10.2467 14.0077L12.2443 7.81966L18.7467 7.83204L24 4Z" fill="#059905" stroke="#ffffff" stroke-width="2.448" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M17 24L22 29L32 19" stroke="white" stroke-width="2.448" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>
                        </div>
                        <h2 className="text-2xl font-bold mb-4 text-gray-700">
                            {t("crmAuth.reset.successTitle")}
                        </h2>
                        <p className="text-gray-500 mb-6 text-sm">
                            {t("crmAuth.reset.successBody")}
                        </p>
                        <div className="">
                            <Button variant="danger" onClick={() => router.push("/crm/login")}>
                            {t("crmAuth.reset.goToLogin")} <MdOutlineArrowForward size={20} className="inline-block rtl:rotate-180" />
                        </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResetPassword;