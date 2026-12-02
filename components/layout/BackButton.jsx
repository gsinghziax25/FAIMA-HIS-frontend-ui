"use client";

import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";

const BackButton = ({ className = "", route }) => {
  const t = useT("shell");
  const router = useRouter();

  const handleClick = () => {
    if (route) {
      router.push(route);
    } else {
      router.back();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t("common.goBack")}
      className={`group w-10 h-10 rounded-full border border-gray-300 bg-gray-100 flex items-center justify-center
        cursor-pointer transition-all duration-300 ease-out
        hover:bg-(--primary-red) hover:border-(--primary-red) hover:text-white
        hover:shadow-lg hover:scale-105 active:scale-95
        focus:outline-none focus:ring-2 focus:ring-(--primary-red)/30 ${className}`}
    >
      <GoArrowLeft className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5" />
    </button>
  );
};

export default BackButton;
