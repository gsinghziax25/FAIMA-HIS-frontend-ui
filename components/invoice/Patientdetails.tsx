import { CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import { usePatientList } from "@/hooks/usePatientList";
import { FiUser, FiMail, FiPhone, FiMapPin, FiShield } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { usePatientActiveCoverageQuery } from "@/features/api/patientCoverageApi";

const InfoItem = ({ icon: Icon, label, value, ltr = false }: any) => (
  <div className="flex items-center gap-1.5 text-sm text-gray-700">
    <Icon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
    <span className="text-gray-400">{label}:</span>
    <span className="font-medium text-gray-800 truncate">
      {value ? ltr ? <bdi>{value}</bdi> : value : "—"}
    </span>
  </div>
);

const getPatientLabel = (patient) =>
  patient.name ||
  [patient.patientName, patient.patientMiddleName, patient.patientLastName]
    .filter(Boolean)
    .join(" ");
const getPatientValue = (patient) => patient.id;

// Read-only chip showing the patient's currently valid insurance coverage (billing hand-off).
// New invoices are pre-filled with this payer on save (see Useinvoicehooks.ts).
const CoverageChip = ({ patientId, isEditMode }: any) => {
  const tp = useT("patient");
  const { data } = usePatientActiveCoverageQuery(patientId, { skip: !patientId });
  const primary = data?.data?.primary;
  const secondary = data?.data?.secondary;
  if (!primary) return null;
  const line = (c: any) =>
    [
      c.payerName,
      c.planName,
      c.policyNumber || c.memberId,
      c.coverageClass,
      c.validTo ? `${tp("registration.insurance.invoice.validTo")} ${String(c.validTo).slice(0, 10)}` : null,
    ].filter(Boolean);
  return (
    <div className="mt-2 flex flex-wrap items-start gap-2 rounded-md border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-900">
      <FiShield className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="space-y-0.5">
        <p className="font-semibold">{tp("registration.insurance.invoice.title")}</p>
        {[primary, secondary].filter(Boolean).map((c: any) => (
          <p key={c.id}>
            <span className="text-blue-700">
              {c.priority === 1 ? tp("registration.insurance.primary") : tp("registration.insurance.secondary")}:
            </span>{" "}
            <bdi>{line(c).join(" · ")}</bdi>{" "}
            <span className="text-xs text-blue-700">
              ({tp(`registration.insurance.eligibility.status.${c.eligibilityStatus || "NotChecked"}`)})
            </span>
            {c.warning && (
              <span className="ms-2 text-xs font-medium text-amber-700">
                {tp(`registration.insurance.invoice.${c.warning}`)}
              </span>
            )}
          </p>
        ))}
        {!isEditMode && (
          <p className="text-xs text-blue-700">{tp("registration.insurance.invoice.billedToPayer")}</p>
        )}
      </div>
    </div>
  );
};

const PatientDetails = ({
  selectedPatient,
  register,
  setSelectedPatient,
  isEditMode,
  patientInvoiceInfo,
  finalPatientData,
  finalPatientAddressData,
  isAppointmentBooked,
}) => {
  const loadPatients = usePatientList(10);
  const t = useT("billing");
  const PatientsInvoiceDetails = patientInvoiceInfo?.data?.patient;
  const patientData = isEditMode
    ? PatientsInvoiceDetails || selectedPatient
    : selectedPatient;

  const addressData = isEditMode
    ? patientInvoiceInfo?.data?.address ||
      selectedPatient?.patientAddress?.data?.find(
        ({ patientId }) => patientId === selectedPatient?.id
      )
    : selectedPatient?.patientAddress?.data?.find(
        ({ patientId }) => patientId === selectedPatient?.id
      );

  const fullAddress = [
    patientInvoiceInfo?.data?.add1 ||
      patientInvoiceInfo?.data?.address1 ||
      finalPatientAddressData?.add1 ||
      finalPatientAddressData?.address1 ||
      "",
    addressData?.address1,
    patientInvoiceInfo?.data?.add2 ||
      patientInvoiceInfo?.data?.address2 ||
      addressData?.address2 ||
      finalPatientAddressData?.add2 ||
      finalPatientAddressData?.address2 ||
      "",
    patientInvoiceInfo?.data?.add3 ||
      patientInvoiceInfo?.data?.address3 ||
      addressData?.address3 ||
      finalPatientAddressData?.add3 ||
      finalPatientAddressData?.address3 ||
      "",
    ,
    patientInvoiceInfo?.data?.add4 ||
      patientInvoiceInfo?.data?.address4 ||
      addressData?.address4 ||
      finalPatientAddressData?.add4 ||
      finalPatientAddressData?.address4 ||
      "",
    ,
  ]
    .filter(Boolean)
    .join(", ");

  const email =
    patientData?.emailId ||
    patientData?.email ||
    finalPatientData?.emailId ||
    "";
  const contactNo =
    patientData?.contactNumber ||
    patientData?.contactno ||
    finalPatientData?.contactNumber ||
    "";
  const age = patientData?.age || finalPatientData?.age || "";
  const hasPatient = Boolean(patientData?.id || finalPatientData?.id);

  return (
    <div className="border-b border-gray-200">
      <div className="flex items-center gap-2 px-6 pt-4 pb-3">
        <span className="flex items-center justify-center w-6 h-6 rounded-md bg-(--primary-light) text-(--primary2)">
          <FiUser className="w-3.5 h-3.5" />
        </span>
        <CardTitle className="text-sm font-semibold text-gray-800">
          {t("invoiceComponentsB.patientDetails.title")}
        </CardTitle>
      </div>
      <div className="px-6 pb-4">
        <div className="max-w-sm">
          {isAppointmentBooked ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                {t("invoiceComponentsB.patientDetails.patientNameLabel")}
              </p>
              <Input
                value={
                  finalPatientData ? getPatientLabel(finalPatientData) : ""
                }
                name="Patient Name*"
                className="border text-sm rounded-md border-gray-300 bg-gray-50 h-9"
                placeholder={t(
                  "invoiceComponentsB.patientDetails.patientNamePlaceholder"
                )}
                readOnly
                type="text"
                disabled={isEditMode}
              />
            </>
          ) : (
            <Select
              label="Patient Name*"
              loadOptions={loadPatients}
              getOptionLabel={getPatientLabel}
              getOptionValue={getPatientValue}
              defaultOptions={patientData?.id ? [patientData] : []}
              name="patientName"
              value={patientData?.id || ""}
              onChange={(_val: any, patient: any) => {
                setSelectedPatient(
                  patient
                    ? { ...patient, name: getPatientLabel(patient) }
                    : null
                );
              }}
              register={register}
              placeholder={t("invoiceComponentsB.patientDetails.selectPatient")}
              disabled={isEditMode}
              required={undefined}
              error={undefined}
            />
          )}
        </div>

        {hasPatient && (
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 bg-gray-50 border border-gray-200 rounded-md px-4 py-2.5">
            <InfoItem
              icon={FiMail}
              label={t("invoiceComponentsB.patientDetails.email")}
              value={email}
              ltr
            />
            <InfoItem
              icon={FiPhone}
              label={t("invoiceComponentsB.patientDetails.contact")}
              value={contactNo}
              ltr
            />
            <InfoItem
              icon={FiUser}
              label={t("invoiceComponentsB.patientDetails.age")}
              value={age}
            />
            <InfoItem
              icon={FiMapPin}
              label={t("invoiceComponentsB.patientDetails.address")}
              value={fullAddress}
            />
          </div>
        )}
        {hasPatient && (
          <CoverageChip
            patientId={patientData?.id || finalPatientData?.id}
            isEditMode={isEditMode}
          />
        )}
      </div>
    </div>
  );
};

export default PatientDetails;
