"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";

const DoctorPatients = () => {
  const t: any = useT("dashboard");
  // Accessors stay English; only the displayed header is translated.
  // ("priotity" mirrors the original typo'd header so the accessor is unchanged.)
  const RadiologyColumns = [
    ["token_no", "tokenNo"],
    ["patient_name", "patientName"],
    ["wait_time", "waitTime"],
    ["priotity", "priority"],
    ["chief_complaint", "chiefComplaint"],
    ["action", "action"],
  ].map(([accessor, key]) => ({
    header: t(`patients.columns.${key}`),
    accessor,
  }));
  const RadiologyData = [
    {
      token_no: "A-301",
      patient_name: "Karan",
      wait_time: "25 mins",
      priority: "High",
      chief_complaint: "cough,cold",
      action: 25,
    },
    {
      token_no: "A-302",
      patient_name: "Diveya",
      wait_time: "25 mins",
      priority: "High",
      chief_complaint: "cough,cold",
      action: 25,
    },
    {
      token_no: "A-303",
      patient_name: "hardeep",
      wait_time: "25 mins",
      priority: "High",
      chief_complaint: "cough,cold",
      action: 25,
    },
  ];
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        {/* Header */}

        <div className="mt-5 grid grid-cols-1">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3">
            <h1 className="text-2xl font-semibold text-gray-700">
              {t("patients.title")}
            </h1>

            {/* <div className="flex flex-wrap items-center gap-3">
              <div
                className={`inline-flex items-center justify-center rounded-full px-3 py-2 ${
                  selectedPatients.length > 0
                    ? "var(--primary-hover) text-white  cursor-pointer "
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
                onClick={() => {
                  if (selectedPatients.length === 0) return;

                  Swal.fire({
                    // title: 'Are you sure?',
                    text: `You are about to delete ${selectedPatients.length} patient(s). This action cannot be undone!`,
                    // icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: "#446986",
                    cancelButtonColor: "#D9D9D9",
                    confirmButtonText: "Yes, delete!",
                    cancelButtonText: "Cancel",
                  }).then((result) => {
                    if (result.isConfirmed) {
                      // Do your deletion logic here
                      // For example, remove selected patients from the state
                      const remainingPatients = patientData.filter(
                        (p) => !selectedPatients.includes(p.id)
                      );
                      setSelectedPatients([]);
                      Swal.fire({
                        title: "Deleted!",
                        text: "Selected patients have been deleted.",
                        icon: "success",
                        confirmButtonText: "OK",
                        confirmButtonColor: "#446986",
                        customClass: {
                          title: "swal-title-custom",
                        },
                      });
                      // If using API call to delete, call your API here
                    }
                  });
                }}
              >
                <ImBin />
              </div>
            </div> */}
          </div>

          <div className="mt-4 bg-white border border-gray-200 rounded-md p-4">
            {/* {isDoctorLoading ? (
              <TableSkeleton rowsPerPage={rowsPerPage} />
            ) : ( */}
            <DataTable
              height="auto"
              columns={RadiologyColumns}
              data={RadiologyData}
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

export default DoctorPatients;
