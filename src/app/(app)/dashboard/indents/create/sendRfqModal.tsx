"use client";
import { useEffect, useRef, useState } from "react";
import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { FaStar, FaRegCalendar } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import {
  useSendRfqModalMutation,
  useUpdateRfqMutation,
} from "@/features/api/inventoryTransactionsApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";

const RFQ_EMAIL_TEMPLATE = `<div style="font-family: Arial, sans-serif; color: #334155; line-height: 1.6; max-width: 650px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; background: #ffffff;">
  <div style="background: #162d43; padding: 24px 30px; color: #ffffff; marginTop:100px">
    <h2 style="margin: 0 0 6px; font-size: 22px;">Request for Quotation</h2>
    <p style="margin: 0; font-size: 14px;">Indent No: <strong contenteditable="false" data-rfq-field="indentNo" style="cursor: not-allowed;">{{indentNo}}</strong></p>
  </div>
  <div style="padding: 30px; background: #ffffff;">
    <p>Dear <strong contenteditable="false" data-rfq-field="vendorName" style="background: #e2e8f0; border-radius: 4px; padding: 2px 5px; cursor: not-allowed;">{{vendorName}}</strong>,</p>
    <p>We invite you to submit your best quotation against <strong>Indent <span contenteditable="false" data-rfq-field="indentNo" style="cursor: not-allowed;">{{indentNo}}</span></strong> on behalf of <strong>{{hospitalName}}</strong>.</p>
    <p>Please click the button below to view the quotation request and submit your quotation. You will be able to view the items and required quantities assigned specifically to your organization.</p>
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; margin: 24px 0;">
      <p style="margin: 0 0 8px;"><strong>Indent Number:</strong> <span contenteditable="false" data-rfq-field="indentNo" style="background: #e2e8f0; border-radius: 4px; padding: 2px 5px; cursor: not-allowed;">{{indentNo}}</span></p>
      <p style="margin: 0 0 8px;"><strong>Indent Date:</strong> <span contenteditable="false" data-rfq-field="indentDate" style="background: #e2e8f0; border-radius: 4px; padding: 2px 5px; cursor: not-allowed;">{{indentDate}}</span></p>
      <p style="margin: 0;"><strong>Quotation Deadline:</strong> <span contenteditable="false" data-rfq-field="quotationDeadline" style="background: #fee2e2; color: #b91c1c; border-radius: 4px; padding: 2px 5px; cursor: not-allowed;">{{quotationDeadline}}</span></p>
    </div>
    <div style="text-align: center; margin: 30px 0;">
      <a contenteditable="false" data-rfq-field="quotationUrl" href="{{quotationUrl}}" style="display: inline-block; background: #ef2529; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: not-allowed;">Submit Quotation</a>
    </div>
    <p>Please ensure that your quotation is submitted before the mentioned deadline.</p>
    <p>Please review the requirements and submit your best quotation.</p>
    <p style="margin-top: 28px;">Regards,<br /><strong>{{hospitalName}} Procurement Team</strong><br />Email: {{hospitalEmail}}<br />Phone: {{hospitalPhone}}</p>
  </div>
  <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 15px 30px; font-size: 11px; color: #94a3b8;">This is an automatically generated email. Please quote the indent number in all communications.</div>
</div>`;

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const fillEmailTemplate = (template: string, values: Record<string, unknown>) =>
  Object.entries(values).reduce(
    (html, [key, value]) => html.replaceAll(`{{${key}}}`, escapeHtml(value)),
    template
  );

const prepareEmailHtml = (html: string) => {
  const emailDocument = new DOMParser().parseFromString(html, "text/html");

  emailDocument
    .querySelectorAll("[contenteditable], [data-rfq-field]")
    .forEach((element) => {
      element.removeAttribute("contenteditable");
      element.removeAttribute("data-rfq-field");
      element.style.removeProperty("cursor");
    });

  const minifiedBody = emailDocument.body.innerHTML
    .replace(/>\s+</g, "><")
    .replace(/\r?\n/g, "")
    .trim()
    .replace(/="([^"]*)"/g, "='$1'");

  return `<!doctype html><html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'><title>Request for Quotation</title></head><body style='margin:0;padding:20px;background:#f1f5f9;'>${minifiedBody}</body></html>`;
};

const toDateInputValue = (date: Date) => {
  const timezoneOffset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - timezoneOffset).toISOString().split("T")[0];
};

const getDefaultDeadline = () => {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 7);
  return toDateInputValue(deadline);
};

const formatDisplayDate = (date: string) =>
  date
    ? new Date(
        date.includes("T") ? date : `${date}T00:00:00`
      ).toLocaleDateString("en-IN")
    : "";

const QUOTATION_URL = "https://faima.ai/vendor-quotation";

export default function SendRfqModal({
  isEditMode,
  setShowModal,
  selectedVendors = [],
  selectedItems = [],
  indent,
}) {
  const t = useT("stock");
  const router = useRouter();
  const { user } = useAuth();
  const [createSendRfqModal] = useSendRfqModalMutation();
  const [updateSendRfqModal] = useUpdateRfqMutation();
  const emailEditorRef = useRef<HTMLDivElement>(null);
  const deadlineInputRef = useRef<HTMLInputElement>(null);
  const hasMountedEditorContent = useRef(false);

  const indentId = indent?.id || indent?.indentId || indent?.data?.id || "";
  const indentNumber =
    indent?.indentNo || indent?.indentNumber || indent?.data?.indentNo || "";
  const indentDate = indent?.indentDate || indent?.data?.indentDate || "";
  const currentUser = user?.userData?.user;
  const hospitalName =
    indent?.hospitalName || currentUser?.tenantName || "Faima Hospital";
  const hospitalEmail =
    indent?.hospitalEmail || currentUser?.email || currentUser?.emailId || "";
  const hospitalPhone =
    indent?.hospitalPhone || currentUser?.phone || currentUser?.mobileNo || "";
  const [rfqSubject, setRfqSubject] = useState(
    `RFQ for Medicines — ${indentNumber}`
  );
  const [deadline, setDeadline] = useState(getDefaultDeadline);
  const [vendors, setVendors] = useState(() =>
    selectedVendors.map((vendor) => ({
      ...vendor,
      name: vendor.vendorName || vendor.name || "-",
      phone: vendor.mobileNo || vendor.phone || "-",
      email: vendor.email || vendor.emailId || vendor.emailAddress || "",
      selected: true,
    }))
  );

  const [initialEmailHtml] = useState(() =>
    fillEmailTemplate(RFQ_EMAIL_TEMPLATE, {
      indentNo: indentNumber,
      indentDate: formatDisplayDate(indentDate),
      quotationDeadline: formatDisplayDate(getDefaultDeadline()),
      hospitalName,
      hospitalEmail,
      hospitalPhone,
    })
  );
  const [sendVia, setSendVia] = useState(true);
  const selectedCount = vendors.filter((v) => v.selected).length;

  useEffect(() => {
    if (emailEditorRef.current && !hasMountedEditorContent.current) {
      emailEditorRef.current.innerHTML = initialEmailHtml;
      hasMountedEditorContent.current = true;
    }
  }, [initialEmailHtml]);

  const formatEmail = (command: string) => {
    emailEditorRef.current?.focus();
    document.execCommand(command, false);
  };

  const handleDeadlineChange = (nextDeadline: string) => {
    setDeadline(nextDeadline);

    const nextFormattedDeadline = nextDeadline
      ? formatDisplayDate(nextDeadline)
      : "Select deadline";

    emailEditorRef.current
      ?.querySelectorAll('[data-rfq-field="quotationDeadline"]')
      .forEach((element) => {
        element.textContent = nextFormattedDeadline;
      });
  };

  const toggleVendor = (id) => {
    setVendors((prev) =>
      prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v))
    );
  };

  const closeModal = () => {
    setShowModal((prev) => ({
      ...prev,
      isSendRfqModal: false,
    }));
  };

  const handleSendRfq = async () => {
    const selectedVendorList = vendors.filter((vendor) => vendor.selected);

    if (!indentId || !indentNumber) {
      handleApiError(t("indentsA.rfq.toast.missingIndent"));
      return;
    }

    if (!deadline) {
      handleApiError(t("indentsA.rfq.toast.selectDeadline"));
      return;
    }

    if (deadline < toDateInputValue(new Date())) {
      handleApiError(t("indentsA.rfq.toast.deadlinePast"));
      return;
    }

    const vendorWithoutEmail = selectedVendorList.find(
      (vendor) => !vendor.email
    );
    if (vendorWithoutEmail) {
      handleApiError(
        t("indentsA.rfq.toast.missingEmail", { name: vendorWithoutEmail.name })
      );
      return;
    }

    const emails = selectedVendorList.map((vendor) => {
      const vendorId = String(vendor.vendorId || vendor.id || "");
      const quotationUrl = QUOTATION_URL;

      return {
        vendorId,
        to: vendor.email,
        subject: rfqSubject,
        body: prepareEmailHtml(
          fillEmailTemplate(emailEditorRef.current?.innerHTML || "", {
            vendorName: vendor.name,
            indentNo: indentNumber,
            indentDate: formatDisplayDate(indentDate),
            quotationDeadline: formatDisplayDate(deadline),
            quotationUrl,
            hospitalName,
            hospitalEmail,
            hospitalPhone,
          })
        ),
        quotationUrl,
      };
    });

    const payload = {
      indentId,
      indentNumber,
      quotationDeadline: deadline,
      emails,
    };

    try {
      const res = isEditMode
        ? await updateSendRfqModal(payload)
        : await createSendRfqModal(payload);

      if (res?.error) {
        handleApiError(res.error?.data?.title);
        return;
      }

      handleApiSuccess(
        isEditMode
          ? t("indentsA.rfq.toast.updated")
          : t("indentsA.rfq.toast.created")
      );

      router.push("/dashboard/indentMaster");
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <Modal
      title={
        <div>
          <h3 className="text-lg font-semibold text-white mt-5">
            {t("indentsA.rfq.title")}
          </h3>
          <p className="mt-1 mb-2 text-sm font-light text-white">
            <bdi>{indentNumber}</bdi> -{" "}
            {t("indentsA.rfq.itemCount", { count: selectedItems.length })}
          </p>
        </div>
      }
      bgWhite="true"
      modalClass="sm:max-w-5xl !p-0 overflow-hidden"
      headerClass="
  !bg-[#101828]
  !mb-0
  !border-b-0
  !items-center
  rounded-t-xl
  sm:rounded-t-xl
  px-4
  py-4
  sm:px-6
  [&>button]:flex
  [&>button]:h-9
  [&>button]:w-9
  [&>button]:shrink-0
  [&>button]:items-center
  [&>button]:justify-center
  [&>button]:!border-0
  [&>button]:!bg-transparent
  [&>button]:!rounded-none
  [&>button]:text-white
  [&>button]:hover:!bg-transparent
  [&>button_svg]:h-5
  [&>button_svg]:w-5
  [&>button_svg]:text-white
  [&>button_svg]:opacity-100
"
      bodyClass="px-4 sm:px-6 py-4 sm:py-6"
      onClose={closeModal}
    >
      <div className="space-y-5">
        {/* Subject + Deadline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-700 mb-1.5 block">
              {t("indentsA.rfq.subject")}
            </label>
            <input
              type="text"
              value={rfqSubject}
              onChange={(e) => setRfqSubject(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-gray-300"
            />
          </div>
          <div>
            <label className="text-sm text-gray-700 mb-1.5 block">
              {t("indentsA.rfq.deadline")}
            </label>
            <div className="relative">
              <input
                ref={deadlineInputRef}
                type="date"
                value={deadline}
                min={toDateInputValue(new Date())}
                onChange={(e) => handleDeadlineChange(e.target.value)}
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 pe-9 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-gray-300 [&::-webkit-calendar-picker-indicator]:opacity-0"
              />
              <button
                type="button"
                aria-label={t("indentsA.rfq.openCalendarAria")}
                title={t("indentsA.rfq.openCalendar")}
                onClick={() => {
                  deadlineInputRef.current?.focus();
                  deadlineInputRef.current?.showPicker?.();
                }}
                className="absolute end-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <FaRegCalendar className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Vendors to notify */}
        <div>
          <label className="text-sm text-gray-700 mb-1.5 block">
            {t("indentsA.rfq.vendorsToNotify")}
          </label>
          <div className="rounded-md border border-gray-200 divide-y divide-gray-100 overflow-hidden">
            {vendors?.map((vendor) => (
              <div
                key={vendor.id}
                className="flex items-center justify-between px-3 py-2.5 bg-gray-50 hover:bg-gray-100 transition cursor-pointer"
                onClick={() => toggleVendor(vendor.id)}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={vendor.selected}
                    onChange={() => toggleVendor(vendor.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-0.5 w-4 h-4 rounded accent-red-600 cursor-pointer"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {vendor.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      <bdi>{vendor.email}</bdi> · <bdi>{vendor.phone}</bdi>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500 shrink-0">
                  {t("indentsA.rfq.rating")}
                  <FaStar className="w-3 h-3 text-yellow-400" />
                  <bdi>{vendor.rating}</bdi>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="text-sm text-gray-700 mb-1.5 block">
            {t("indentsA.rfq.emailTemplate")}
          </label>
          <p className="mb-2 text-xs text-gray-500">
            {t("indentsA.rfq.emailHelp")}
          </p>
          <div className="overflow-hidden rounded-md border border-gray-200 focus-within:ring-1 focus-within:ring-gray-300">
            <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-2 py-1.5">
              {[
                ["bold", "B", t("indentsA.rfq.toolbar.bold"), "font-bold"],
                ["italic", "I", t("indentsA.rfq.toolbar.italic"), "italic"],
                [
                  "underline",
                  "U",
                  t("indentsA.rfq.toolbar.underline"),
                  "underline",
                ],
                [
                  "insertUnorderedList",
                  t("indentsA.rfq.toolbar.bulletLabel"),
                  t("indentsA.rfq.toolbar.bulletList"),
                  "",
                ],
                [
                  "insertOrderedList",
                  t("indentsA.rfq.toolbar.numberedLabel"),
                  t("indentsA.rfq.toolbar.numberedList"),
                  "",
                ],
              ].map(([command, label, title, className]) => (
                <button
                  key={command}
                  type="button"
                  title={title}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    formatEmail(command);
                  }}
                  className={`rounded px-2 py-1 text-sm text-gray-700 hover:bg-gray-100 ${className}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="max-h-[480px] overflow-auto bg-gray-100 p-4">
              {/* No dangerouslySetInnerHTML here anymore. Content is set
                  once in the useEffect above and then only ever touched via
                  direct DOM edits (typing, formatEmail, handleDeadlineChange)
                  — never reset by React re-renders. */}
              <div
                ref={emailEditorRef}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                dir="ltr"
                aria-label={t("indentsA.rfq.editorAria")}
                aria-multiline="true"
                className="min-h-36 bg-white text-sm leading-relaxed text-gray-600 shadow-sm outline-none [&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5"
              />
            </div>
          </div>
        </div>

        {/* Send via checkbox */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={sendVia}
            onChange={() => setSendVia((prev) => !prev)}
            className="w-4 h-4 rounded accent-red-600 cursor-pointer"
          />
          <span className="text-sm text-gray-700">
            {t("indentsA.rfq.sendVia")}
          </span>
        </label>

        {/* Footer buttons */}
        <div className="flex gap-3 justify-end pt-4 border-t">
          <Button type="button" variant="outline" onClick={closeModal}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="outline">
            {t("indentsA.rfq.saveDraft")}
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={selectedCount === 0}
            onClick={handleSendRfq}
          >
            {t("indentsA.rfq.sendTo", { count: selectedCount })}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
