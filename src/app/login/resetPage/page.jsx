"use client";

import { useState } from "react";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { showAlert } from "@/utils/sweetalert";
import { GoArrowLeft } from "react-icons/go";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useChangePasswordMutation } from '@/features/api/authApi';
import { Button } from "@/components/ui/button";

export default function ResetPassword() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { direction } = useDirection();
    const t = useT("public");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);

    // Show / hide password
    const [showNewPass, setShowNewPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);

    const [changePassword] = useChangePasswordMutation();
    const token = searchParams.get("token"); // GET TOKEN FROM PARAMS

    // Redirect if no token
    // useEffect(() => {
    //     if (!token) {
    //         showAlert("error", t.invalidToken);
    //         router.replace("/login");
    //     }
    // }, [token]);
    // if (!token) return null;

    const handleResetPassword = async () => {
        if (!newPassword.trim()) {
            showAlert("error", t("login.reset.passwordRequired"));
            return;
        }

        if (newPassword !== confirmPassword) {
            showAlert("error", t("login.reset.passwordMismatch"));
            return;
        }

        setLoading(true);
        try {
            const response = await changePassword({
                token: token,
                credentials: newPassword.trim(),
            });

            const data = await response.json();

            if (response.ok) {
                showAlert("success", t("login.reset.success"));
                router.replace("/login");
            } else {
                showAlert("error", data?.detail || t("login.shared.serverError"));
            }
        } catch (err) {
            console.error("Network error:", err);
            showAlert("error", t("login.shared.serverError"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="md:min-h-[calc(100vh-80px)] min-h-[calc(100vh-72px)]  md:mt-19 xl:mt-18 lg:mt-19 pt-10 mt-18 flex items-center justify-center bg-[#E4F5F5]"
            dir={direction}>
            <div className="bg-white m-3 shadow-lg max-w-xl w-full" style={{ borderRadius: "40px" }}>
                <div className='relative'>
                    {/* <Image src="/images/Rectangle 9.png" alt="rect logo" width="100" height="100" className="w-full h-auto object-cover rounded-t-[40px] border-b-3 border-[#101f2e]"/> */}
                    <img src="/images/Rectangle 9.png" alt="rect logo" className="w-full lg:h-[100%] md:max-h-[140px] max-h-[110px] xl:max-h-[170px] lg:max-h-[150px] h-auto object-cover rounded-t-[40px] border-b-3 border-[#101f2e]" />
                    <img src="/images/logo.png" className='absolute top-5 md:top-8 start-8 w-18 h-18 md:w-23 md:h-15 lg:w-30 lg:h-20 ' alt={t("login.shared.logoAlt")} />
                </div>

                <div className="p-6">
                    <div className="md:mt-2 mt-6 text-sm text-gray-600 text-start ps-8">
                        <Link href="/login" aria-label={t("login.shared.backToLogin")}>
                            <div className="inline-flex font-bold text-xl items-center gap-2 buttononlyhover">
                                <GoArrowLeft className="rtl:rotate-180" />
                            </div>
                        </Link>
                    </div>

                    <div className="px-6 md:pt-4 mb-6">
                        <h1
                            className="xl:text-[34px] text-[23px] lg:text-[30px] md:text-[25px] font-bold mb-1 buttononlyred text-start"
                        >
                            {t("login.reset.title")}
                        </h1>

                        <p className="text-start md:text-base text-sm mb-6">
                            {t("login.reset.subtitle")}
                        </p>

                        {/* New Password */}
                        <div className="mb-5">
                            <label
                                className="block mb-2 font-semibold text-start"
                            >
                                {t("login.reset.newPassword")}
                            </label>

                            <div className="relative">
                                <input
                                    type={showNewPass ? "text" : "password"}
                                    value={newPassword} placeholder={t("login.reset.newPasswordPlaceholder")}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full  md:py-2 py-2 px-5 border border-gray-300 pe-12 focus-ring transition-shadow shadow-sm rounded-full text-start"
                                />
                                <span
                                    className="absolute end-5 top-3 cursor-pointer text-gray-600"
                                    onClick={() => setShowNewPass(!showNewPass)}
                                >
                                    {showNewPass ? <FaEyeSlash /> : <FaEye />}
                                </span>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="mb-6">
                            <label
                                className="block mb-2 font-semibold text-start"
                            >
                                {t("login.reset.confirmPassword")}
                            </label>

                            <div className="relative">
                                <input
                                    placeholder={t("login.reset.confirmPasswordPlaceholder")}
                                    type={showConfirmPass ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full  md:py-2 py-2 px-5 border border-gray-300 pe-12 focus-ring transition-shadow shadow-sm rounded-full text-start"
                                />
                                <span
                                    className="absolute end-5 top-3 cursor-pointer text-gray-600"
                                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                                >
                                    {showConfirmPass ? <FaEyeSlash /> : <FaEye />}
                                </span>
                            </div>
                        </div>

                        <Button
                            onClick={handleResetPassword}
                            disabled={loading}
                            className="w-full "
                        >
                            {loading ? t("login.reset.resetting") : t("login.reset.resetBtn")}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
