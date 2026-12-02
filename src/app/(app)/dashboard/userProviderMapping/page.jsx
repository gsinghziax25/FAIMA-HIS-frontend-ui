"use client";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { getUserRoleMappingTable } from "./constants";
import { useGetProviderProfilesQuery } from "@/features/api/providerProfile";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useMemo } from "react";
import TimeConvert from "@/components/helper/TimeConverter";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

const formatTime = (time, lang) => {
  if (!time) return "-";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0);

  return date.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const Page = () => {
  const t = useT("provider");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(() => getUserRoleMappingTable(router, t), [router, t]);
  const { data: providerProfile, isLoading } = useGetProviderProfilesQuery();

  const tableData = useMemo(
    () =>
      (providerProfile?.data || []).map((item) => ({
        ...item,
        userName: item.userFullName || "-",
        providerName: item.providerMasterName || "-",
        department: item.departmentName || "-",
        providerType: item.providerType || "-",
        specialization: item.specialization || "-",
        designation: item.designation || "-",
        consultationFee: item.consultationFee ?? "-",
        teleconsultation: item.isAvailableForTeleconsultation
          ? t("common.yes")
          : t("common.no"),
        status: item.isActive
          ? t("userProviderMapping.status.active")
          : t("userProviderMapping.status.inactive"),
        createdOn: TimeConvert({
          utcDateTime: item.createdOn,
        }),
        availableTime: `${formatTime(item.availableFrom, lang)} - ${formatTime(item.availableTo, lang)}`,
      })),
    [providerProfile?.data, t, lang]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("userProviderMapping.list.title")}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/userProviderMapping/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("userProviderMapping.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("userProviderMapping.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1 overflow-hidden">
        {isLoading ? (
          <TableSkeleton rowsPerPage={8} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            pageName={t("userProviderMapping.list.tableName")}
            cardShow={true}
            showSearchAndFilter={true}
            height="auto"
          />
        )}
      </div>
    </div>
  );
};

export default Page;
