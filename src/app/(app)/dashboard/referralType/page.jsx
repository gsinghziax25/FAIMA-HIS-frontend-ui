"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetReferralTypeMasterQuery } from "@/features/api/opdMasterApi";
import { getReferralTypeTablecolumns } from "./constants";
import { useDispatch } from "react-redux";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const ReferralListingPage = () => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const dispatch = useDispatch();
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = getReferralTypeTablecolumns(dispatch, router, t, lang);

  const {
    data: referralTypeMaster,
    isLoading,
    isError,
  } = useGetReferralTypeMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = referralTypeMaster?.data?.map(
    (ReferralCreationMaster, index) => ({
      id: ReferralCreationMaster.id,
      code: ReferralCreationMaster.code,
      name: ReferralCreationMaster.name,
      isActive: ReferralCreationMaster.isActive,
      createdAt: ReferralCreationMaster.createdOn,
    })
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("referralType.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/referralType/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("referralType.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("referralType.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(referralTypeMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default ReferralListingPage;
