// "use client";

// import React, { useMemo, useState } from "react";
// import { Button } from "@/components/ui/button";
// import { FiPlus } from "react-icons/fi";
// import { GiExitDoor } from "react-icons/gi";
// import DataTable from "@/components/reuseableComponents/DataTable";
// import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
// import { useRouter } from "next/navigation";
// import { useDataTablePagination } from "@/hooks/useDataTablePagination";
// import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
// import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
// import {
//   useGetOTCasesQuery,
//   useStartOTCaseMutation,
//   useCompleteOTCaseMutation,
//   useCancelOTCaseMutation,
// } from "@/features/api/otApi";
// import { getOTCaseTable } from "./constants";
// import { useT } from "@/lib/i18n/useT";
// import { useGetOtProcedureRequestsQuery } from "@/features/api/stationRequestsApi";
// import OtRequestsPanel from "./components/OtRequestsPanel";

// const CancelCaseDialog = ({ open, onOpenChange, otCase, onConfirm, submitting }) => {
//   const t = useT("ot");
//   const [reason, setReason] = useState("");

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-md">
//         <DialogTitle>
//           {t("otList.cancelDialog.title")} <bdi>{otCase?.caseNumber}</bdi>
//         </DialogTitle>
//         <p className="text-sm text-gray-500 mt-1">
//           {otCase?.patientName} — {otCase?.procedureName}
//         </p>
//         <textarea
//           value={reason}
//           onChange={(e) => setReason(e.target.value)}
//           placeholder={t("otList.cancelDialog.reasonPlaceholder")}
//           className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1 min-h-24"
//         />
//         <div className="flex justify-end gap-2 mt-4">
//           <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
//             {t("common.back")}
//           </Button>
//           <Button
//             variant="danger"
//             disabled={submitting || !reason.trim()}
//             onClick={() => onConfirm(reason)}
//           >
//             {t("otList.cancelDialog.confirm")}
//           </Button>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const OtCasesPage = () => {
//   const t = useT("ot");
//   const tp = useT("opd");
//   const router = useRouter();
//   const [cancelTarget, setCancelTarget] = useState(null);
//   // "cases" = the OT worklist, "requests" = OPD Doctor Station procedure requests waiting to be scheduled.
//   const [view, setView] = useState("cases");
//   const { data: requestsResp } = useGetOtProcedureRequestsQuery({ status: "Requested" });
//   const requestCount = requestsResp?.data?.length ?? 0;

//   const { searchPagination, handleSearchChange, getPaginationProps } =
//     useDataTablePagination();
//   const { data: cases, isLoading: casesLoading } = useGetOTCasesQuery(
//     searchPagination,
//     { refetchOnMountOrArgChange: true }
//   );

//   const [startCase] = useStartOTCaseMutation();
//   const [completeCase] = useCompleteOTCaseMutation();
//   const [cancelCase, { isLoading: cancelling }] = useCancelOTCaseMutation();

//   const handleStart = async (row) => {
//     try {
//       await startCase(row.id).unwrap();
//       handleApiSuccess(t("otList.toast.started"));
//     } catch (error) {
//       handleApiError(error?.data || error);
//     }
//   };

//   const handleComplete = async (row) => {
//     try {
//       await completeCase(row.id).unwrap();
//       handleApiSuccess(t("otList.toast.completed"));
//     } catch (error) {
//       handleApiError(error?.data || error);
//     }
//   };

//   const handleConfirmCancel = async (reason) => {
//     try {
//       await cancelCase({ id: cancelTarget.id, reason }).unwrap();
//       handleApiSuccess(t("otList.toast.cancelled"));
//       setCancelTarget(null);
//     } catch (error) {
//       handleApiError(error?.data || error);
//     }
//   };

//   const columns = getOTCaseTable(router, handleStart, handleComplete, setCancelTarget, t);

//   const tableData = useMemo(
//     () =>
//       cases?.data?.map((c) => ({
//         id: c.id,
//         caseNumber: c.caseNumber,
//         patientName: c.patientName,
//         patientNameArabic: c.patientNameArabic,
//         patientMRN: c.patientMRN,
//         procedureName: c.procedureName,
//         theatreName: c.theatreName,
//         surgeonName: c.surgeonName,
//         scheduledDate: c.scheduledDate,
//         priority: c.priority,
//         status: c.status,
//       })) ?? [],
//     [cases]
//   );

//   return (
//     <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
//       <div className="flex items-center gap-2 justify-between">
//         <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
//           {t("otList.title")}
//         </h1>
//         <div className="flex items-center gap-2">
//           <Button
//             variant="danger"
//             onClick={() => router.push(`/dashboard/otCases/create`)}
//           >
//             <FiPlus className="w-5 h-5" /> {t("otList.bookCase")}
//           </Button>
//           <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
//             <GiExitDoor className="w-5 h-5" /> {t("otList.exit")}
//           </Button>
//         </div>
//       </div>
//       <div role="tablist" className="flex flex-wrap gap-1 border-b border-gray-300">
//         {["cases", "requests"].map((id) => {
//           const active = view === id;
//           return (
//             <button
//               key={id}
//               type="button"
//               role="tab"
//               aria-selected={active}
//               onClick={() => setView(id)}
//               className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px cursor-pointer transition ${
//                 active
//                   ? "border-(--primary-red) text-(--primary-red)"
//                   : "border-transparent text-gray-600 hover:text-(--primary-red)"
//               }`}
//             >
//               {tp(`otRequests.tabs.${id}`)}
//               {id === "requests" && (
//                 <span
//                   className={`rounded-full px-2 py-0.5 text-xs ${
//                     active ? "bg-red-50 text-(--primary-red)" : "bg-gray-100 text-gray-600"
//                   }`}
//                 >
//                   <bdi>{requestCount}</bdi>
//                 </span>
//               )}
//             </button>
//           );
//         })}
//       </div>
//       {view === "requests" && <OtRequestsPanel />}
//       <div className={`bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1 ${view === "requests" ? "hidden" : ""}`}>
//         {casesLoading ? (
//           <TableSkeleton rows={6} columns={9} />
//         ) : (
//           <DataTable
//             columns={columns}
//             data={tableData}
//             cardShow={true}
//             pageName={t("otList.tableName")}
//             onSearchChange={handleSearchChange}
//             pagination={getPaginationProps(cases)}
//           />
//         )}
//       </div>

//       <CancelCaseDialog
//         open={!!cancelTarget}
//         onOpenChange={(open) => !open && setCancelTarget(null)}
//         otCase={cancelTarget}
//         onConfirm={handleConfirmCancel}
//         submitting={cancelling}
//       />
//     </div>
//   );
// };

// export default OtCasesPage;

"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Ban, TriangleAlert, UserRound, Info } from "lucide-react";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useRouter } from "next/navigation";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/Dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  useGetOTCasesQuery,
  useStartOTCaseMutation,
  useCompleteOTCaseMutation,
  useCancelOTCaseMutation,
} from "@/features/api/otApi";
import { getOTCaseTable } from "./constants";
import { useT } from "@/lib/i18n/useT";
import { useGetOtProcedureRequestsQuery } from "@/features/api/stationRequestsApi";
import OtRequestsPanel from "./components/OtRequestsPanel";

const REQUEST_TABS = [
  { id: "requests", source: "OPD", labelKey: "otRequests.tabs.requests" },
  { id: "ipdRequests", source: "IPD", labelKey: "otRequests.tabs.ipdRequests" },
];

const CancelCaseDialog = ({
  open,
  onOpenChange,
  otCase,
  onConfirm,
  submitting,
}) => {
  const t = useT("ot");
  const [reason, setReason] = useState("");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[calc(100%-2rem)] max-w-2xl max-h-[90dvh] overflow-y-auto gap-0 rounded-xl border-0 bg-white font-sans text-sm leading-5"
        closeClassName="top-6 end-6 text-white [&_svg]:text-white"
      >
        <DialogHeader className="rounded-t-xl bg-gradient-to-r from-[#19334f] to-[#142b46] px-6 py-5 pe-14 text-start text-white">
          {" "}
          <div className="flex items-center gap-4">
            <Ban className="h-8 w-8 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <DialogTitle className="text-lg leading-6 font-semibold text-white">
                  {t("otList.cancelDialog.title")}
                </DialogTitle>
                <span className="inline-flex items-center gap-2 rounded-lg bg-orange-200 px-2.5 py-1 text-xs font-medium text-amber-950">
                  <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                  {t("otList.cancelDialog.requestBadge")}
                </span>
              </div>
              <div className="mt-1 text-sm font-normal leading-5 text-white/80">
                <bdi>{otCase?.caseNumber}</bdi>
              </div>
            </div>
          </div>
        </DialogHeader>
        <div className="space-y-4 px-6 py-4">
          <DialogDescription className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium leading-5 text-[#21466d]">
            <UserRound className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">
              {otCase?.patientName} {"\u2014"} {otCase?.procedureName}
            </span>
          </DialogDescription>
          <div>
            <label
              htmlFor="ot-cancel-reason"
              className="mb-2 block text-sm font-medium leading-5 text-[#19334f]"
            >
              {t("otList.cancelDialog.reasonLabel")}{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="ot-cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              maxLength={500}
              placeholder={t("otList.cancelDialog.reasonPlaceholder")}
              className="block min-h-28 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-normal leading-6 placeholder:text-gray-400 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <div className="mt-1.5 text-end text-xs font-normal leading-4 text-gray-500">
              {t("otList.cancelDialog.characterCount", {
                count: reason.length,
                max: 500,
              })}
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-3 text-sm font-normal leading-5 text-[#21466d]">
            <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
            {t("otList.cancelDialog.notice")}
          </div>
        </div>
        <DialogFooter className="gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
          <Button
            className="h-10 rounded-lg px-5 text-sm font-medium"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {t("otList.cancelDialog.keepCase")}
          </Button>
          <Button
            className="h-10 rounded-lg px-5 text-sm font-medium"
            variant="danger"
            disabled={submitting || !reason.trim()}
            onClick={() => onConfirm(reason.trim())}
          >
            <Ban className="h-5 w-5" aria-hidden="true" />
            {t("otList.cancelDialog.cancelCase")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const OtCasesPage = () => {
  const t = useT("ot");
  const tp = useT("opd");
  const router = useRouter();
  const [cancelTarget, setCancelTarget] = useState(null);
  // "cases" = the OT worklist, "requests" / "ipdRequests" = OPD / IPD procedure requests waiting to be scheduled.
  const [view, setView] = useState("cases");
  const { data: opdResp } = useGetOtProcedureRequestsQuery({
    status: "Requested",
    source: "OPD",
  });
  const { data: ipdResp } = useGetOtProcedureRequestsQuery({
    status: "Requested",
    source: "IPD",
  });
  const requestCounts = {
    OPD: opdResp?.data?.length ?? 0,
    IPD: ipdResp?.data?.length ?? 0,
  };

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: cases, isLoading: casesLoading } = useGetOTCasesQuery(
    searchPagination,
    { refetchOnMountOrArgChange: true }
  );

  const [startCase] = useStartOTCaseMutation();
  const [completeCase] = useCompleteOTCaseMutation();
  const [cancelCase, { isLoading: cancelling }] = useCancelOTCaseMutation();

  const handleStart = async (row) => {
    try {
      await startCase(row.id).unwrap();
      handleApiSuccess(t("otList.toast.started"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleComplete = async (row) => {
    try {
      await completeCase(row.id).unwrap();
      handleApiSuccess(t("otList.toast.completed"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleConfirmCancel = async (reason) => {
    try {
      await cancelCase({ id: cancelTarget.id, reason }).unwrap();
      handleApiSuccess(t("otList.toast.cancelled"));
      setCancelTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const columns = getOTCaseTable(
    router,
    handleStart,
    handleComplete,
    setCancelTarget,
    t
  );

  const tableData = useMemo(
    () =>
      cases?.data?.map((c) => ({
        id: c.id,
        caseNumber: c.caseNumber,
        patientName: c.patientName,
        patientNameArabic: c.patientNameArabic,
        patientMRN: c.patientMRN,
        procedureName: c.procedureName,
        theatreName: c.theatreName,
        surgeonName: c.surgeonName,
        scheduledDate: c.scheduledDate,
        priority: c.priority,
        status: c.status,
      })) ?? [],
    [cases]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("otList.title")}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/otCases/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("otList.bookCase")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5" /> {t("otList.exit")}
          </Button>
        </div>
      </div>

      <Tabs value={view} onValueChange={setView} className="gap-0">
        <TabsList>
          {/* Transparent border on inactive tabs keeps height stable when switching. */}
          <TabsTrigger value="cases" className="border-b-2 border-transparent">
            {tp("otRequests.tabs.cases")}
          </TabsTrigger>
          {REQUEST_TABS.map(({ id, source, labelKey }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="group flex items-center gap-2 border-b-2 border-transparent"
            >
              {tp(labelKey)}
              <span className="rounded-full px-2 py-0.5 text-xs bg-gray-100 text-gray-600 group-data-[state=active]:bg-red-50 group-data-[state=active]:text-(--primary-red)">
                <bdi>{requestCounts[source]}</bdi>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {REQUEST_TABS.map(({ id, source }) => (
          <TabsContent key={id} value={id}>
            <OtRequestsPanel source={source} />
          </TabsContent>
        ))}
        <TabsContent
          value="cases"
          forceMount
          className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1 data-[state=inactive]:hidden"
        >
          {casesLoading ? (
            <TableSkeleton rows={6} columns={9} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("otList.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(cases)}
            />
          )}
        </TabsContent>
      </Tabs>

      <CancelCaseDialog
        key={cancelTarget?.id || "closed"}
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        otCase={cancelTarget}
        onConfirm={handleConfirmCancel}
        submitting={cancelling}
      />
    </div>
  );
};

export default OtCasesPage;
