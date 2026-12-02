import React from "react";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/useT";

const PaymentDetails = () => {
  const t = useT("billing");
  return (
    <div className="px-6 mb-6">
      <p className="text-2xl text-primary w-1/3 font-semibold mb-6">
        {t("invoiceComponentsC.paymentDetails.title")}
      </p>
      <div className="w-1/3">
        <Input
          type={"text"}
          className="border text-sm rounded-sm border-gray-300 mb-2 bg-(--main-bg)"
          placeholder={t("invoiceComponentsC.paymentDetails.paymentMethods")}
          name="payerName"
        />
        <Input
          type={"text"}
          className="border text-sm rounded-sm border-gray-300 mb-2 bg-(--main-bg)"
          placeholder={t("invoiceComponentsC.paymentDetails.cardHolderName")}
          name="cardHolderName"
        />
        <Input
          type={"text"}
          className="border text-sm rounded-sm border-gray-300 mb-2 bg-(--main-bg)"
          placeholder="xxxx xxxx xxxx xxxx"
          name="cardNumber"
        />
        <Input
          type={"text"}
          className="border text-sm rounded-sm border-gray-300 mb-2 bg-(--main-bg)"
          placeholder="SAR 0.00"
          name="amount"
        />
      </div>
    </div>
  );
};

export default PaymentDetails;
