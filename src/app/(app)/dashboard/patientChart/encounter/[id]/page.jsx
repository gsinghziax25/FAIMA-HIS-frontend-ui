// "use client";

// import React, { use, useMemo } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { Button } from "@/components/ui/button";
// import { FiActivity, FiClipboard, FiCheckCircle, FiFileText, FiDroplet, FiLogOut, FiUser } from "react-icons/fi";
// import { GiExitDoor } from "react-icons/gi";
// import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
// import TimeConvert from "@/components/helper/TimeConverter";
// import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
// import {
//   useGetVitalSessionsByAdmissionQuery,
// } from "@/features/api/ipdApi";
// import {
//   useGetMedicationOrdersByAdmissionQuery,
// } from "@/features/api/ipdMedicationApi";
// import {
//   useGetClinicalNotesByAdmissionQuery,
//   useGetIntakeOutputSummaryQuery,
//   useGetIntakeOutputEntriesByAdmissionQuery,
// } from "@/features/api/ipdNotesIoApi";
// import { useGetDischargeMedicationsByAdmissionQuery } from "@/features/api/ipdApi";
// import { useGetVisitSummaryQuery } from "@/features/api/opdWorkflowApi";

// // ---------------------------------------------------------------------------
// // Read-only encounter detail — the drill-down behind clicking a row in the
// // Patient Chart's Encounter History (matches Epic Chart Review / Cerner
// // PowerChart Visit Navigator: click an encounter, see everything tied to
// // that one visit). Nothing here is editable; every value comes from the
// // encounter's own real documentation — IPD_Admission (+ its Vitals/Medication
// // Orders/Nursing Notes/I&O/Discharge child records) for IPD, or the existing
// // OPD visit-summary aggregation for OPD.
// // ---------------------------------------------------------------------------

// const inputSectionClass = "bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6";

// const SectionCard = ({ icon, title, children }) => (
//   <div className={inputSectionClass}>
//     <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-3">
//       {icon} {title}
//     </h2>
//     {children}
//   </div>
// );

// const Badge = ({ children, styles }) => (
//   <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}>
//     {children}
//   </span>
// );

// const STATUS_STYLES = {
//   Admitted: "bg-green-50 text-green-700 border-green-200",
//   Discharged: "bg-gray-100 text-gray-600 border-gray-300",
//   Active: "bg-green-50 text-green-700 border-green-200",
//   Discontinued: "bg-red-50 text-red-700 border-red-200",
//   Completed: "bg-gray-100 text-gray-600 border-gray-300",
// };
// const StatusBadge = ({ status }) => (
//   <Badge styles={STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"}>{status || "-"}</Badge>
// );

// const NEWS_RISK_STYLES = {
//   Low: "bg-green-50 text-green-700 border-green-300",
//   "Low-Medium": "bg-yellow-50 text-yellow-700 border-yellow-300",
//   Medium: "bg-orange-50 text-orange-700 border-orange-300",
//   High: "bg-red-50 text-red-700 border-red-300",
// };
// const NewsScoreBadge = ({ score, riskLevel }) => {
//   const hasScore = score !== null && score !== undefined && riskLevel;
//   return (
//     <span
//       className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap px-2.5 py-0.5 text-xs gap-1 ${
//         hasScore ? NEWS_RISK_STYLES[riskLevel] || "bg-gray-100 text-gray-600 border-gray-300" : "bg-gray-100 text-gray-500 border-gray-300"
//       }`}
//     >
//       {hasScore ? (
//         <>
//           <span className="font-bold">{score}</span>
//           <span>{riskLevel}</span>
//         </>
//       ) : (
//         "Not calculated"
//       )}
//     </span>
//   );
// };

// const formatDateTime = (value) => {
//   if (!value) return "-";
//   const d = new Date(value);
//   return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
// };
// const formatDate = (value) => {
//   if (!value) return "-";
//   const d = new Date(value);
//   return Number.isNaN(d.getTime()) ? "-" : d.toLocaleDateString();
// };

// // A labeled block of free-text clinical documentation — renders nothing if
// // empty, so a section with no populated fields collapses naturally.
// const DocField = ({ label, value }) =>
//   value ? (
//     <div>
//       <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
//       <p className="text-sm text-gray-800 whitespace-pre-wrap mt-0.5">{value}</p>
//     </div>
//   ) : null;

// const EmptyNote = ({ children }) => <p className="text-sm text-gray-400">{children}</p>;

// // ---------------------------------------------------------------------------
// // IPD encounter detail
// // ---------------------------------------------------------------------------
// const IpdEncounterDetail = ({ admissionId }) => {
//   const { data: admissionResp, isLoading: admissionLoading } = useGetAdmissionByIdQuery(
//     { id: admissionId },
//     { skip: !admissionId }
//   );
//   const admission = admissionResp?.data;

//   const { data: vitalsResp, isLoading: vitalsLoading } = useGetVitalSessionsByAdmissionQuery(admissionId, {
//     skip: !admissionId,
//   });
//   const vitalSessions = vitalsResp?.data ?? [];

//   const { data: ordersResp, isLoading: ordersLoading } = useGetMedicationOrdersByAdmissionQuery(admissionId, {
//     skip: !admissionId,
//   });
//   const orders = ordersResp?.data ?? ordersResp ?? [];

//   const { data: notesResp, isLoading: notesLoading } = useGetClinicalNotesByAdmissionQuery(admissionId, {
//     skip: !admissionId,
//   });
//   const notes = notesResp?.data ?? notesResp ?? [];

//   const { data: ioSummaryResp } = useGetIntakeOutputSummaryQuery(
//     { admissionId },
//     { skip: !admissionId }
//   );
//   const ioSummary = ioSummaryResp?.data ?? ioSummaryResp;

//   const { data: ioEntriesResp, isLoading: ioLoading } = useGetIntakeOutputEntriesByAdmissionQuery(admissionId, {
//     skip: !admissionId,
//   });
//   const ioEntries = ioEntriesResp?.data ?? ioEntriesResp ?? [];

//   const isDischarged = admission?.status === "Discharged";
//   const { data: dischargeMedsResp } = useGetDischargeMedicationsByAdmissionQuery(admissionId, {
//     skip: !admissionId || !isDischarged,
//   });
//   const dischargeMeds = dischargeMedsResp?.data ?? dischargeMedsResp ?? [];

//   const hasHP = admission && [
//     admission.chiefComplaints,
//     admission.relevantHistory,
//     admission.historyOfPresentIllness,
//     admission.pastSurgicalHistory,
//     admission.familySocialHistory,
//     admission.homeMedicationHistory,
//     admission.initialExaminationFindings,
//   ].some(Boolean);

//   if (admissionLoading || !admission) {
//     return <TableSkeleton rows={6} columns={1} />;
//   }

//   return (
//     <>
//       <div className={inputSectionClass}>
//         <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
//           <h2 className="text-lg font-semibold text-gray-800">
//             Admission {admission.admissionNumber}
//           </h2>
//           <StatusBadge status={admission.status} />
//         </div>
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-sm">
//           <div><span className="text-gray-500">Admitted</span><div>{formatDateTime(admission.admissionDate)}</div></div>
//           <div><span className="text-gray-500">Ward / Room / Bed</span><div>{[admission.wardName, admission.roomName, admission.bedCode].filter(Boolean).join(" / ") || "-"}</div></div>
//           <div><span className="text-gray-500">Attending Physician</span><div>{admission.attendingPhysicianName || "-"}</div></div>
//           <div><span className="text-gray-500">Length of Stay</span><div>{admission.lengthOfStayDays != null ? `${admission.lengthOfStayDays} day(s)` : "-"}</div></div>
//           <div className="col-span-2 md:col-span-4"><span className="text-gray-500">Admitting Diagnosis</span><div>{admission.admittingDiagnosis || "-"}</div></div>
//         </div>
//       </div>

//       <SectionCard icon={<FiFileText className="w-4 h-4" />} title="History & Physical">
//         {hasHP ? (
//           <div className="space-y-3">
//             <DocField label="Chief Complaints" value={admission.chiefComplaints} />
//             <DocField label="History of Present Illness" value={admission.historyOfPresentIllness} />
//             <DocField label="Relevant History" value={admission.relevantHistory} />
//             <DocField label="Past Surgical History" value={admission.pastSurgicalHistory} />
//             <DocField label="Family & Social History" value={admission.familySocialHistory} />
//             <DocField label="Home Medication History" value={admission.homeMedicationHistory} />
//             <DocField label="Initial Examination Findings" value={admission.initialExaminationFindings} />
//           </div>
//         ) : (
//           <EmptyNote>No History & Physical documented for this admission.</EmptyNote>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiActivity className="w-4 h-4" />} title="Vitals & NEWS2 Trend">
//         {vitalsLoading ? (
//           <TableSkeleton rows={3} columns={3} />
//         ) : vitalSessions.length === 0 ? (
//           <EmptyNote>No vitals recorded during this admission.</EmptyNote>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead>
//                 <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-200">
//                   <th className="py-2 pr-4">Recorded</th>
//                   <th className="py-2 pr-4">By</th>
//                   <th className="py-2 pr-4">NEWS2</th>
//                   <th className="py-2 pr-4">Key Values</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {vitalSessions.map((s) => (
//                   <tr key={s.id} className="border-b border-gray-100 last:border-0">
//                     <td className="py-2 pr-4">{formatDateTime(s.recordedOn)}</td>
//                     <td className="py-2 pr-4">{s.recordedByName || "-"}</td>
//                     <td className="py-2 pr-4"><NewsScoreBadge score={s.newsScore} riskLevel={s.newsRiskLevel} /></td>
//                     <td className="py-2 pr-4 text-gray-600">
//                       {(s.values ?? []).map((v) => `${v.vitalTypeCode || v.vitalTypeName}: ${v.value}${v.unit ? v.unit : ""}`).join("  ·  ") || "-"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiCheckCircle className="w-4 h-4" />} title="Medication Orders">
//         {ordersLoading ? (
//           <TableSkeleton rows={3} columns={5} />
//         ) : orders.length === 0 ? (
//           <EmptyNote>No medication orders during this admission.</EmptyNote>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead>
//                 <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-200">
//                   <th className="py-2 pr-4">Status</th>
//                   <th className="py-2 pr-4">Medicine</th>
//                   <th className="py-2 pr-4">Dose / Route / Frequency</th>
//                   <th className="py-2 pr-4">Ordered</th>
//                   <th className="py-2 pr-4">Physician</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {orders.map((o) => (
//                   <tr key={o.id} className="border-b border-gray-100 last:border-0">
//                     <td className="py-2 pr-4"><StatusBadge status={o.status} /></td>
//                     <td className="py-2 pr-4 font-medium">{o.medicineName || "-"}</td>
//                     <td className="py-2 pr-4 text-gray-600">{[o.dose, o.routeName, o.frequencyName].filter(Boolean).join(" · ") || "-"}</td>
//                     <td className="py-2 pr-4">{formatDateTime(o.orderDate)}</td>
//                     <td className="py-2 pr-4">{o.orderingPhysicianName || "-"}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiFileText className="w-4 h-4" />} title="Nursing Notes (DAR)">
//         {notesLoading ? (
//           <TableSkeleton rows={2} columns={1} />
//         ) : notes.length === 0 ? (
//           <EmptyNote>No nursing notes recorded during this admission.</EmptyNote>
//         ) : (
//           <div className="space-y-4">
//             {notes.map((n) => (
//               <div key={n.id} className="border border-gray-100 rounded-lg p-3">
//                 <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
//                   <span>{n.noteType || "Note"}</span>
//                   <span>{formatDateTime(n.recordedOn)}{n.recordedByName ? ` — ${n.recordedByName}` : ""}</span>
//                 </div>
//                 <DocField label="Data" value={n.dataText} />
//                 <DocField label="Action" value={n.actionText} />
//                 <DocField label="Response" value={n.responseText} />
//               </div>
//             ))}
//           </div>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiDroplet className="w-4 h-4" />} title="Intake & Output">
//         {ioSummary && (
//           <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
//             <div><span className="text-gray-500">Total Intake</span><div className="font-semibold">{ioSummary.totalIntakeML ?? ioSummary.totalIntake ?? "-"} mL</div></div>
//             <div><span className="text-gray-500">Total Output</span><div className="font-semibold">{ioSummary.totalOutputML ?? ioSummary.totalOutput ?? "-"} mL</div></div>
//             <div><span className="text-gray-500">Balance</span><div className="font-semibold">{ioSummary.netBalanceML ?? "-"} mL</div></div>
//           </div>
//         )}
//         {ioLoading ? (
//           <TableSkeleton rows={2} columns={4} />
//         ) : ioEntries.length === 0 ? (
//           <EmptyNote>No intake/output entries recorded during this admission.</EmptyNote>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead>
//                 <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-200">
//                   <th className="py-2 pr-4">Category</th>
//                   <th className="py-2 pr-4">Type</th>
//                   <th className="py-2 pr-4">Amount</th>
//                   <th className="py-2 pr-4">Recorded</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {ioEntries.map((e) => (
//                   <tr key={e.id} className="border-b border-gray-100 last:border-0">
//                     <td className="py-2 pr-4">{e.category || "-"}</td>
//                     <td className="py-2 pr-4">{e.type || "-"}</td>
//                     <td className="py-2 pr-4">{e.amountML ?? "-"} mL</td>
//                     <td className="py-2 pr-4">{formatDateTime(e.recordedOn)}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </SectionCard>

//       {isDischarged && (
//         <SectionCard icon={<FiLogOut className="w-4 h-4" />} title="Discharge Summary">
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-sm mb-4">
//             <div><span className="text-gray-500">Discharged</span><div>{formatDateTime(admission.dischargeDate)}</div></div>
//             <div><span className="text-gray-500">Disposition</span><div>{admission.dischargeDisposition || "-"}</div></div>
//             <div><span className="text-gray-500">Condition</span><div>{admission.conditionAtDischarge || "-"}</div></div>
//             <div><span className="text-gray-500">Discharging Physician</span><div>{admission.dischargingPhysicianName || "-"}</div></div>
//           </div>
//           <div className="space-y-3">
//             <DocField label="Final Diagnosis" value={admission.finalDiagnosis} />
//             <DocField label="Procedures Performed" value={admission.proceduresPerformed} />
//             <DocField label="Complications" value={admission.complications} />
//             <DocField label="Discharge Summary Notes" value={admission.dischargeSummaryNotes} />
//             <DocField label="Diet Advice" value={admission.dietAdvice} />
//             <DocField label="Activity Restrictions" value={admission.activityRestrictions} />
//             <DocField label="Warning Signs" value={admission.warningSigns} />
//           </div>
//           {admission.followUpDate && (
//             <p className="text-sm text-gray-600 mt-3">
//               Follow-up: {formatDate(admission.followUpDate)}{admission.followUpDoctorName ? ` with ${admission.followUpDoctorName}` : ""}
//             </p>
//           )}

//           {dischargeMeds.length > 0 && (
//             <div className="mt-4">
//               <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Discharge Medications</p>
//               <div className="overflow-x-auto">
//                 <table className="w-full text-sm">
//                   <thead>
//                     <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-200">
//                       <th className="py-2 pr-4">Action</th>
//                       <th className="py-2 pr-4">Medicine</th>
//                       <th className="py-2 pr-4">Dose / Route / Frequency</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {dischargeMeds.map((m) => (
//                       <tr key={m.id} className="border-b border-gray-100 last:border-0">
//                         <td className="py-2 pr-4"><StatusBadge status={m.medicationAction} /></td>
//                         <td className="py-2 pr-4 font-medium">{m.medicineName || m.name || m.drugName || "-"}</td>
//                         <td className="py-2 pr-4 text-gray-600">{[m.dose, m.route, m.frequency].filter(Boolean).join(" · ") || "-"}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </SectionCard>
//       )}
//     </>
//   );
// };

// // ---------------------------------------------------------------------------
// // OPD encounter detail — the existing visit-summary aggregation already
// // covers everything a single OPD encounter needs (Epic Chart Review parity),
// // so this is a straight read, not a new aggregation.
// // ---------------------------------------------------------------------------
// const OpdEncounterDetail = ({ visitId }) => {
//   const { data: summaryResp, isLoading } = useGetVisitSummaryQuery(visitId, { skip: !visitId });
//   const summary = summaryResp?.data ?? summaryResp;

//   if (isLoading || !summary) {
//     return <TableSkeleton rows={6} columns={1} />;
//   }

//   const { visit, appointment, triage, vitals = [], consultation, diagnoses = [], prescriptions = [], investigations = [], followUp } = summary;

//   return (
//     <>
//       <div className={inputSectionClass}>
//         <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
//           <h2 className="text-lg font-semibold text-gray-800">Visit {visit?.visitNumber}</h2>
//           <StatusBadge status={visit?.status} />
//         </div>
//         <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-sm">
//           <div><span className="text-gray-500">Visit Date</span><div>{formatDateTime(visit?.visitDate)}</div></div>
//           <div><span className="text-gray-500">Reason</span><div>{appointment?.reason || "-"}</div></div>
//           {triage && <div><span className="text-gray-500">Triage Severity</span><div>{triage.severity || "-"}</div></div>}
//         </div>
//         {triage?.chiefComplaints?.length > 0 && (
//           <div className="mt-3">
//             <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Chief Complaints</p>
//             <p className="text-sm text-gray-800 mt-0.5">{triage.chiefComplaints.join(", ")}</p>
//           </div>
//         )}
//       </div>

//       <SectionCard icon={<FiActivity className="w-4 h-4" />} title="Vitals">
//         {vitals.length === 0 ? (
//           <EmptyNote>No vitals recorded during this visit.</EmptyNote>
//         ) : (
//           <div className="flex flex-wrap gap-3">
//             {vitals.map((v, i) => (
//               <div key={i} className="border border-gray-100 rounded-lg px-3 py-2 text-sm">
//                 <div className="text-xs text-gray-500">{v.type}</div>
//                 <div className="font-semibold">{v.value}</div>
//               </div>
//             ))}
//           </div>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiFileText className="w-4 h-4" />} title="Consultation (SOAP)">
//         {!consultation ? (
//           <EmptyNote>No consultation documented for this visit.</EmptyNote>
//         ) : (
//           <div className="space-y-3">
//             <DocField label="Subjective" value={consultation.subjective} />
//             <DocField label="Objective" value={consultation.objective} />
//             <DocField label="Assessment" value={consultation.assessment} />
//             <DocField label="Plan" value={consultation.plan} />
//           </div>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiClipboard className="w-4 h-4" />} title="Diagnoses">
//         {diagnoses.length === 0 ? (
//           <EmptyNote>No diagnoses recorded during this visit.</EmptyNote>
//         ) : (
//           <ul className="space-y-1.5">
//             {diagnoses.map((d, i) => (
//               <li key={i} className="text-sm flex items-center gap-2">
//                 <span className="font-medium">{d.name}</span>
//                 {d.isPrimary && <Badge styles="bg-blue-50 text-blue-700 border-blue-200">Primary</Badge>}
//                 {d.type && <span className="text-gray-500 text-xs">({d.type})</span>}
//               </li>
//             ))}
//           </ul>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiCheckCircle className="w-4 h-4" />} title="Prescriptions">
//         {prescriptions.length === 0 ? (
//           <EmptyNote>No prescriptions issued during this visit.</EmptyNote>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead>
//                 <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-200">
//                   <th className="py-2 pr-4">Medicine</th>
//                   <th className="py-2 pr-4">Dosage</th>
//                   <th className="py-2 pr-4">Duration</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {prescriptions.map((p, i) => (
//                   <tr key={i} className="border-b border-gray-100 last:border-0">
//                     <td className="py-2 pr-4 font-medium">{p.medicine}</td>
//                     <td className="py-2 pr-4">{p.dosage}</td>
//                     <td className="py-2 pr-4">{p.duration}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </SectionCard>

//       <SectionCard icon={<FiFileText className="w-4 h-4" />} title="Investigations">
//         {investigations.length === 0 ? (
//           <EmptyNote>No investigations ordered during this visit.</EmptyNote>
//         ) : (
//           <ul className="space-y-1.5">
//             {investigations.map((inv, i) => (
//               <li key={i} className="text-sm flex items-center justify-between max-w-md">
//                 <span>{inv.name}</span>
//                 <StatusBadge status={inv.status} />
//               </li>
//             ))}
//           </ul>
//         )}
//       </SectionCard>

//       {followUp && (
//         <SectionCard icon={<FiUser className="w-4 h-4" />} title="Follow-up">
//           <p className="text-sm text-gray-800">
//             {formatDate(followUp.date)} — {followUp.instructions || "-"}
//           </p>
//         </SectionCard>
//       )}
//     </>
//   );
// };

// // ---------------------------------------------------------------------------
// // Main page
// // ---------------------------------------------------------------------------
// export default function EncounterDetailPage({ params }) {
//   const { id } = use(params);
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const type = searchParams.get("type");
//   const patientId = searchParams.get("patientId");

//   const exitHref = patientId ? `/dashboard/patientChart?patientId=${patientId}` : "/dashboard/patientChart";

//   return (
//     <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
//       <div className="flex items-center gap-2 justify-between flex-wrap mb-6">
//         <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
//           <FiFileText className="w-5 h-5" /> Encounter Detail
//         </h1>
//         <Button variant="outline" onClick={() => router.push(exitHref)}>
//           <GiExitDoor className="w-5 h-5" /> Back to Patient Chart
//         </Button>
//       </div>

//       {type === "OPD" ? (
//         <OpdEncounterDetail visitId={id} />
//       ) : (
//         <IpdEncounterDetail admissionId={id} />
//       )}
//     </div>
//   );
// }





"use client";

import React, { use } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";

import { FiFileText } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useT } from "@/lib/i18n/useT";
import OpdEncounterDetail from "../components/OpdEncounterDetail";
import IpdEncounterDetail from "../components/IpdEncounterDetail";
import OTEncounterDetail from "../components/OTEncounterDetail";


export default function EncounterDetailPage({ params }) {
  const t = useT("chart");

  const { id } = use(params);

  const router = useRouter();
  const searchParams = useSearchParams();

  const type = searchParams.get("type");
  const patientId = searchParams.get("patientId");

  const exitHref = patientId
    ? `/dashboard/patientChart?patientId=${patientId}`
    : "/dashboard/patientChart";

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      {/* Header */}
      <div className="flex items-center gap-2 justify-between flex-wrap mb-6">
        <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
          <FiFileText className="w-5 h-5" />

          {t("encPage.title")}
        </h1>

        <Button
          variant="outline"
          onClick={() => router.push(exitHref)}
        >
          <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />

          {t("encPage.backToChart")}
        </Button>
      </div>

      {/* Encounter */}
      {type === "OPD" ? (
        <OpdEncounterDetail visitId={id} patientId={patientId} />
      ) : type === "OT" ? (
        <OTEncounterDetail encounterId={id} />
      ) : (
        <IpdEncounterDetail admissionId={id} />
      )}
    </div>
  );
}