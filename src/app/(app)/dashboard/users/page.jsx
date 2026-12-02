"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiSearch } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useUsersQuery } from "@/features/api/usersApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getUserCreationTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import { useState } from "react";
import useDebounce from "@/hooks/useDebounce";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const UserListPage = () => {
  const t = useT("access");
  const { date: fmtDate } = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(
    () => getUserCreationTableColumns(router, t),
    [router, t]
  );
  const [dateRange, setDateRange] = useState({
    from: "",
    to: "",
    fromTime: "00:00",
    toTime: "23:59",
  });
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const queryParams = useMemo(
    () => ({
      ...searchPagination,
      SearchTerm: debouncedSearch,
      FromDate: dateRange?.from ? formatDate(dateRange.from) : "",
      ToDate: dateRange?.to ? formatDate(dateRange.to) : "",
    }),
    [searchPagination, debouncedSearch, dateRange]
  );
  const { data: usersData, isLoading: usersLoading } = useUsersQuery(
    queryParams,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = useMemo(
    () =>
      usersData?.data?.map((voucher, index) => ({
        srNo: index + 1,
        id: voucher.id,
        firstName:
          voucher.salutation +
          "  " +
          voucher.firstname +
          " " +
          voucher.lastname,
        userName: voucher.userName,
        email: voucher.email,
        phoneNumber: voucher.phoneNumber || t("users.values.na"),
        lastLogin: voucher.lastLoginTime
          ? fmtDate(voucher.lastLoginTime)
          : t("users.values.never"),
        createdOn: voucher.createdOn
          ? fmtDate(voucher.createdOn)
          : t("users.values.na"),
        isActive: voucher.isActive,
      })) ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [usersData, t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl font-bold uppercase text-gray-700">
          {t("users.list.title")}
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/users/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("users.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("users.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1 ">
        <div className="flex px-4 py-4 items-center justify-between">
          {/* Search */}
          <div className="w-full md:w-72">
            <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={searchText}
              onChange={(e) => {
                const value = e.target.value.replace(/^\s+/, "");
                setSearchText(value);
              }}
              placeholder={t("users.list.searchPlaceholder")}
              className="ps-4"
            />
          </div>

          {/* Date Range */}
          <div className="w-full md:w-auto flex items-center gap-2">
            <DateTimeRangePicker
              value={dateRange}
              onChange={(selectedRange) => {
                setDateRange(selectedRange);
              }}
              showTime={false}
              showPresets={true}
              placeholder={t("users.list.dateRangePlaceholder")}
              maxDate={new Date()}
            />
            {(dateRange?.from || dateRange?.to) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDateRange({
                    from: "",
                    to: "",
                    fromTime: "00:00",
                    toTime: "23:59",
                  });
                }}
                className="hover:translate-y-0"
              >
                {t("users.list.clearFilter")}
              </Button>
            )}
          </div>
        </div>
        {usersLoading ? (
          // <TableSkeleton rowsPerPage={10} />
          ""
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            pageName={t("users.list.tableName")}
            cardShow={true}
            loading={usersLoading}
            // onSearchChange={handleSearchChange}
            pagination={getPaginationProps(usersData)}
            showSearchAndFilter={false}
            showGlobalSearch={false}
          />
        )}
      </div>
    </div>
  );
};

export default UserListPage;
