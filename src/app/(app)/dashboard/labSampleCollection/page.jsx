"use client";

import SampleCollectionTab from "../labManagement/components/SampleCollectionTab";
import { useT } from "@/lib/i18n/useT";

export default function LabSampleCollectionPage() {
  const t = useT("lab");
  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 pt-4 w-full">
      <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
        {t("labPages.sampleCollection")}
      </h1>
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <SampleCollectionTab />
      </div>
    </div>
  );
}
