"use client";

/**
 * "What next?" panel shown after a patient is registered (wizard completion screen) and on the patient profile.
 *
 * Props
 *  - patient     patient DTO of GET api/Patient/{id} (id + mrnNumber required)
 *  - entityName  facility name printed on the artefacts
 *  - onDone      optional; when given, a "Done" button is shown and calls it
 *  - extra       optional { addresses, coverages, consents, forms | noticeTitle/noticeText/version } forwarded to the print dialog
 *
 * Print buttons open PrintPatientDialog (audited, reprint needs a reason). "Book appointment" and "Create walk-in visit"
 * jump straight into the existing flows with THIS patient preselected:
 *   - booking: stores the patient under sessionStorage "prefillAppointmentPatient" (30 min TTL, consumed once by
 *     appointmentCreation/addNew/docDetails) and opens /dashboard/appointmentCreation/addNew
 *   - walk-in: /dashboard/appointmentCreation?tab=walkin&walkInPatientId=<id> opens the walk-in dialog preselected
 * "Send welcome message" calls the server, which only sends with an effective SMS/WhatsApp consent, and shows the outcome.
 */
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  FileSignature,
  FileText,
  Footprints,
  Info,
  Loader2,
  MessageSquare,
  Tag,
  Watch,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { handleApiError } from "@/utils/apiErrorHandler";
import { useSendWelcomeMessageMutation } from "@/features/api/patientPrintApi";
import PrintPatientDialog from "./PrintPatientDialog";
import { fullNameEn, mrnOf } from "./printUtils";

export const PREFILL_PATIENT_KEY = "prefillAppointmentPatient";

const PRINT_ACTIONS = [
  { type: "Card", icon: CreditCard },
  { type: "Wristband", icon: Watch },
  { type: "Label", icon: Tag },
  { type: "RegistrationForm", icon: FileText },
  { type: "ConsentForm", icon: FileSignature },
];

export default function PostRegistrationActions({ patient, entityName = "", onDone, extra = {} }) {
  const t = useT("patient");
  const tr = (key, opts) => t(`registration.print.${key}`, opts);
  const router = useRouter();
  const [printType, setPrintType] = useState(null);
  const [welcome, setWelcome] = useState(null); // { sent, reason }
  const [sendWelcome, { isLoading: sending }] = useSendWelcomeMessageMutation();

  if (!patient?.id) return null;

  const bookAppointment = () => {
    try {
      sessionStorage.setItem(
        PREFILL_PATIENT_KEY,
        JSON.stringify({
          savedAt: Date.now(),
          patient: {
            id: patient.id,
            title: patient.title,
            patientName: patient.patientName,
            patientLastName: patient.patientLastName,
            contactNumber: patient.contactNumber,
            mrnNumber: patient.mrnNumber,
          },
        })
      );
    } catch {
      // Storage unavailable: the booking flow simply opens without a preselected patient.
    }
    router.push("/dashboard/appointmentCreation/addNew");
  };

  const createWalkIn = () => {
    router.push(`/dashboard/appointmentCreation?tab=walkin&walkInPatientId=${encodeURIComponent(patient.id)}`);
  };

  const onSendWelcome = async () => {
    setWelcome(null);
    try {
      const res = await sendWelcome(patient.id).unwrap();
      setWelcome(res?.data || { sent: false, reason: "Failed" });
    } catch (err) {
      handleApiError(err);
    }
  };

  const welcomeTone = welcome?.sent ? "text-green-700 bg-green-50 border-green-200" : welcome?.reason === "Failed" ? "text-red-700 bg-red-50 border-red-200" : "text-amber-800 bg-amber-50 border-amber-200";
  const WelcomeIcon = welcome?.sent ? CheckCircle2 : welcome?.reason === "Failed" ? XCircle : Info;

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5" aria-labelledby="pra-title">
      <div className="mb-4">
        <h3 id="pra-title" className="text-base font-semibold text-gray-900">{tr("actions.title")}</h3>
        <p className="text-sm text-gray-500">
          {fullNameEn(patient)} <span aria-hidden>·</span> <bdi>{mrnOf(patient)}</bdi>
        </p>
      </div>

      <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{tr("actions.printGroup")}</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PRINT_ACTIONS.map(({ type, icon: Icon }) => (
          <Button key={type} type="button" variant="outline" className="justify-start" onClick={() => setPrintType(type)}>
            <Icon />
            {tr(`actions.print.${type}`)}
          </Button>
        ))}
      </div>

      <div className="mb-1 mt-5 text-xs font-semibold uppercase tracking-wide text-gray-500">{tr("actions.nextGroup")}</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <Button type="button" variant="danger" className="justify-start" onClick={bookAppointment}>
          <CalendarPlus />
          {tr("actions.bookAppointment")}
        </Button>
        <Button type="button" variant="danger" className="justify-start" onClick={createWalkIn}>
          <Footprints />
          {tr("actions.walkIn")}
        </Button>
        <Button type="button" variant="outline" className="justify-start" onClick={onSendWelcome} disabled={sending}>
          {sending ? <Loader2 className="animate-spin" /> : <MessageSquare />}
          {tr("actions.welcome")}
        </Button>
      </div>

      {welcome && (
        <div role="status" className={`mt-3 flex items-start gap-2 rounded-md border px-3 py-2 text-sm ${welcomeTone}`}>
          <WelcomeIcon className="mt-0.5 size-4 shrink-0" />
          <span>{welcome.sent ? tr("welcome.sent") : tr(`welcome.${welcome.reason || "Failed"}`)}</span>
        </div>
      )}

      {onDone && (
        <div className="mt-5 flex justify-end">
          <Button type="button" variant="outline" onClick={onDone}>
            {tr("actions.done")}
          </Button>
        </div>
      )}

      {printType && (
        <PrintPatientDialog
          open
          onOpenChange={(next) => !next && setPrintType(null)}
          patient={patient}
          entityName={entityName}
          documentType={printType}
          extra={extra}
        />
      )}
    </section>
  );
}
