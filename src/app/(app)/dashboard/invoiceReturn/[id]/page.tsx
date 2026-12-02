"use client";

import ServiceReturnTable from "@/components/invoice/ServicesReturnTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Check,
  Circle,
  Printer,
  SendHorizonal,
  Triangle,
  X,
} from "lucide-react";
import Link from "next/link";
import { GiExitDoor } from "react-icons/gi";
import { GoArrowLeft } from "react-icons/go";
import {
  useInvoiceReturnDownloadQuery,
  useInvoiceReturnGetInfoQuery,
} from "@/features/api/invoiceApi";
import { useParams } from "next/navigation";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const InvoiceReturnDetails = () => {
  const params = useParams();
  const t = useT("billing");
  const { lang } = useLocaleFormat();
  const invoiceId = params?.id;

  const {
    data: returnInfoResponse,
    isLoading: isLoadingReturn,
    isError,
  } = useInvoiceReturnGetInfoQuery({ id: invoiceId }, { skip: !invoiceId });

  const {
    data: returnDownloadResponse,
    isLoading: isLoadingDownloadReturn,
    isError: isReturnInvoice,
  } = useInvoiceReturnDownloadQuery({ id: invoiceId }, { skip: !invoiceId });

  console.log(returnDownloadResponse, "returnDownloadResponse89099896");

  const invoiceReturn = returnInfoResponse?.data || {};

  const formatDateTime = (value: any) => {
    if (!value) return "-";
    try {
      return new Date(value).toLocaleString(lang === "ar" ? dateLocale("ar") : "en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return String(value);
    }
  };

  const statusEnglish = () => {
    const status = invoiceReturn.status ?? invoiceReturn.returnStatus;
    switch (String(status)) {
      case "0":
      case "Pending":
      case "pending":
        return "Pending";
      case "1":
      case "Approved":
      case "approved":
        return "Approved";
      case "2":
      case "Rejected":
      case "rejected":
        return "Rejected";
      case "3":
      case "Cancelled":
      case "cancelled":
        return "Cancelled";
      default:
        return status || "Unknown";
    }
  };

  const statusLabel = () => {
    const value = statusEnglish();
    return t(`invoiceReturn.status.${keySlug(value)}`, {
      defaultValue: String(value),
    });
  };

  const isApproved = ["1", "Approved", "approved"].includes(
    String(invoiceReturn.status ?? invoiceReturn.returnStatus)
  );
  const isRejected = ["2", "Rejected", "rejected"].includes(
    String(invoiceReturn.status ?? invoiceReturn.returnStatus)
  );

  const services =
    invoiceReturn.services ||
    invoiceReturn.invoiceReturnServices ||
    invoiceReturn.invoiceReturnServiceList ||
    [];

  const patientName =
    invoiceReturn.payerName ||
    invoiceReturn.patientName ||
    invoiceReturn.patientFullName ||
    "-";

  const invoiceNumber =
    invoiceReturn.invoiceNo ||
    invoiceReturn.invoiceNumber ||
    invoiceReturn.invoiceReturnNo ||
    "-";

  const visitNumber =
    invoiceReturn.visitNo ||
    invoiceReturn.visitNumber ||
    invoiceReturn.visitId ||
    "-";

  const doctorName =
    invoiceReturn.doctorName ||
    invoiceReturn.providerName ||
    invoiceReturn.doctor ||
    "-";

  const departmentName =
    invoiceReturn.departmentName || invoiceReturn.department || "-";

  const payerType = invoiceReturn.payerType ?? "-";

  const createdBy =
    invoiceReturn.createdByName ||
    invoiceReturn.createdBy ||
    invoiceReturn.createdByUser ||
    "-";

  const approvedBy =
    invoiceReturn.approvedByName ||
    invoiceReturn.approvedBy ||
    invoiceReturn.approvedByUser ||
    null;

  const createdDate =
    invoiceReturn.createdDate ||
    invoiceReturn.createdOn ||
    invoiceReturn.invoiceReturnDate;

  const approvedDate =
    invoiceReturn.approvedDate || invoiceReturn.approvedOn || null;

  if (isLoadingReturn) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <p className="text-lg text-gray-700">
          {t("invoiceReturn.details.loading")}
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <p className="text-lg text-red-600">
          {t("invoiceReturn.details.loadError")}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex gap-3 justify-between items-center">
        <Link
          href="/dashboard/invoiceReturn"
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red)"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:rotate-180 w-5 h-5" />
          {t("common.back")}
        </Link>
        <Link
          href="/dashboard"
          className="my-5 flex items-center gap-2 group duration-300 hover:text-(--primary-red)"
        >
          <GiExitDoor className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:-scale-x-100 w-5 h-5" />
          {t("invoiceReturn.nav.exit")}
        </Link>
      </div>

      <h1 className="text-4xl text-primary font-semibold mb-6">
        {t("invoiceReturn.details.title")}
      </h1>

      <Card className="border-2 border-gray-200 shadow-lg p-0">
        {/* Header Section */}
        <CardHeader className="bg-primary rounded-t-lg py-6 px-6">
          <div className="flex items-center gap-5">
            <CardTitle className="text-xl text-white font-medium">
              <Trans
                t={t}
                i18nKey="invoiceReturn.details.returnNoTitle"
                values={{ no: invoiceNumber }}
                components={{ bdi: <bdi /> }}
              />
            </CardTitle>
          </div>
        </CardHeader>

        {/* Top Info Section */}
        <CardContent className="pt-6 pb-8 px-6 border-b border-primary">
          <div className="grid grid-cols-3 gap-8">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.returnDate")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                <bdi>{formatDateTime(invoiceReturn.invoiceReturnDate)}</bdi>
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.createdBy")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                <Trans
                  t={t}
                  i18nKey="invoiceReturn.details.byOn"
                  values={{ name: createdBy, date: formatDateTime(createdDate) }}
                  components={{ b: <span className="font-bold" />, bdi: <bdi /> }}
                />
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.approvedBy")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                {approvedBy ? (
                  <>
                    <Trans
                      t={t}
                      i18nKey="invoiceReturn.details.byOn"
                      values={{
                        name: approvedBy,
                        date: formatDateTime(approvedDate),
                      }}
                      components={{
                        b: <span className="font-bold" />,
                        bdi: <bdi />,
                      }}
                    />
                  </>
                ) : (
                  "-"
                )}
              </h3>
            </div>
          </div>
        </CardContent>

        {/* Patient & Invoice Details Section */}
        <CardContent className="pt-4 pb-8 px-6 border-b border-primary">
          <CardTitle className="text-xl text-gray-900 font-semibold mb-4">
            {t("invoiceReturn.details.patientInvoice")}
          </CardTitle>
          <div className="grid grid-cols-4 gap-x-8 gap-y-4">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.name")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                {patientName}
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.uhid")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                <bdi>{invoiceReturn.uhid || invoiceReturn.patientId || "-"}</bdi>
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.invoiceNo")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                <bdi>{invoiceNumber}</bdi>
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.visitNo")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                <bdi>{visitNumber}</bdi>
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.doctor")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                {doctorName}
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.department")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                {departmentName}
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm text-gray-600 font-normal">
                {t("invoiceReturn.details.payerType")}
              </h4>
              <h3 className="text-base text-gray-900 font-semibold">
                {payerType}
              </h3>
            </div>
            {invoiceReturn.remarks ? (
              <div className="flex flex-col gap-1">
                <h4 className="text-sm text-gray-600 font-normal">
                  {t("invoiceReturn.details.remarks")}
                </h4>
                <h3 className="text-base text-gray-900 font-semibold">
                  {invoiceReturn.remarks}
                </h3>
              </div>
            ) : null}
          </div>
        </CardContent>

        {/* Services Table */}
        <ServiceReturnTable
          services={services}
          returnDownloadResponse={returnDownloadResponse}
          calculations={invoiceReturn}

          // invoiceReturnId={invoiceReturnId}
        />

        {/* Approval Timeline Section */}
        <CardContent className="pt-6 pb-6 px-6">
          <CardTitle className="text-xl text-gray-900 font-semibold mb-6">
            {t("invoiceReturn.details.approvalTimeline")}
          </CardTitle>

          <div className="relative">
            <Circle
              className="absolute top-4.5 -start-0.5 z-1"
              fill="primary"
              size={15}
            />
            <div className="absolute top-6 start-0 end-0 h-0.5 z-0 border-t-4 border-primary border-dotted">
              <Triangle
                className="absolute -top-2.5 -end-0.5 z-1 rotate-90 rtl:-rotate-90"
                fill="primary"
                size={15}
              />
            </div>

            <div className="relative grid grid-cols-3 gap-4">
              {/* Step 1: Created */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-[#1e3a4f] flex items-center justify-center mb-3 z-10 border-4 border-white shadow-md">
                  <SendHorizonal className="w-6 h-6 text-white" fill="white" />
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-900 font-medium">
                    <bdi>{formatDateTime(createdDate)}</bdi>
                  </p>
                  <p className="text-sm text-gray-600">
                    <Trans
                      t={t}
                      i18nKey="invoiceReturn.details.createdByStep"
                      values={{ name: createdBy }}
                      components={{
                        b: <span className="font-bold text-gray-900" />,
                      }}
                    />
                  </p>
                </div>
              </div>

              {/* Step 2: Pending review */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-[#4a7c9e] flex items-center justify-center mb-3 z-10 border-4 border-white shadow-md">
                  <span className="text-white text-xl font-bold">?</span>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-900 font-medium">
                    {statusLabel()}
                  </p>
                  <p className="text-sm text-gray-600">
                    {t("invoiceReturn.details.pendingReview")}
                  </p>
                </div>
              </div>

              {/* Step 3: Final status */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 z-10 border-4 border-white shadow-md ${
                    isApproved
                      ? "bg-green-500"
                      : isRejected
                        ? "bg-red-500"
                        : "bg-gray-400"
                  }`}
                >
                  {isApproved ? (
                    <Check className="w-6 h-6 text-white" />
                  ) : isRejected ? (
                    <X className="w-6 h-6 text-white" />
                  ) : (
                    <span className="text-white text-xl font-bold">–</span>
                  )}
                </div>
                <div className="text-center">
                  {approvedBy && approvedDate ? (
                    <>
                      <p className="text-sm text-gray-900 font-medium">
                        <bdi>{formatDateTime(approvedDate)}</bdi>
                      </p>
                      <p
                        className={`text-sm font-semibold ${
                          isApproved ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        <Trans
                          t={t}
                          i18nKey="invoiceReturn.details.statusBy"
                          values={{ status: statusLabel(), name: approvedBy }}
                          components={{ b: <span className="font-bold" /> }}
                        />
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400">
                      {t("invoiceReturn.details.awaitingAction")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        {/* Action Buttons */}
        <CardContent className="pt-4 pb-6 px-6">
          <div className="flex justify-center gap-4">
            <Button
              variant="outline"
              className="border-primary text-gray-700! hover:bg-gray-50 px-6"
            >
              <Printer className="me-2 w-4 h-4" />
              {t("common.print")}
            </Button>
            {!isApproved && !isRejected && (
              <>
                <Button
                  variant="outline"
                  className="border-primary text-gray-700! hover:bg-gray-50 px-6"
                >
                  {t("invoiceReturn.details.reject")}
                </Button>
                <Button
                  variant="default"
                  className="bg-red-600 hover:bg-red-700 text-white px-6"
                >
                  {t("invoiceReturn.details.approve")}
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoiceReturnDetails;
