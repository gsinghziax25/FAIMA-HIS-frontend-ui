"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { useGetAllFollowUpListQuery } from "@/features/api/opdMasterApi";
import { useT } from "@/lib/i18n/useT";

const FollowUps = () => {
  const t: any = useT("dashboard");
  const followupColumns = [
    // { header: "Code", accessor: "code" },
    {
      header: t("followUps.columns.date"),
      accessor: "followupDate",
      sortable: true,
      render: (row: any) => <bdi>{row.followupDate}</bdi>,
    },
    {
      header: t("followUps.columns.slot"),
      accessor: "slot",
      sortable: true,
      render: (row: any) => <bdi>{row.slot}</bdi>,
    },
    { header: t("followUps.columns.reason"), accessor: "reason", sortable: true },
  ];

  const {
    data: allFollowUpList,
    isLoading: investigationLoading,
    isError: investigationError,
  } = useGetAllFollowUpListQuery(undefined);

  console.log(allFollowUpList, "allFollowUpList?");
  const tableData = allFollowUpList?.data?.map((item: any) => ({
    followupDate: item.followUpDate,
    slot: item?.followUpDate,
    reason: item?.followUpReason,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        {/* Header */}

        <div className="mt-5 grid grid-cols-1">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3">
            <h1 className="text-2xl font-semibold text-gray-700">
              {t("followUps.title")}
            </h1>
          </div>

          <div className="mt-4 bg-white border border-gray-200 rounded-md p-4">
            {/* {isDoctorLoading ? (
                   <TableSkeleton rowsPerPage={rowsPerPage} />
                 ) : ( */}
            <DataTable
              columns={followupColumns}
              data={tableData}
              height="22rem"
              showSearchAndFilter={false}
            />
            {/* )} */}
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col md:flex-row gap-5 justify-between items-center mt-8 text-sm text-gray-700 w-full">
            {/* <span>
                   Showing <span className="font-bold">{showingFrom}</span> to
                   <span className="font-bold">{showingTo}</span> of
                   <span className="font-bold">{filteredData.length}</span> results
                 </span> */}

            {/* <Pagination
                   page={currentPage}
                   totalPages={totalPages}
                   onNext={() => setCurrentPage((prev) => prev + 1)}
                   onPrev={() => setCurrentPage((prev) => prev - 1)}
                   onPage={(page) => setCurrentPage(page)}
                 /> */}
          </div>
        </div>
      </div>
    </>
  );
};

export default FollowUps;
