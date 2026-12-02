"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiGrid, FiList } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  useGetAdmissionsQuery,
  useLazyGetAdmissionHistoryQuery,
} from "@/features/api/ipdApi";

import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { handleApiError } from "@/utils/alertServices";
import { openIpdPdf } from "@/utils/opdPdf";
import { useT } from "@/lib/i18n/useT";
import { getAdmissionTable } from "./constants";
import { DischargeAdmissionModal } from "./components/DischargeAdmissionModal";
import TransferRequestModal from "./components/TransferRequestModal";
import AdmissionHistoryModal from "./components/AdmissionHistoryModal";
import OtRequestModal from "./components/Otrequestmodal";

// Discharge summary PDF (HIS.IPDAPI) — reachable both right after a successful discharge
// (see the success dialog below) and later, from the worklist row's Print action, since a
// discharge summary is something staff commonly need to reprint well after the fact.
const printDischargeSummary = (admissionId) =>
  openIpdPdf(`/api/IPD_Admission/${admissionId}/discharge-summary-pdf`);

const IpdAdmissionPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const [historyModal, setHistoryModal] = useState({
    open: false,
    admission: null,
  });
  const [triggerGetHistory, { data: historyData, isFetching: historyLoading }] =
    useLazyGetAdmissionHistoryQuery();
  const [dischargeModal, setDischargeModal] = useState({
    open: false,
    admission: null,
  });
  const [transferModal, setTransferModal] = useState({
    open: false,
    admission: null,
  });
  const [otModal, setOtModal] = useState({ open: false, admission: null });
  const handleOpenOtRequest = (row) =>
    setOtModal({ open: true, admission: row });

  const handleViewHistory = (row) => {
    setHistoryModal({ open: true, admission: row });
    triggerGetHistory(row.id);
  };

  const handleOpenDischarge = (row) => {
    setDischargeModal({ open: true, admission: row });
  };

  const handleOpenTransfer = (row) => {
    setTransferModal({ open: true, admission: row });
  };

  const handlePrintSummary = async (row) => {
    try {
      await printDischargeSummary(row.id);
    } catch (error) {
      handleApiError(error?.message || t("admList.errors.pdfFailed"));
    }
  };

  const columns = getAdmissionTable(
    router,
    handleViewHistory,
    handleOpenDischarge,
    handlePrintSummary,
    handleOpenTransfer,
    t,
    handleOpenOtRequest
  );

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: admissions, isLoading: admissionsLoading } =
    useGetAdmissionsQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  // Discharge-planning worklist (SRS DIS-01) — a client-side filter over the
  // existing admissions list rather than a separate page/query, per scope.
  const [showDischargeReadyOnly, setShowDischargeReadyOnly] = useState(false);

  const tableData = useMemo(() => {
    const rows = admissions?.data ?? [];
    return showDischargeReadyOnly
      ? rows.filter(
          (row) => row?.isDischargeReady === true && row?.status === "Admitted"
        )
      : rows;
  }, [admissions, showDischargeReadyOnly]);

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("admList.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/ipdAdmission/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("admList.newAdmission")}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push(`/dashboard/ipdCensus`)}
            >
              <FiGrid className="w-5 h-5" /> {t("admList.currentCensus")}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push(`/dashboard/ipdAdmission/requests`)}
            >
              <FiList className="w-5 h-5" /> {t("admList.admissionQueue")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5" /> {t("admList.exit")}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none w-fit">
            <input
              type="checkbox"
              checked={showDischargeReadyOnly}
              onChange={(e) => setShowDischargeReadyOnly(e.target.checked)}
              className="w-4 h-4 accent-primary cursor-pointer"
            />
            {t("admList.dischargeReadyOnly")}
          </label>
        </div>

        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("admList.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(admissions)}
            loading={admissionsLoading}
          />
        </div>
      </div>

      <AdmissionHistoryModal
        open={historyModal.open}
        onOpenChange={(open) => setHistoryModal((prev) => ({ ...prev, open }))}
        admission={historyModal.admission}
        history={historyData?.data ?? historyData}
        isLoading={historyLoading}
      />

      <DischargeAdmissionModal
        open={dischargeModal.open}
        onOpenChange={(open) =>
          setDischargeModal((prev) => ({ ...prev, open }))
        }
        admission={dischargeModal.admission}
      />

      <TransferRequestModal
        open={transferModal.open}
        onOpenChange={(open) => setTransferModal((prev) => ({ ...prev, open }))}
        admission={transferModal.admission}
      />

      <OtRequestModal
        open={otModal.open}
        onOpenChange={(open) => setOtModal((prev) => ({ ...prev, open }))}
        admission={otModal.admission}
      />
    </>
  );
};

export default IpdAdmissionPage;
