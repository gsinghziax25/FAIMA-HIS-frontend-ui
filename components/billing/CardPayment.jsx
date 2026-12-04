"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { object, string, ValidationError } from "yup";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Headphones,
  Info,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { BILLING_CURRENCY, formatMoney } from "@/lib/billing/currency";
import { Input } from "@/components/ui/input";
import { labelClass } from "./billingShared";
import { PaymentStateChip } from "./PaymentStateChip";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import {
  prepareMoyasarPayment,
  useMoyasarPaymentsMutation,
  usePaymentInitiateMutation,
} from "@/features/api/paymentsApi";
import { getUserContext } from "@/utils/buildPayloadMeta";
import { showAlert } from "@/utils/sweetalert";
import { savePendingPayment } from "@/lib/billing/paymentConfirmation";
import PaymentSuccessDialog from "./PaymentSuccessDialog";

const fullCardYear = (year) => 2000 + Number(year);
const isAmex = (number) => /^3[47]/.test(number);
const securityCodeLength = (number) => (isAmex(number) ? 4 : 3);

function cardBrand(value) {
  const digits = value.replace(/\D/g, "");
  if (isAmex(digits)) return "AMEX";
  if (digits.startsWith("4")) return "Visa";
  const prefix = Number(digits.slice(0, 4));
  if (
    /^5[1-5]/.test(digits) ||
    (digits.length >= 4 && prefix >= 2221 && prefix <= 2720)
  ) {
    return "Mastercard";
  }
  return "";
}

function passesLuhn(number) {
  let sum = 0;
  for (let index = number.length - 1; index >= 0; index--) {
    const digit = Number(number[index]);
    const doubled = digit * 2;
    sum +=
      (number.length - index) % 2 === 0
        ? doubled - (doubled > 9 ? 9 : 0)
        : digit;
  }
  return sum % 10 === 0;
}

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, "");
  if (isAmex(digits)) {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(" ");
  }
  return (
    digits
      .slice(0, 16)
      .match(/\d{1,4}/g)
      ?.join(" ") ?? ""
  );
}

const cardSchema = object({
  number: string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .required("number")
    .test("card-number", "number", (number, context) => {
      if (!number) return true;
      const amex = isAmex(number);
      if (
        !/^\d+$/.test(number) ||
        number.length !== (amex ? 15 : 16) ||
        !passesLuhn(number)
      ) {
        return false;
      }
      return amex ? context.createError({ message: "amexUnsupported" }) : true;
    }),
  name: string()
    .transform((value) => value.trim().replace(/\s+/g, " "))
    .required("name")
    .min(2, "name")
    .max(255, "name")
    .matches(
      /^[A-Za-z]+(?:[.'-][A-Za-z]+|\.)*(?: [A-Za-z]+(?:[.'-][A-Za-z]+|\.)*)+$/,
      "name"
    )
    .test("gateway-name", "nameApostrophe", (value) => !value?.includes("'")),
  expiry: string()
    .trim()
    .required("expiry")
    .test("current-expiry", "expiry", (value) => {
      const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value ?? "");
      if (!match) return false;
      const month = Number(match[1]);
      const year = fullCardYear(match[2]);
      const today = new Date();
      return (
        year > today.getFullYear() ||
        (year === today.getFullYear() && month >= today.getMonth() + 1)
      );
    }),
  cvc: string()
    .matches(/^\d{3,4}$/, "cvc")
    .required("cvc")
    .test("security-code-length", "cvc", (value, context) => {
      if (!value) return true;
      const length = securityCodeLength(context.parent.number ?? "");
      return (
        value.length === length ||
        context.createError({ message: length === 4 ? "cvcFour" : "cvcThree" })
      );
    }),
});

function paymentUrl(value) {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    return !url.username &&
      !url.password &&
      (url.protocol === "https:" || url.origin === window.location.origin)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function CardPayment({
  invoiceId,
  onBack,
  summary,
  isFetching,
  isError,
  amount,
  setAmount,
  amountValid,
  reference,
  setReference,
  notes,
  setNotes,
  recording,
  canSubmit,
  onRecord,
}) {
  const t = useT("billing");
  const router = useRouter();
  const [useTerminal, setUseTerminal] = useState(false);
  const balance = Number(summary?.balance ?? 0);
  const [moyasarPayments] = useMoyasarPaymentsMutation();
  const [paymentInitiate] = usePaymentInitiateMutation();
  const [paying, setPaying] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmedPayment, setConfirmedPayment] = useState(null);
  const [gatewayCreated, setGatewayCreated] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [detectedBrand, setDetectedBrand] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const inFlight = useRef(false);
  const attemptRef = useRef(null);

  const cardInput = (name) => ({
    name,
    "aria-invalid": Boolean(fieldErrors[name]),
    "aria-describedby": fieldErrors[name] ? `card-${name}-error` : undefined,
    onChange: (event) => {
      const input = event.currentTarget;
      const cvc = input.form?.elements.namedItem("cvc");
      if (name === "number") {
        input.value = formatCardNumber(input.value);
        setDetectedBrand(cardBrand(input.value));
      }
      if (name === "name")
        input.value = input.value
          .replace(/[^A-Za-z .'’-]/g, "")
          .replace(/’/g, "'")
          .slice(0, 255);
      if (name === "expiry") {
        const digits = input.value.replace(/\D/g, "").slice(0, 4);
        input.value = [digits.slice(0, 2), digits.slice(2)]
          .filter(Boolean)
          .join("/");
      }
      if (cvc && (name === "number" || name === "cvc")) {
        const number = input.form.elements.namedItem("number").value;
        const length = securityCodeLength(number);
        cvc.value = cvc.value.replace(/\D/g, "").slice(0, length);
      }
      setFieldErrors((errors) => ({
        ...errors,
        [name]: undefined,
        ...(name === "number" && { cvc: undefined }),
      }));
    },
  });

  const fieldError = (name) =>
    fieldErrors[name] && (
      <span
        id={`card-${name}-error`}
        className="mt-1 block text-xs text-red-700"
        role="alert"
      >
        {t(`payments.card.validation.${fieldErrors[name]}`)}
      </span>
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (inFlight.current || submitted || isFetching || isError || balance <= 0)
      return;
    if (useTerminal) {
      if (canSubmit) onRecord();
      return;
    }

    const form = event.currentTarget;
    const { entityId, userId } = getUserContext();
    if (!entityId || !userId || !invoiceId) {
      setPaymentError("missingContext");
      return;
    }

    inFlight.current = true;
    setPaying(true);
    setPaymentError("");
    setFieldErrors({});
    try {
      const attempt = (attemptRef.current ??= {
        givenId: window.crypto.randomUUID(),
        idempotencyKey: window.crypto.randomUUID(),
      });
      if (!attempt.gateway) {
        const card = await cardSchema.validate(
          Object.fromEntries(new FormData(form)),
          { abortEarly: false }
        );
        const [month, year] = card.expiry.split("/").map((part) => part.trim());
        const callbackUrl = new URL(
          "/dashboard/invoiceView",
          window.location.origin
        );
        callbackUrl.searchParams.set("InvoiceId", invoiceId);
        callbackUrl.searchParams.set("paymentAttempt", attempt.givenId);

        const amountMinor = Math.round(balance * 100);
        const startedAt = Date.now();
        const receiptIds = (summary.receipts ?? []).map(
          (receipt) => receipt.id
        );
        const gateway = await moyasarPayments(
          prepareMoyasarPayment({
            entityId,
            givenId: attempt.givenId,
            amount: amountMinor,
            currency: BILLING_CURRENCY,
            description: `Invoice ${summary.invoiceNo || invoiceId}`,
            callbackUrl: callbackUrl.href,
            metadata: { invoiceId },
            source: {
              type: "creditcard",
              threeDs: true,
              manual: false,
              name: card.name,
              number: card.number,
              cvc: card.cvc,
              month: Number(month),
              year: fullCardYear(year),
            },
          })
        ).unwrap();
        if (
          ["failed", "voided", "expired", "canceled", "cancelled"].includes(
            String(gateway.status).toLowerCase()
          )
        ) {
          attemptRef.current = null;
          setPaymentError("declined");
          return;
        }

        attempt.gateway = gateway;
        attempt.receiptCheck = { amountMinor, startedAt, receiptIds };
        setGatewayCreated(true);
        form.reset();
      }

      const callbackUrl = paymentUrl(attempt.gateway.callbackUrl);
      const gatewayTransactionUrl = paymentUrl(attempt.gateway.transactionUrl);
      if (
        !callbackUrl ||
        (attempt.gateway.transactionUrl && !gatewayTransactionUrl)
      ) {
        setPaymentError("gatewayResponse");
        return;
      }

      const initiated = await paymentInitiate({
        entityId,
        invoiceId,
        idempotencyKey: attempt.idempotencyKey,
        callbackUrl,
        createdBy: userId,
      }).unwrap();
      if (initiated?.success === false || Number(initiated?.status) >= 400) {
        throw initiated;
      }

      const result = initiated?.data ?? initiated;
      const authenticationUrl =
        result?.transactionUrl ??
        result?.transaction_url ??
        result?.source?.transactionUrl ??
        result?.source?.transaction_url;
      const transactionUrl =
        gatewayTransactionUrl || paymentUrl(authenticationUrl);
      if (authenticationUrl && !transactionUrl) {
        setPaymentError("gatewayResponse");
        return;
      }

      setSubmitted(true);
      const receipt = result?.receipt;
      if (
        receipt?.status?.toLowerCase() === "posted" ||
        (!transactionUrl &&
          [attempt.gateway.status, result?.paymentStatus, result?.status].some(
            (status) => String(status).toLowerCase() === "paid"
          ))
      ) {
        setConfirmedPayment({
          ...receipt,
          amount: receipt?.amount ?? attempt.receiptCheck.amountMinor / 100,
          paymentMode: receipt?.paymentMode ?? "Card",
          paymentId: receipt?.paymentId ?? attempt.gateway.id,
        });
        return;
      }

      savePendingPayment(invoiceId, {
        ...attempt.receiptCheck,
        attemptId: attempt.givenId,
        gatewayId: attempt.gateway.id ?? result?.paymentId,
        invoiceNo: summary.invoiceNo,
      });
      if (transactionUrl) {
        window.location.assign(transactionUrl);
      } else {
        const invoiceUrl = new URLSearchParams({
          InvoiceId: invoiceId,
          paymentAttempt: attempt.givenId,
        });
        if (attempt.gateway.id) invoiceUrl.set("id", attempt.gateway.id);
        router.replace(`/dashboard/invoiceView?${invoiceUrl}`);
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        setFieldErrors(
          Object.fromEntries(
            error.inner.map(({ path, message }) => [path, message])
          )
        );
      } else {
        const errorKey = attemptRef.current?.gateway
          ? "initiateFailed"
          : "gatewayFailed";
        const message = error?.data?.message ?? error?.message;
        setPaymentError(errorKey);
        showAlert(
          "error",
          typeof message === "string" && message.trim()
            ? message
            : t(`payments.card.errors.${errorKey}`)
        );
      }
    } finally {
      inFlight.current = false;
      setPaying(false);
    }
  };

  return (
    <section
      data-card-payment
      className="mt-18 w-full  bg-white px-4 py-3 text-[#1E3553] sm:px-8"
    >
      <div className="w-full max-w-8xl">
        <header className="mb-4 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mt-1 mb-3">
              <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />
              <button
                disabled={paying || (gatewayCreated && !submitted)}
                onClick={() =>
                  submitted
                    ? router.replace(
                        `/dashboard/invoiceView?InvoiceId=${encodeURIComponent(
                          invoiceId
                        )}`
                      )
                    : router.back()
                }
                className="text-md text-gray-600 cursor-pointer"
              >
                {t("common.back")}
              </button>
            </div>
            <h1 className="text-2xl font-semibold leading-7">
              {t("payments.card.title")}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t(
                useTerminal
                  ? "payments.card.description"
                  : "payments.card.onlineDescription"
              )}
            </p>
          </div>
        </header>

        <form autoComplete="off" onSubmit={handleSubmit}>
          <div className="pb-3">
            {summary && !isError ? (
              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
                <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h2 className="text-lg font-semibold">
                    {t("payments.selection.summary")}
                  </h2>
                  <dl className="mt-6 divide-y divide-slate-200 border-t border-slate-200 text-sm">
                    {[
                      ["invoiceNumber", summary.invoiceNo],
                      ["patientName", summary.patientName],
                      ["outstanding", formatMoney(balance)],
                    ].map(([key, value]) => (
                      <div className="py-3" key={key}>
                        <dt className="text-sm font-medium text-slate-500">
                          {t(`payments.selection.${key}`)}
                        </dt>
                        <dd
                          className={
                            key === "outstanding"
                              ? "mt-1 text-2xl font-bold tabular-nums tracking-tight text-red-600"
                              : "mt-1 text-base font-semibold text-slate-900"
                          }
                        >
                          <bdi>{value || "—"}</bdi>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div
                    aria-hidden="true"
                    className="mt-auto hidden justify-center pt-2 md:flex"
                  >
                    <Image
                      src="/images/invoice-summary-illustration.webp"
                      alt=""
                      width={192}
                      height={128}
                      className="h-auto w-60 object-contain opacity-20"
                    />
                  </div>
                </section>

                {balance > 0 ? (
                  useTerminal ? (
                    <fieldset
                      disabled={recording}
                      className="min-w-0 space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <h2 className="flex items-center gap-2 text-md font-semibold">
                        <CreditCard
                          className="size-4 text-[#446986]"
                          aria-hidden="true"
                        />
                        {t("payments.card.details")}
                      </h2>
                      <label className="block">
                        <span className={labelClass}>
                          {t("payments.dialog.amount")}{" "}
                          <span className="text-red-600">*</span>
                        </span>
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          required
                          value={amount}
                          onChange={(event) => setAmount(event.target.value)}
                        />
                        <span
                          className={
                            amount && !amountValid
                              ? "mt-1 block text-xs text-red-700"
                              : "mt-1 block text-xs text-slate-600"
                          }
                        >
                          {t(
                            amount && !amountValid
                              ? "payments.dialog.amountInvalid"
                              : "payments.dialog.amountHint",
                            { balance: formatMoney(balance) }
                          )}
                        </span>
                      </label>
                      <label className="block">
                        <span className={labelClass}>
                          {t("payments.card.reference")}{" "}
                          <span className="text-red-600">*</span>
                        </span>
                        <Input
                          required
                          maxLength={100}
                          value={reference}
                          autoComplete="off"
                          onChange={(event) => setReference(event.target.value)}
                          placeholder={t("payments.card.referencePlaceholder")}
                        />
                      </label>
                      <label className="block">
                        <span className={labelClass}>
                          {t("payments.dialog.notes")}
                        </span>
                        <Input
                          maxLength={300}
                          value={notes}
                          onChange={(event) => setNotes(event.target.value)}
                        />
                      </label>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          disabled={recording}
                          onClick={() => setUseTerminal(false)}
                        >
                          {t("payments.card.back")}
                        </Button>
                        <Button
                          type="submit"
                          variant="danger"
                          className="h-9 bg-red-600 hover:bg-red-700"
                          disabled={!canSubmit || isFetching}
                          loading={recording}
                        >
                          {recording
                            ? t("payments.dialog.recording")
                            : amountValid
                            ? t("payments.card.recordAmount", {
                                amount: formatMoney(Number(amount)),
                              })
                            : t("payments.dialog.record")}
                        </Button>
                      </div>
                    </fieldset>
                  ) : (
                    <section className="w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                      <h2 className="mb-3 flex items-center gap-2 border-b border-gray-200 pb-3 text-lg font-semibold">
                        <CreditCard
                          className="size-5 text-[#446986]"
                          aria-hidden="true"
                        />
                        {t("payments.card.cardDetails")}
                      </h2>
                      <fieldset
                        disabled={paying || gatewayCreated}
                        className="space-y-4.5"
                      >
                        <label className="block">
                          <span className="text-sm font-medium text-slate-500">
                            {t("payments.card.number")}
                          </span>
                          <span className="relative block">
                            <Input
                              {...cardInput("number")}
                              className="pe-9"
                              autoComplete="off"
                              inputMode="numeric"
                              placeholder="0000 0000 0000 0000"
                              dir="ltr"
                            />
                            <CreditCard
                              className="absolute end-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                              aria-hidden="true"
                            />
                          </span>
                          {detectedBrand && (
                            <span className="text-xs text-slate-500">
                              {detectedBrand}
                            </span>
                          )}
                          {fieldError("number")}
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-slate-500">
                            {t("payments.card.holder")}
                          </span>
                          <Input
                            {...cardInput("name")}
                            autoComplete="off"
                            placeholder={t("payments.card.holderPlaceholder")}
                          />
                          {fieldError("name")}
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="block">
                            <span className="text-sm font-medium text-slate-500">
                              {t("payments.card.expiry")}
                            </span>
                            <Input
                              {...cardInput("expiry")}
                              autoComplete="off"
                              inputMode="numeric"
                              placeholder="MM/YY"
                              dir="ltr"
                            />
                            {fieldError("expiry")}
                          </label>
                          <label className="block">
                            <span className="text-sm font-medium text-slate-500">
                              {t("payments.card.securityCode")}
                            </span>
                            <Input
                              {...cardInput("cvc")}
                              type="text"
                              style={{ WebkitTextSecurity: "disc" }}
                              autoComplete="off"
                              inputMode="numeric"
                              maxLength={4}
                              placeholder="CVV"
                              dir="ltr"
                            />
                            {fieldError("cvc")}
                          </label>
                        </div>
                        {/* <label className="flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            disabled
                            className="size-4 accent-red-600"
                          />
                          {t("payments.card.save")}
                        </label> */}
                      </fieldset>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 pt-2">
                        <p className="flex items-start gap-2 rounded-lg p-2.5 text-xs text-700">
                          <Info
                            className="size-4 shrink-0 text-[#446986]"
                            aria-hidden="true"
                          />

                          {t("payments.card.gatewayNotice")}
                        </p>
                      </div>
                      {paymentError && (
                        <p role="alert" className="mt-3 text-sm text-red-700">
                          {t(`payments.card.errors.${paymentError}`)}
                        </p>
                      )}
                      {submitted && (
                        <p
                          role="status"
                          className="mt-3 text-sm text-slate-600"
                        >
                          {t("payments.card.submitted")}
                        </p>
                      )}
                      <footer className="flex  justify-end gap-2 mt-16">
                        <Button
                          variant="outline"
                          className="h-9"
                          disabled={recording || paying || gatewayCreated}
                          onClick={onBack}
                        >
                          <ArrowLeft
                            className="rtl:rotate-180"
                            aria-hidden="true"
                          />
                          {t("payments.card.back")}
                        </Button>
                        {summary && !isError && balance > 0 && !useTerminal && (
                          <Button
                            variant="danger"
                            type="submit"
                            className="h-9 bg-red-600"
                            loading={paying}
                            disabled={
                              paying ||
                              isFetching ||
                              submitted ||
                              paymentError === "gatewayResponse"
                            }
                          >
                            <LockKeyhole aria-hidden="true" />
                            {paying
                              ? t("payments.card.processing")
                              : t("payments.card.payAmount", {
                                  amount: formatMoney(balance),
                                })}
                          </Button>
                        )}
                      </footer>
                    </section>
                  )
                ) : (
                  <p
                    role="status"
                    className="self-start rounded-lg bg-green-50 p-3 text-sm text-green-700"
                  >
                    {t("payments.dialog.fullyPaid")}
                  </p>
                )}
                <aside className="space-y-3 self-start md:col-span-2 xl:col-span-1">
                  <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                      <CreditCard
                        className="size-4 text-[#446986]"
                        aria-hidden="true"
                      />
                      {t("payments.card.information")}
                    </h2>
                    <dl className="mt-3 divide-y divide-slate-200 border-t border-slate-200 text-sm">
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-slate-600">
                          {t("payments.dialog.mode")}
                        </dt>
                        <dd className="font-medium">
                          {t("payments.dialog.modes.card")}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-slate-600">
                          {t("payments.card.currency")}
                        </dt>
                        <dd className="font-medium">
                          <bdi>{BILLING_CURRENCY}</bdi>
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-2.5">
                        <dt className="text-slate-600">
                          {t("payments.card.status")}
                        </dt>
                        <dd>
                          <PaymentStateChip state={summary.state} />
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-100 p-2.5 text-xs text-slate-700">
                      <Info
                        className="size-4 shrink-0 text-[#446986]"
                        aria-hidden="true"
                      />
                      {t("payments.card.terminalHelp")}
                    </p>
                  </section>
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="flex items-center gap-3 text-lg font-semibold text-slate-800">
                      <ShieldCheck
                        className="size-6 text-red-600"
                        aria-hidden="true"
                      />
                      {t("payments.card.security")}
                    </h2>
                    <ul className="mt-4 space-y-2.5 text-sm font-medium text-slate-700">
                      <li className="flex items-start gap-3">
                        <Check
                          className="mt-0.5 size-5 shrink-0 text-green-500"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                        <span>PCI DSS Compliant Payment Processing</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check
                          className="mt-0.5 size-5 shrink-0 text-green-500"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                        <span>Encrypted Payment Transaction</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check
                          className="mt-0.5 size-5 shrink-0 text-green-500"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                        <span>Card Details Are Not Stored by FAIMA</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check
                          className="mt-0.5 size-5 shrink-0 text-green-500"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                        <span>Securely Processed by Moyasar</span>
                      </li>
                    </ul>

                    <div className="mt-3 grid grid-cols-4 items-center gap-2 border-t border-slate-200 pt-3">
                      {[
                        ["visa", "Visa"],
                        ["master", "Mastercard"],
                        ["mada", "mada"],
                        ["apple_pay", "Apple Pay"],
                      ].map(([file, name]) => (
                        <Image
                          key={file}
                          src={`https://raw.githubusercontent.com/activemerchant/payment_icons/master/app/assets/images/payment_icons/${file}.svg`}
                          alt={name}
                          unoptimized
                          width={48}
                          height={28}
                          className="h-7 w-full min-w-0 object-contain"
                        />
                      ))}
                    </div>
                  </section>
                </aside>
              </div>
            ) : (
              <p role="status" className="text-sm text-slate-600">
                {isError
                  ? t("payments.dialog.loadFailed")
                  : t("payments.selection.loading")}
              </p>
            )}
          </div>
        </form>
        <div className="mt-36 flex flex-wrap items-center gap-x-4 gap-y-2 b pt-1 text-sm">
          <Headphones
            className="size-5 shrink-0 text-[#446986]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{t("payments.card.help")}</p>
            <p className="mt-0.5 text-xs text-slate-600">
              {t("payments.card.helpText")}
            </p>
          </div>
          <Button variant="outline" className="h-9">
            <a href="mailto:saleh.alsayari@focuscoltd.com">
              {t("payments.card.contactUs")}
            </a>
          </Button>
        </div>
      </div>
      {confirmedPayment && (
        <PaymentSuccessDialog
          receipt={confirmedPayment}
          summary={summary}
          onClose={() => setConfirmedPayment(null)}
        />
      )}
    </section>
  );
}
