import React from "react";
import { CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";

const PatientReturnDetails = ({
  patientInfo,
  selectedPatient,
  setSelectedPatient,
  patientDetails,
  selectedInvoiceId,
}) => {
  const t = useT("billing");
  // Payer Type mapping
  const getPayerTypeLabel = (code) => {
    const types = {
      0: t("invoiceComponentsC.returnDetails.payerTypes.self"),
      1: t("invoiceComponentsC.returnDetails.payerTypes.insurance"),
      2: t("invoiceComponentsC.returnDetails.payerTypes.corporate"),
      3: t("invoiceComponentsC.returnDetails.payerTypes.government"),
    };
    return types[code] || t("invoiceComponentsC.returnDetails.payerTypes.unknown");
  };

  return (
    <div className="mb-8 border-b border-gray-300 pb-5 mt-2">
      <CardTitle className="text-2xl text-primary font-semibold mb-6 px-6">
        {t("invoiceComponentsC.returnDetails.title")}
      </CardTitle>
      
      {!selectedInvoiceId && (
        <div className="px-6 mb-4">
          <p className="text-sm text-gray-600 italic">
            {t("invoiceComponentsC.returnDetails.selectInvoiceHint")}
          </p>
        </div>
      )}

      {selectedInvoiceId && patientDetails && (
        <div className="px-6 mb-5">
          <div className="flex gap-4 mb-4">
            <div className="w-1/4">
              <p className="mb-2 font-medium text-sm">
                {t("invoiceComponentsC.returnDetails.patientName")}
              </p>
              <Input
                name="patientName"
                className="border text-sm rounded-sm border-gray-300 bg-gray-100"
                placeholder={t("invoiceComponentsC.returnDetails.patientName")}
                value={patientDetails.patientName}
                readOnly
                type="text"
              />
            </div>
            <div className="w-1/4">
              <p className="mb-2 font-medium text-sm">
                {t("invoiceComponentsC.returnDetails.uhid")}
              </p>
              <Input
                name="uhid"
                className="border text-sm rounded-sm border-gray-300 bg-gray-100"
                placeholder={t("invoiceComponentsC.returnDetails.uhid")}
                value={patientDetails.uhid}
                readOnly
                type="text"
              />
            </div>
            <div className="w-1/4">
              <p className="mb-2 font-medium text-sm">
                {t("invoiceComponentsC.returnDetails.visitType")}
              </p>
              <Input
                name="visitType"
                className="border text-sm rounded-sm border-gray-300 bg-gray-100"
                placeholder={t("invoiceComponentsC.returnDetails.visitType")}
                value={patientDetails.visitType}
                readOnly
                type="text"
              />
            </div>
            <div className="w-1/4">
              <p className="mb-2 font-medium text-sm">
                {t("invoiceComponentsC.returnDetails.payerType")}
              </p>
              <Input
                name="payerType"
                className="border text-sm rounded-sm border-gray-300 bg-gray-100"
                placeholder={t("invoiceComponentsC.returnDetails.payerType")}
                value={getPayerTypeLabel(patientDetails.payerType)}
                readOnly
                type="text"
              />
            </div>
          </div>
          <div className="w-1/4">
            <p className="mb-2 font-medium text-sm">
              {t("invoiceComponentsC.returnDetails.payerName")}
            </p>
            <Input
              name="payerName"
              className="border text-sm rounded-sm border-gray-300 bg-gray-100"
              placeholder={t("invoiceComponentsC.returnDetails.payerName")}
              value={patientDetails.payerName}
              readOnly
              type="text"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientReturnDetails;