"use client";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { Card } from "@/components/ui/card";
import React, { useRef, useState, useEffect, useMemo } from "react";
import { GiExitDoor } from "react-icons/gi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GoDownload } from "react-icons/go";
import { useSearchParams } from "next/navigation";
import {
  useDownloadInvoiceQuery,
  useInvoiceByIdQuery,
  useGenerateInvoiceVoucherMutation,
} from "@/features/api/invoiceApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { useVoucherByIdQuery } from "@/features/api/financeVoucherApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { useGetInvoicePaymentSummaryQuery } from "@/features/api/invoiceReceiptApi";
import PaymentSuccessDialog from "@/components/billing/PaymentSuccessDialog";
import {
  clearPendingPayment,
  findConfirmedCardReceipt,
  readPendingPayment,
} from "@/lib/billing/paymentConfirmation";

const InvoiceViewPage = () => {
  const t = useT("billing");
  const { lang, date: formatDate } = useLocaleFormat();
  const printRef = useRef(null);

  const searchParams = useSearchParams();
  const invoiceId = searchParams.get("InvoiceId");
  const pending = invoiceId ? readPendingPayment(invoiceId) : null;
  const callbackAttempt = searchParams.get("paymentAttempt");
  const gatewayPaymentId = searchParams.get("id");
  const callbackStatus = searchParams.get("status")?.toLowerCase();
  const paymentAttempt = callbackAttempt || pending?.attemptId;
  const [dismissedAttempt, setDismissedAttempt] = useState(null);
  const [expiredAttempt, setExpiredAttempt] = useState(null);
  const callbackFailed = ["failed", "cancelled", "canceled", "expired"].includes(
    callbackStatus
  );
  const checkPayment = Boolean(
    invoiceId && paymentAttempt && paymentAttempt !== dismissedAttempt && !callbackFailed
  );

  useEffect(() => {
    if (!checkPayment) return;
    const timeout = window.setTimeout(() => setExpiredAttempt(paymentAttempt), 30000);
    return () => window.clearTimeout(timeout);
  }, [checkPayment, paymentAttempt]);

  const { currentData: paymentData } = useGetInvoicePaymentSummaryQuery(invoiceId, {
    skip: !checkPayment,
    refetchOnMountOrArgChange: true,
    pollingInterval: checkPayment && paymentAttempt !== expiredAttempt ? 3000 : 0,
  });
  const paymentSummary = paymentData?.data;
  const matchingAttempt = pending?.attemptId === paymentAttempt ? pending : null;
  const paymentReferences = [paymentAttempt, matchingAttempt?.gatewayId, gatewayPaymentId].filter(Boolean);
  const confirmedReceipt = checkPayment && findConfirmedCardReceipt(
    paymentSummary?.receipts,
    paymentReferences,
    matchingAttempt
  );

  const gatewayReportedPaid = Boolean(
    checkPayment && callbackStatus === "paid" && gatewayPaymentId && matchingAttempt &&
    (matchingAttempt.gatewayId
      ? matchingAttempt.gatewayId === gatewayPaymentId
      : callbackAttempt === matchingAttempt.attemptId)
  );
  const paymentResult = confirmedReceipt || (gatewayReportedPaid && {
    amount: matchingAttempt.amountMinor / 100,
    paymentMode: "Card",
    paymentId: gatewayPaymentId,
  });

  const { data: invoiceResponse, isLoading } = useDownloadInvoiceQuery(
    { id: invoiceId },
    { skip: !invoiceId }
  );
  const { data: doctorsData } = useDoctorsQuery();

  // Separate from the print-view data above (which comes from a stored-proc-driven
  // download endpoint) — this is the plain CRUD read that carries financeVoucherId, the
  // link to the auto-posted GL voucher (see HIS.Finance.Contracts.Postings).
  const { data: invoiceByIdResponse, refetch: refetchInvoiceById } =
    useInvoiceByIdQuery({ id: invoiceId }, { skip: !invoiceId });
  const financeVoucherId = invoiceByIdResponse?.data?.financeVoucherId;
  const [generateVoucher, { isLoading: isGeneratingVoucher }] =
    useGenerateInvoiceVoucherMutation();
  const { data: voucherResponse, isFetching: isLoadingVoucher } =
    useVoucherByIdQuery(financeVoucherId, {
      skip: !financeVoucherId,
    });

  const handleGenerateVoucher = async () => {
    const result = await generateVoucher(invoiceId);
    if (result?.error)
      return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("invoiceView.voucherGenerated"));
    refetchInvoiceById();
  };

  const voucher = voucherResponse?.data;

  const providerMap = useMemo(() => {
    return (
      doctorsData?.data?.reduce((acc, doc) => {
        acc[doc.id] = doc.providerName;
        return acc;
      }, {}) || {}
    );
  }, [doctorsData]);

  const invoiceData = invoiceResponse?.data || invoiceResponse || null;
  const services = invoiceData?.services || [];

  // Summary calculations
  const subtotal = services.reduce((sum, s) => sum + (s.serviceAmount || 0), 0);
  const totalDiscount = services.reduce(
    (sum, s) => sum + (s.discountAmount || 0),
    0
  );
  const totalTax = services.reduce((sum, s) => sum + (s.taxAmount || 0), 0);
  const grandTotal = subtotal - totalDiscount + totalTax;

  const invoiceColumns = useMemo(
    () => [
      { header: t("invoiceView.columns.serviceName"), accessor: "serviceName" },
      {
        header: t("invoiceView.columns.providerName"),
        accessor: "providerId",
        render: (row) => providerMap[row.providerId] || row.providerId || "—",
      },
      { header: t("invoiceView.columns.rate"), accessor: "rate" },
      { header: t("invoiceView.columns.quantity"), accessor: "quantity" },
      { header: t("invoiceView.columns.discount"), accessor: "discountAmount" },
      { header: t("invoiceView.columns.tax"), accessor: "taxAmount" },
      { header: t("invoiceView.columns.amount"), accessor: "serviceAmount" },
    ],
    [providerMap, t]
  );

  // jsPDF's built-in fonts cannot shape Arabic, so in Arabic the footer text is drawn on
  // a canvas (the browser shapes it) and placed in the footer band as an image.
  const drawFooterText = (pdf, text, textY, pdfWidth, footerY, footerHeight) => {
    if (lang !== "ar") {
      pdf.text(text, pdfWidth / 2, textY, { align: "center" });
      return;
    }
    const pxPerMm = 8;
    const canvas = document.createElement("canvas");
    canvas.width = pdfWidth * pxPerMm;
    canvas.height = footerHeight * pxPerMm;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.font = `${Math.round(4 * pxPerMm)}px Arial, Tahoma, sans-serif`;
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    pdf.addImage(
      canvas.toDataURL("image/png"),
      "PNG",
      0,
      footerY,
      pdfWidth,
      footerHeight
    );
  };

  const sanitizeColors = (doc) => {
    doc.querySelectorAll("*").forEach((el) => {
      const cs = getComputedStyle(el);
      ["color", "backgroundColor", "borderColor"].forEach((prop) => {
        const val = cs[prop];
        if (val && val.includes("lab(")) {
          el.style[prop] = "#000000";
        }
      });
    });
  };

  const handleDownload = async () => {
    if (!printRef.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const { jsPDF } = await import("jspdf");
    const canvas = await html2canvas(printRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      scrollY: -window.scrollY,
      ignoreElements: (el) =>
        el.classList?.contains("no-print") ||
        el.classList?.contains("footer-no-print"),
      onclone: (doc) => {
        doc.querySelectorAll("*").forEach((el) => {
          const style = getComputedStyle(el);
          ["color", "backgroundColor", "borderColor"].forEach((p) => {
            if (style[p]?.includes("lab(")) el.style[p] = "#000";
          });
        });
        doc.querySelectorAll(".no-print-scroll").forEach((el) => {
          el.style.maxHeight = "none";
          el.style.height = "auto";
          el.style.overflow = "visible";
        });
        doc.querySelectorAll(".table-inner").forEach((el) => {
          el.style.width = "100%";
          el.style.minWidth = "100%";
        });
        doc.querySelectorAll(".pdf-card").forEach((el) => {
          el.style.border = "none";
          el.style.boxShadow = "none";
          el.style.borderRadius = "0";
        });
        doc.querySelectorAll("table,th,td").forEach((el) => {
          el.style.borderRadius = "0";
          el.style.borderCollapse = "collapse";
        });
        doc.querySelectorAll("thead tr").forEach((tr) => {
          tr.style.background = "#0f2b45";
          tr.style.color = "#ffffff";
        });
        doc
          .querySelectorAll(".no-print,.footer-no-print")
          .forEach((el) => el.remove());
      },
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;
    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    heightLeft -= pageHeight;
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    const last = pdf.getNumberOfPages();
    pdf.setPage(last);
    const footerHeight = 18;
    const footerY = pageHeight - footerHeight;
    pdf.setFillColor(21, 43, 64);
    pdf.rect(0, footerY, pdfWidth, footerHeight, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    const text = t("invoiceView.footerThanks");
    const textWidth = pdf.getTextDimensions(text).w;
    const textHeight = pdf.getTextDimensions(text).h;
    const textY = footerY + footerHeight / 2 + textHeight / 4;
    drawFooterText(pdf, text, textY, pdfWidth, footerY, footerHeight);
    pdf.save(`Invoice_${Date.now()}.pdf`);
  };

  const handlePrint = async () => {
    if (!printRef.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const { jsPDF } = await import("jspdf");
    const canvas = await html2canvas(printRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      scrollY: -window.scrollY,
      ignoreElements: (el) =>
        el.classList?.contains("no-print") ||
        el.classList?.contains("footer-no-print"),
      onclone: (doc) => {
        sanitizeColors(doc);
        doc.querySelectorAll(".pdf-card").forEach((el) => {
          el.style.border = "none";
          el.style.boxShadow = "none";
          el.style.borderRadius = "0";
        });
        doc.querySelectorAll(".no-print-scroll").forEach((el) => {
          el.style.maxHeight = "none";
          el.style.height = "auto";
          el.style.overflow = "visible";
        });
        doc.querySelectorAll("table,th,td").forEach((el) => {
          el.style.borderRadius = "0";
          el.style.borderCollapse = "collapse";
        });
        doc.querySelectorAll("thead tr").forEach((tr) => {
          tr.style.background = "#152B40";
          tr.style.color = "#ffffff";
        });
      },
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;
    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    heightLeft -= pageHeight;
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    const last = pdf.getNumberOfPages();
    pdf.setPage(last);
    const footerHeight = 18;
    const footerY = pageHeight - footerHeight;
    pdf.setFillColor(21, 43, 64);
    pdf.rect(0, footerY, pdfWidth, footerHeight, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    drawFooterText(
      pdf,
      t("invoiceView.footerThanks"),
      footerY + 11,
      pdfWidth,
      footerY,
      footerHeight
    );
    window.open(pdf.output("bloburl"), "_blank");
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full flex items-center justify-center">
        <p className="text-gray-600">{t("invoiceView.loading")}</p>
      </div>
    );
  }

  const patientName =
    [
      invoiceData?.title,
      invoiceData?.patientFirstName,
      invoiceData?.patientMiddleName,
      invoiceData?.patientLastName,
    ]
      .filter(Boolean)
      .join(" ") || "—";

  const billToAddress =
    [
      invoiceData?.address1,
      invoiceData?.address2,
      invoiceData?.address3,
      invoiceData?.address4,
    ]
      .filter(Boolean)
      .join(", ") || null;

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="no-print flex flex-wrap gap-3 justify-between items-center mb-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/invoiceCreation"
              className="group flex items-center gap-1.5 text-sm text-gray-500 duration-200 hover:text-(--primary-red)"
            >
              <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-4 h-4" />
              {t("invoiceView.backToInvoices")}
            </Link>
            <span className="text-gray-300">/</span>
            <h1 className="text-lg font-bold text-[#1E3553] leading-none">
              {t("invoiceView.title")}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-gray-500 group duration-200 hover:text-(--primary-red) me-1"
            >
              <GiExitDoor className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1 w-4 h-4" />
              {t("invoiceView.exit")}
            </Link>
            <Button size="sm" variant="outline" onClick={handlePrint}>
              <GoDownload className="w-4 h-4" />
              {t("common.print")}
            </Button>
            <Button size="sm" variant="danger" onClick={handleDownload}>
              <GoDownload className="w-4 h-4" />
              {t("invoiceView.download")}
            </Button>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-3 mb-4 border border-gray-200 rounded-md px-4 py-2.5 bg-white">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {t("invoiceView.finance.label")}
          </span>
          {financeVoucherId ? (
            <>
              {isLoadingVoucher ? (
                <span className="text-sm text-gray-500">
                  {t("invoiceView.finance.loadingStatus")}
                </span>
              ) : voucher ? (
                <>
                  <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded">
                    <bdi>{voucher.controlNumber}</bdi> — {voucher.status}
                  </span>
                  <Link
                    href={`/dashboard/financeVouchers/${financeVoucherId}`}
                    className="text-xs text-(--primary-red) hover:underline"
                  >
                    {t("invoiceView.finance.viewVoucher")}
                  </Link>
                </>
              ) : (
                <span className="text-sm text-gray-500">
                  <Trans
                    t={t}
                    i18nKey="invoiceView.finance.statusUnavailable"
                    values={{ id: financeVoucherId }}
                    components={{ bdi: <bdi /> }}
                  />
                </span>
              )}
            </>
          ) : (
            <Button
              size="sm"
              variant="danger"
              onClick={handleGenerateVoucher}
              disabled={isGeneratingVoucher || !invoiceId}
            >
              {isGeneratingVoucher
                ? t("invoiceView.finance.posting")
                : t("invoiceView.finance.generateVoucher")}
            </Button>
          )}
        </div>

        <div id="print-area" ref={printRef}>
          <Card className="pdf-card shadow-sm border border-gray-200 rounded-xl bg-white overflow-hidden pt-0 pb-0 gap-0">
            <div id="invoice-inner">
              <div className="px-8 py-6 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
                  <img
                    src="/images/logo.png"
                    className="h-12 w-auto object-contain"
                  />

                  <div className="sm:text-end">
                    <p className="text-xl font-bold uppercase tracking-wide text-[#1E3553]">
                      {t("invoiceView.invoice")}
                    </p>
                    <div className="mt-2 text-xs space-y-1 text-gray-600">
                      <div className="flex sm:justify-end gap-2">
                        <span className="text-gray-400">{t("invoiceView.invoiceNo")}</span>
                        <span className="font-semibold text-gray-800">
                          <bdi>{invoiceData?.invoiceNo || "—"}</bdi>
                        </span>
                      </div>
                      <div className="flex sm:justify-end gap-2">
                        <span className="text-gray-400">{t("invoiceView.date")}</span>
                        <span className="font-semibold text-gray-800">
                          <bdi>{formatDate(new Date().toISOString())}</bdi>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-8 py-5 border-b border-gray-200">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                  {t("invoiceView.billTo")}
                </p>
                <p className="text-sm font-semibold text-gray-900">
                  {patientName}
                </p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-500">
                  {invoiceData?.emailId && (
                    <span>
                      <bdi>{invoiceData.emailId}</bdi>
                    </span>
                  )}
                  {invoiceData?.contactNumber && (
                    <span>
                      <bdi>{invoiceData.contactNumber}</bdi>
                    </span>
                  )}
                  {billToAddress && <span>{billToAddress}</span>}
                </div>
              </div>

              <div className="px-8 py-5 table-wrapper overflow-x-auto max-h-[420px] overflow-y-auto no-print-scroll">
                <div className="table-inner min-w-[720px]">
                  <DataTable
                    columns={invoiceColumns}
                    data={services}
                    height="auto"
                    cardShow="true"
                    showSearchAndFilter={false}
                    showGlobalSearch={false}
                  />
                </div>
              </div>

              <div className="flex px-8 pb-6 summary-block">
                <div className="hidden md:block md:w-1/2"></div>

                <div className="w-full md:w-1/2 border border-gray-200 rounded-lg overflow-hidden text-sm">
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      {t("invoiceView.summary.title")}
                    </p>
                  </div>
                  <div className="flex justify-between items-center px-4 py-2 text-gray-700">
                    <p>{t("invoiceView.summary.subtotal")}</p>
                    <p className="text-gray-900">
                      <bdi>{subtotal.toFixed(2)}</bdi>
                    </p>
                  </div>

                  <div className="flex justify-between items-center px-4 py-2 border-t border-gray-100 text-gray-700">
                    <p>{t("invoiceView.summary.totalDiscount")}</p>
                    <p className="text-red-600">
                      <bdi>-{totalDiscount.toFixed(2)}</bdi>
                    </p>
                  </div>

                  <div className="flex justify-between items-center px-4 py-2 border-t border-gray-100 font-semibold text-gray-700">
                    <p>{t("invoiceView.summary.totalTax")}</p>
                    <p className="text-gray-900">
                      <bdi>{totalTax.toFixed(2)}</bdi>
                    </p>
                  </div>

                  <div className="bg-(--primary-red) text-white flex justify-between items-center px-4 py-2.5">
                    <p className="text-sm font-semibold">
                      {t("invoiceView.summary.netPayable")}
                    </p>
                    <p className="text-lg font-bold">
                      <bdi>{grandTotal.toFixed(2)}</bdi>
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-8 py-5 border-t border-gray-200 print-terms">
                <div className="flex flex-col sm:flex-row gap-6 justify-between text-xs">
                  <div className="space-y-3 max-w-full sm:max-w-[65%]">
                    <div>
                      <p className="font-semibold text-[#1E3553]">
                        {t("invoiceView.terms.title")}
                      </p>
                      <p className="text-gray-500 mt-0.5">
                        {t("invoiceView.terms.body")}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#1E3553]">
                        {t("invoiceView.notes.title")}
                      </p>
                      <p className="text-gray-500 mt-0.5">
                        {t("invoiceView.notes.body")}
                      </p>
                    </div>
                  </div>

                  <div className="text-end shrink-0">
                    <p className="font-semibold text-gray-800">HIS Group</p>
                    <div className="mt-6 pt-1 border-t border-gray-300 w-32 ms-auto">
                      <p className="text-[10px] text-gray-400">
                        {t("invoiceView.signature")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div
                id="print-last-footer"
                className="print-footer footer-no-print text-white text-center text-xs py-3"
                style={{ backgroundColor: "#152B40" }}
              >
                {t("invoiceView.footerThanks")} 😊
              </div>
            </div>
          </Card>
        </div>
      </div>
      {paymentResult && (
        <PaymentSuccessDialog
          receipt={paymentResult}
          awaitingReceipt={!confirmedReceipt}
          summary={paymentSummary ?? {
            invoiceNo: matchingAttempt?.invoiceNo,
          }}
          paymentId={confirmedReceipt?.reference === gatewayPaymentId ? gatewayPaymentId : undefined}
          onClose={() => {
            if (confirmedReceipt && matchingAttempt) clearPendingPayment(invoiceId);
            setDismissedAttempt(paymentAttempt);
          }}
        />
      )}
    </>
  );
};

export default InvoiceViewPage;
