"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import {
  useDeletePurchasePhoneNumberMutation,
  useGetPurchasePhoneNumberQuery,
} from "@/features/api/aiApi";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { getPhoneNumbersTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import Swal from "sweetalert2";
import { Country } from "country-state-city";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

export default function PhoneNumber() {
  const router = useRouter();
  const t: any = useT("crm");
  const [deletePurchasePhoneNumber, { isLoading: isDeleting }] =
    useDeletePurchasePhoneNumberMutation();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: getPhoneNumbersList, isLoading: isLoading } =
    useGetPurchasePhoneNumberQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const handleDelete = async (phoneNumber) => {
    if (isDeleting) return;

    const result = await Swal.fire({
      title: t("hisAIC.phoneNumber.confirm.title"),
      text: phoneNumber.number
        ? t("hisAIC.phoneNumber.confirm.text", {
            number: `⁦${phoneNumber.number}⁩`,
          })
        : t("hisAIC.phoneNumber.confirm.textGeneric"),
      icon: "warning",
      showCancelButton: true,
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6B7280",
      confirmButtonText: t("hisAIC.phoneNumber.confirm.yes"),
    });

    if (!result.isConfirmed) return;

    try {
      await deletePurchasePhoneNumber({
        phone_number: phoneNumber.id,
      }).unwrap();
      await Swal.fire({
        title: t("hisAIC.phoneNumber.deleted.title"),
        text: t("hisAIC.phoneNumber.deleted.text"),
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      const apiError = error as {
        data?: { detail?: string; message?: string };
      };
      await Swal.fire({
        title: t("hisAIC.phoneNumber.deleteFailed.title"),
        text:
          apiError.data?.detail ||
          apiError.data?.message ||
          t("hisAIC.phoneNumber.deleteFailed.text"),
        icon: "error",
      });
    }
  };
  const columns = getPhoneNumbersTable(handleDelete, t);

  const tableData = useMemo(
    () =>
      (getPhoneNumbersList?.items ?? []).map((item) => ({
        ...item,
        number: item?.number,
        type: item.type,
        country:
          Country.getCountryByCode(String(item.country ?? "").toUpperCase())
            ?.name ||
          item.country ||
          "-",
      })),
    [getPhoneNumbersList]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("hisAIC.phoneNumber.title")}
        </h1>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push(`/crm/dashboard/hisAI/phoneNumber/create`)
            }
          >
            <FiPlus className="w-5 h-5" />{" "}
            {t("hisAIC.phoneNumber.addPhoneNumber")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("hisAIC.phoneNumber.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName="Entity"
            showSearchAndFilter={false}
            showGlobalSearch={false}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(getPhoneNumbersList)}
          />
        )}
      </div>
    </div>
  );
}
