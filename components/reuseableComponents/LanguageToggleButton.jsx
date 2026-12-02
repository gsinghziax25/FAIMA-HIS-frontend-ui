"use client";

import { CiGlobe } from "react-icons/ci";
import { useDirection } from "@/context/DirectionContext";
import { Button } from "@/components/ui/button";

export default function LanguageToggleButton({ variant = "danger" }) {
  const { direction, setDirection } = useDirection();

  const language = direction === "rtl" ? "ar" : "en";

  const handleToggle = () => {
    setDirection(language === "en" ? "rtl" : "ltr");
  };

  return (
    <Button
      variant={variant}
      onClick={handleToggle}
      className="flex items-center gap-2"
    >
      {language === "en" ? (
        <>
          <CiGlobe className="!w-6 !h-6" />
          عربي
        </>
      ) : (
        <>
          En
          <CiGlobe className="!w-6 !h-6" />
        </>
      )}
    </Button>
  );
}
