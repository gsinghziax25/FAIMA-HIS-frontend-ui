// "use client";
// import FormMaster from "@/components/formbuilder/FormMaster";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import React, { Suspense, useMemo, useRef, useState } from "react";
// import Link from "next/link";
// import { GoArrowLeft } from "react-icons/go";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useCreateOTCaseMutation } from "@/features/api/otApi";
// import { useGetOtProcedureRequestsQuery } from "@/features/api/stationRequestsApi";
// import { usePatientList } from "@/hooks/usePatientList";
// import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
// import { useTheatreList } from "@/hooks/useAsyncOptions/useTheatreList";
// import { useSurgicalProcedureList } from "@/hooks/useAsyncOptions/useSurgicalProcedureList";
// import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
// import { buildCreatePayload } from "@/utils/buildPayloadMeta";
// import { getOTCaseForm } from "../constants";
// import { useT } from "@/lib/i18n/useT";

// // OPD request priorities (Routine / Urgent / STAT ...) -> OT priorities (Elective / Urgent / Emergency).
// const mapRequestPriority = (priority) => {
//   const v = String(priority || "")
//     .trim()
//     .toLowerCase();
//   if (v === "emergency" || v === "stat") return "Emergency";
//   if (v === "urgent") return "Urgent";
//   return "Elective";
// };

// const OtCaseCreatePage = () => {
//   const t = useT("ot");
//   const tp = useT("opd");
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   // Set when "Schedule" was pressed on an OPD Doctor Station request; only the request id travels in
//   // the URL — patient, indication, etc. are read from the (cached) requests list.
//   const opdProcedureId = searchParams.get("opdProcedureId");
//   const { data: requestsResp, isLoading: requestLoading } =
//     useGetOtProcedureRequestsQuery(
//       { status: "Requested" },
//       { skip: !opdProcedureId }
//     );
//   const request = useMemo(
//     () =>
//       opdProcedureId
//         ? (requestsResp?.data ?? []).find(
//             (r) => r.opdProcedureId === opdProcedureId
//           ) ?? null
//         : null,
//     [opdProcedureId, requestsResp]
//   );
//   const requestMissing = !!opdProcedureId && !requestLoading && !request;
//   const formRef = useRef(null);
//   const [formKey] = useState(0);
//   const [patientLabel, setPatientLabel] = useState("");

//   const [createOTCase, { isLoading: submitting }] = useCreateOTCaseMutation();

//   const loadPatients = usePatientList();
//   const loadTheatres = useTheatreList();
//   const loadProcedures = useSurgicalProcedureList();
//   // Round 1: any provider can fill any surgical-team role — ProviderMaster has
//   // no "can perform surgery"/"can administer anesthesia" capability flag yet
//   // (confirmed during research; that's Round 3 scope), so every team-role
//   // picker searches the same full provider list rather than a filtered one.
//   const loadSurgeons = useProviderMasterList();
//   const loadAssistantSurgeons = useProviderMasterList();
//   const loadAnesthesiologists = useProviderMasterList();
//   const loadScrubNurses = useProviderMasterList();
//   const loadCirculatingNurses = useProviderMasterList();

//   const handlePatientChange = (_value, raw) =>
//     setPatientLabel(
//       raw
//         ? raw.mrnNumber
//           ? `${raw.patientName} (${raw.mrnNumber})`
//           : raw.patientName
//         : ""
//     );

//   const baseForm = getOTCaseForm({
//     loadPatients,
//     loadTheatres,
//     loadProcedures,
//     loadSurgeons,
//     loadAssistantSurgeons,
//     loadAnesthesiologists,
//     loadScrubNurses,
//     loadCirculatingNurses,
//     onPatientChange: handlePatientChange,
//     patientLabel,
//     t,
//   });
//   // Scheduling a request fixes the patient: show them, and don't let the picker change them.
//   const otCaseForm = request
//     ? baseForm.map((f) =>
//         f.name === "patientId"
//           ? {
//               ...f,
//               disabled: true,
//               defaultOptions: [
//                 {
//                   id: request.patientId,
//                   patientName: request.patientName,
//                   mrnNumber: request.patientMRN,
//                 },
//               ],
//             }
//           : f
//       )
//     : baseForm;
//   const initialValues = useMemo(
//     () =>
//       request
//         ? {
//             priority: mapRequestPriority(request.priority),
//             patientId: request.patientId,
//           }
//         : { priority: "Elective" },
//     [request]
//   );

//   const handleSubmit = async () => {
//     if (requestMissing) {
//       handleApiError(tp("otRequests.scheduleBanner.missing"));
//       return;
//     }
//     const valid = await formRef.current?.validate();
//     if (!valid) return;

//     const rawValues = formRef.current.getValues();

//     const payload = buildCreatePayload({
//       patientId: rawValues.patientId,
//       procedureId: rawValues.procedureId,
//       theatreId: rawValues.theatreId,
//       surgeonId: rawValues.surgeonId,
//       assistantSurgeonId: rawValues.assistantSurgeonId || null,
//       anesthesiologistId: rawValues.anesthesiologistId || null,
//       scrubNurseId: rawValues.scrubNurseId || null,
//       circulatingNurseId: rawValues.circulatingNurseId || null,
//       scheduledDate: rawValues.scheduledDate,
//       estimatedDurationMinutes: rawValues.estimatedDurationMinutes
//         ? Number(rawValues.estimatedDurationMinutes)
//         : null,
//       priority: rawValues.priority,
//       notes: rawValues.notes || null,
//       ...(request
//         ? {
//             opdProcedureId: request.opdProcedureId,
//             indicationForSurgery: request.indication || null,
//             preOpDiagnosis: request.diagnosisName || null,
//           }
//         : {}),
//     });

//     try {
//       const data = await createOTCase(payload);

//       if (data?.error) {
//         handleApiError(data?.error?.data?.message);
//         return;
//       }

//       handleApiSuccess(t("otCreate.toast.booked"));
//       router.push("/dashboard/otCases");
//     } catch (error) {
//       console.log("error", error);
//       handleApiError(error);
//     }
//   };

//   return (
//     <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
//       <div className="flex gap-3 justify-between items-center">
//         <Link
//           href="/dashboard/otCases"
//           className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
//         >
//           <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
//           {t("common.back")}
//         </Link>
//       </div>

//       <div className="border-0 shadow-lg pt-0">
//         <Card className="shadow-lg pt-0">
//           <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
//             <CardTitle className="text-2xl">{t("otCreate.title")}</CardTitle>
//             <CardDescription>{t("otCreate.subtitle")}</CardDescription>
//           </CardHeader>
//           <CardContent className="px-0">
//             {opdProcedureId && (
//               <div
//                 className={`mx-6 mt-4 rounded-md border px-4 py-3 text-sm ${
//                   requestMissing
//                     ? "border-red-200 bg-red-50 text-red-800"
//                     : "border-blue-200 bg-blue-50 text-blue-900"
//                 }`}
//               >
//                 {request ? (
//                   <>
//                     <div className="font-semibold">
//                       {tp("otRequests.scheduleBanner.title")}
//                     </div>
//                     <div>
//                       {request.procedureName}
//                       {request.indication ? ` — ${request.indication}` : ""}
//                     </div>
//                     <p className="text-xs mt-1">
//                       {tp("otRequests.scheduleBanner.hint")}
//                     </p>
//                   </>
//                 ) : requestLoading ? (
//                   tp("otRequests.scheduleBanner.loading")
//                 ) : (
//                   tp("otRequests.scheduleBanner.missing")
//                 )}
//               </div>
//             )}
//             <FormMaster
//               key={formKey}
//               ref={formRef}
//               fields={otCaseForm}
//               initialValues={initialValues}
//               onSubmit={handleSubmit}
//               title=""
//               actions={
//                 <>
//                   <Button
//                     type="button"
//                     variant="dangerOutline"
//                     onClick={() => formRef.current?.reset()}
//                     disabled={submitting}
//                   >
//                     {t("common.reset")}
//                   </Button>

//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={() => router.push("/dashboard/otCases")}
//                     disabled={submitting}
//                   >
//                     {t("common.cancel")}
//                   </Button>
//                   <Button
//                     type="submit"
//                     variant="danger"
//                     disabled={submitting || requestMissing}
//                   >
//                     {t("otCreate.bookCase")}
//                   </Button>
//                 </>
//               }
//             />
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// };

// // useSearchParams needs a Suspense boundary for static rendering.
// const OtCaseCreatePageWithSuspense = () => (
//   <Suspense fallback={null}>
//     <OtCaseCreatePage />
//   </Suspense>
// );

// export default OtCaseCreatePageWithSuspense;





"use client";
import FormMaster from "@/components/formbuilder/FormMaster";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React, { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useCreateOTCaseMutation } from "@/features/api/otApi";
import { useGetOtProcedureRequestsQuery } from "@/features/api/stationRequestsApi";
import { usePatientList } from "@/hooks/usePatientList";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useTheatreList } from "@/hooks/useAsyncOptions/useTheatreList";
import { useSurgicalProcedureList } from "@/hooks/useAsyncOptions/useSurgicalProcedureList";
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { getOTCaseForm } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { usePatientByIdQuery } from "@/features/api/patientApi";
import PatientProfileCard from "../../ipdAdmission/create/components/PatientProfileCard";

// OPD request priorities (Routine / Urgent / STAT ...) -> OT priorities (Elective / Urgent / Emergency).
const mapRequestPriority = (priority) => {
  const v = String(priority || "")
    .trim()
    .toLowerCase();
  if (v === "emergency" || v === "stat") return "Emergency";
  if (v === "urgent") return "Urgent";
  return "Elective";
};

const OtCaseCreatePage = () => {
  const t = useT("ot");
  const tp = useT("opd");
  const router = useRouter();
  const searchParams = useSearchParams();
  // Set when "Schedule" was pressed on an OPD Doctor Station request; only the request id travels in
  // the URL — patient, indication, etc. are read from the (cached) requests list.
  const opdProcedureId = searchParams.get("opdProcedureId");
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  const { data: requestsResp, isLoading: requestLoading } =
    useGetOtProcedureRequestsQuery(
      { status: "Requested" },
      { skip: !opdProcedureId }
    );
  const request = useMemo(
    () =>
      opdProcedureId
        ? (requestsResp?.data ?? []).find(
            (r) => r.opdProcedureId === opdProcedureId
          ) ?? null
        : null,
    [opdProcedureId, requestsResp]
  );
  const profilePatientId = request?.patientId ?? selectedPatientId;

  const {
    data: patientRes,
    isLoading: patientLoading,
    isError: patientError,
  } = usePatientByIdQuery(profilePatientId, { skip: !profilePatientId });

  const requestMissing = !!opdProcedureId && !requestLoading && !request;
  const formRef = useRef(null);
  const [formKey] = useState(0);
  const [patientLabel, setPatientLabel] = useState("");

  const [createOTCase, { isLoading: submitting }] = useCreateOTCaseMutation();

  const loadPatients = usePatientList();
  const loadTheatres = useTheatreList();
  const loadProcedures = useSurgicalProcedureList();
  // Round 1: any provider can fill any surgical-team role — ProviderMaster has
  // no "can perform surgery"/"can administer anesthesia" capability flag yet
  // (confirmed during research; that's Round 3 scope), so every team-role
  // picker searches the same full provider list rather than a filtered one.
  const loadSurgeons = useProviderMasterList();
  const loadAssistantSurgeons = useProviderMasterList();
  const loadAnesthesiologists = useProviderMasterList();
  const loadScrubNurses = useProviderMasterList();
  const loadCirculatingNurses = useProviderMasterList();

  // const handlePatientChange = (_value, raw) =>
  //   setPatientLabel(
  //     raw
  //       ? raw.mrnNumber
  //         ? `${raw.patientName} (${raw.mrnNumber})`
  //         : raw.patientName
  //       : ""
  //   );

  const handlePatientChange = (value, raw) => {
    setSelectedPatientId(value || null);
    setPatientLabel(
      raw
        ? raw.mrnNumber
          ? `${raw.patientName} (${raw.mrnNumber})`
          : raw.patientName
        : ""
    );
  };

  const baseForm = getOTCaseForm({
    loadPatients,
    loadTheatres,
    loadProcedures,
    loadSurgeons,
    loadAssistantSurgeons,
    loadAnesthesiologists,
    loadScrubNurses,
    loadCirculatingNurses,
    onPatientChange: handlePatientChange,
    patientLabel,
    t,
  });
  // Scheduling a request fixes the patient: show them, and don't let the picker change them.
  const otCaseForm = request
    ? baseForm.map((f) =>
        f.name === "patientId"
          ? {
              ...f,
              disabled: true,
              defaultOptions: [
                {
                  id: request.patientId,
                  patientName: request.patientName,
                  mrnNumber: request.patientMRN,
                },
              ],
            }
          : f
      )
    : baseForm;
  const initialValues = useMemo(
    () =>
      request
        ? {
            priority: mapRequestPriority(request.priority),
            patientId: request.patientId,
          }
        : { priority: "Elective" },
    [request]
  );

  const handleSubmit = async () => {
    if (requestMissing) {
      handleApiError(tp("otRequests.scheduleBanner.missing"));
      return;
    }
    const valid = await formRef.current?.validate();
    if (!valid) return;

    const rawValues = formRef.current.getValues();

    const payload = buildCreatePayload({
      patientId: rawValues.patientId,
      procedureId: rawValues.procedureId,
      theatreId: rawValues.theatreId,
      surgeonId: rawValues.surgeonId,
      assistantSurgeonId: rawValues.assistantSurgeonId || null,
      anesthesiologistId: rawValues.anesthesiologistId || null,
      scrubNurseId: rawValues.scrubNurseId || null,
      circulatingNurseId: rawValues.circulatingNurseId || null,
      scheduledDate: rawValues.scheduledDate,
      estimatedDurationMinutes: rawValues.estimatedDurationMinutes
        ? Number(rawValues.estimatedDurationMinutes)
        : null,
      priority: rawValues.priority,
      notes: rawValues.notes || null,
      ...(request
        ? {
            opdProcedureId: request.opdProcedureId,
            indicationForSurgery: request.indication || null,
            preOpDiagnosis: request.diagnosisName || null,
          }
        : {}),
    });

    try {
      const data = await createOTCase(payload);

      if (data?.error) {
        handleApiError(data?.error?.data?.message);
        return;
      }

      handleApiSuccess(t("otCreate.toast.booked"));
      router.push("/dashboard/otCases");
    } catch (error) {
      console.log("error", error);
      handleApiError(error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/otCases"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </Link>
      </div>

      {profilePatientId ? (
        <PatientProfileCard
          patient={patientRes?.data}
          isLoading={patientLoading}
          isError={patientError}
          // no onChangePatient: request → fixed; new booking → change via the form picker
        />
      ) : (
        !opdProcedureId && (
          <section className="mb-5 rounded-xl border border-dashed border-slate-300 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-primary">Selected Patient</p>
                <p className="mt-1 text-sm text-slate-500">
                  Select a patient in the form to display their profile here.
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                Patient not selected
              </span>
            </div>
          </section>
        )
      )}

      <div className="border-0 shadow-lg pt-0">
        <Card className="shadow-lg pt-0">
          <CardHeader className="rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
            <CardTitle className="text-2xl">{t("otCreate.title")}</CardTitle>
            <CardDescription>{t("otCreate.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {opdProcedureId && (
              <div
                className={`mx-6 mt-4 rounded-md border px-4 py-3 text-sm ${
                  requestMissing
                    ? "border-red-200 bg-red-50 text-red-800"
                    : "border-blue-200 bg-blue-50 text-blue-900"
                }`}
              >
                {request ? (
                  <>
                    <div className="font-semibold">
                      {tp("otRequests.scheduleBanner.title")}
                    </div>
                    <div>
                      {request.procedureName}
                      {request.indication ? ` — ${request.indication}` : ""}
                    </div>
                    <p className="text-xs mt-1">
                      {tp("otRequests.scheduleBanner.hint")}
                    </p>
                  </>
                ) : requestLoading ? (
                  tp("otRequests.scheduleBanner.loading")
                ) : (
                  tp("otRequests.scheduleBanner.missing")
                )}
              </div>
            )}
            <FormMaster
              key={formKey}
              ref={formRef}
              fields={otCaseForm}
              initialValues={initialValues}
              onSubmit={handleSubmit}
              title=""
              actions={
                <>
                  <Button
                    type="button"
                    variant="dangerOutline"
                    // onClick={() => formRef.current?.reset()}
                    onClick={() => {
                      formRef.current?.reset();
                      if (!request) {
                        setSelectedPatientId(null);
                        setPatientLabel("");
                      }
                    }}
                    disabled={submitting}
                  >
                    {t("common.reset")}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/otCases")}
                    disabled={submitting}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    variant="danger"
                    disabled={submitting || requestMissing}
                  >
                    {t("otCreate.bookCase")}
                  </Button>
                </>
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// useSearchParams needs a Suspense boundary for static rendering.
const OtCaseCreatePageWithSuspense = () => (
  <Suspense fallback={null}>
    <OtCaseCreatePage />
  </Suspense>
);

export default OtCaseCreatePageWithSuspense;

