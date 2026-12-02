"use client";

import { useServiceMasterQuery, useServiceMasterPostMutation, useSubServicePostMutation, useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import {
  useInvoiceCreateMutation,
  useServiceCreateMutation,
  useInvoiceTypeQuery,
  useInvoiceFormatQuery,
  useVoucherTypeQuery,
  useLazyInvoiceServiceInfoQuery,
} from "@/features/api/invoiceApi";
import { useFinancialsQuery } from "@/features/api/financialApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useLazyPatientActiveCoverageQuery } from "@/features/api/patientCoverageApi";
import { useT } from "@/lib/i18n/useT";
import { asList } from "./billingShared";
import { SOURCES, useSourceActions } from "./sources";

// The ONE invoice-creation pipeline behind every "Generate invoice" button
// (laboratory, radiology, procedures + items used). It was extracted from the
// Lab Billing page and ProcedureBillingSection so a new screen / charge source does
// not re-implement it:
//
//   1. resolve invoice type + format (by department name), voucher type, financial year
//   2. find-or-create the department's chargemaster category (ServiceMaster) ONCE per run
//   3. ensure a SubServiceMaster row per orderable (test / study / procedure / item
//      `ITM-<itemId>`) and persist the link back onto its master, so it is provisioned once
//   4. create the Invoice (one per run, or one per appointment), then one InvoiceService
//      line per selected charge
//   5. re-read the invoice (CreateInvoiceServiceBySP only returns a boolean), match each
//      created line back to its charge by subServiceId, and mark the charge Billed
//
// Every chargemaster link is provisioned BEFORE any invoice exists, so a failure there
// cannot leave an empty invoice behind.
//
// Returns { ready, generate(sourceKey, chosenRows, onProgress?) }. `generate` resolves
// to { invoices: [{ invoiceId, appointmentId, lineCount }], unmatched } and throws an
// Error / RTK error on failure. Whatever succeeded before a failure is already Billed
// server-side, so callers always refetch in `finally`.
export function useInvoiceGenerator({ patientId, patientName, enabled = true }) {
  const t = useT("lab");

  const skip = !enabled || !patientId;
  const { data: serviceMasterResponse } = useServiceMasterQuery({ pageSize: 200 }, { skip });
  const { data: specialityResponse } = useSpecialityMasterQuery({ pageSize: 50 }, { skip });
  const { data: invoiceTypeResponse } = useInvoiceTypeQuery({ pageSize: 200 }, { skip });
  const { data: invoiceFormatResponse } = useInvoiceFormatQuery({ pageSize: 200 }, { skip });
  const { data: voucherTypeResponse } = useVoucherTypeQuery({ pageSize: 50 }, { skip });
  const { data: financialResponse } = useFinancialsQuery({}, { skip });

  const [serviceMasterPost] = useServiceMasterPostMutation();
  const [subServicePost] = useSubServicePostMutation();
  const [addInvoice] = useInvoiceCreateMutation();
  const [servicePost] = useServiceCreateMutation();
  const [fetchInvoiceInfo] = useLazyInvoiceServiceInfoQuery();
  const actions = useSourceActions();
  const [fetchActiveCoverage] = useLazyPatientActiveCoverageQuery();

  const generate = async (sourceKey, chosen) => {
    const source = SOURCES[sourceKey];
    if (!source || chosen.length === 0) return { invoices: [], unmatched: 0 };
    const cfg = source.invoice;
    const deptLabel = t(`labBilling.departments.${sourceKey}`);
    const act = actions[sourceKey];

    const invoiceType = asList(invoiceTypeResponse).find(
      (it) => it.invoiceTypeName === cfg.invoiceTypeName && it.isActive !== false
    );
    const invoiceFormat = asList(invoiceFormatResponse).find(
      (f) => f.invoiceTypeId === invoiceType?.id && f.isActive !== false
    );
    const voucherType = asList(voucherTypeResponse).find((v) => v.isActive !== false);
    const financial = asList(financialResponse).find((f) => f.isActive !== false);

    if (cfg.formatMissingKey && (!invoiceType?.id || !invoiceFormat?.id)) {
      throw new Error(t(cfg.formatMissingKey));
    }
    if (!invoiceType?.id || !invoiceFormat?.id || !voucherType?.id || !financial?.id) {
      throw new Error(t("labBilling.errors.configIncomplete", { dept: deptLabel }));
    }

    const lines = source.toLines(chosen);

    // Find-or-create the department's chargemaster category ONCE for this run -
    // resolving it per line would create a duplicate when several are billed before
    // the master list refetches.
    let service = asList(serviceMasterResponse).find((s) => s.serviceName === cfg.serviceName);
    const resolveService = async () => {
      if (service) return service;
      const speciality = asList(specialityResponse)[0];
      if (!speciality?.id) throw new Error(t("labBilling.errors.noSpeciality", { dept: deptLabel }));
      const res = await serviceMasterPost({
        payload: buildCreatePayload({
          specialityId: speciality.id,
          serviceCode: cfg.serviceCode,
          serviceName: cfg.serviceName,
          description: cfg.description,
          estimatedDurationMin: 0,
          isAppointmentRequired: false,
        }),
      }).unwrap();
      service = res?.data ?? res;
      return service;
    };

    // SubServiceMaster row per master (the chargemaster link), persisted back onto
    // the master so it is provisioned only once. Cached per master within this run so
    // two lines of the same master share one row.
    const subServiceByMaster = new Map();
    const ensureSubServiceId = async (line) => {
      if (line.subServiceId) return line.subServiceId;
      if (subServiceByMaster.has(line.masterKey)) return subServiceByMaster.get(line.masterKey);
      const svc = await resolveService();
      const res = await subServicePost({
        payload: buildCreatePayload({
          serviceId: svc.id,
          subServiceCode: line.subServiceCode,
          subServiceName: line.subServiceName,
          price: line.unitPrice,
          estimatedDurationMin: 0,
          isBookable: false,
        }),
      }).unwrap();
      const created = res?.data ?? res;
      await act.linkSubService(line, created.id);
      subServiceByMaster.set(line.masterKey, created.id);
      return created.id;
    };

    const subServiceIds = new Map();
    for (const line of lines) subServiceIds.set(line.id, await ensureSubServiceId(line));

    // Split into invoices: one per run, or one per OPD visit (appointment) so each
    // invoice links to the visit it was earned in.
    const groups = new Map();
    lines.forEach((line) => {
      const key = source.invoicePer === "appointment" ? line.appointmentId || "none" : "all";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(line);
    });

    // Payer hand-off: a patient with a currently valid primary coverage is billed to that payer
    // (PayerType 1 insurance / 2 corporate / 3 government); any failure keeps the self-pay default.
    let payerType = 0;
    let payerName = patientName || "";
    try {
      const cov = await fetchActiveCoverage(patientId, true).unwrap();
      const primary = cov?.data?.primary;
      if (primary?.payerName) {
        payerType = cov.data.invoicePayerType || 1;
        payerName = primary.payerName;
      }
    } catch {
      /* keep self-pay */
    }

    const invoices = [];
    let unmatched = 0;
    for (const [groupKey, group] of groups) {
      const appointmentId = groupKey !== "all" && groupKey !== "none" ? groupKey : null;
      const groupTotal = group.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
      const invoicePayload = buildCreatePayload({
        invoiceDate: new Date().toISOString(),
        patientId,
        ...(appointmentId ? { appointmentId } : {}),
        totalServiceValue: groupTotal,
        totalInvoiceValue: groupTotal,
        remarks: cfg.remarks,
        payerType,
        payerName,
        financialId: financial.id,
        invoiceTypeId: invoiceType.id,
        invoiceFormatId: invoiceFormat.id,
        status: 0,
        voucherTypeId: voucherType.id,
        totalDiscountValue: 0,
        totalTaxableValue: groupTotal,
        totalTaxValue: 0,
      });
      const invoiceRes = await addInvoice({ payload: invoicePayload }).unwrap();
      const invoiceId = (invoiceRes?.data ?? invoiceRes)?.id;
      if (!invoiceId) throw new Error(t("labBilling.errors.noInvoiceId"));
      invoices.push({ invoiceId, appointmentId, lineCount: group.length });

      for (const line of group) {
        const amount = Number(line.amount) || 0;
        await servicePost([
          {
            subServiceId: subServiceIds.get(line.id),
            quantity: Number(line.quantity) || 1,
            serviceAmount: Number(line.unitPrice) || 0,
            totalInvoiceServiceValue: amount,
            totalValue: amount,
            discountAmount: 0,
            commissionAmount: 0,
            taxAmount: 0,
            invoiceServiceTaxableValue: amount,
            remarks: line.remarks,
            voucherTypeId: voucherType.id,
            invoiceId,
          },
        ]).unwrap();
      }

      // CreateInvoiceServiceBySP only returns a boolean, not the created rows -
      // re-fetch the invoice to read back each line's real Id, matched to the line
      // that created it via subServiceId (each consumed at most once, in case two
      // lines share the same chargemaster row).
      const infoRes = await fetchInvoiceInfo({ id: invoiceId }).unwrap();
      const services = (infoRes?.data ?? infoRes)?.services ?? [];
      const usedServiceIds = new Set();
      const entries = [];
      for (const line of group) {
        const match = services.find(
          (s) => s.invoiceSubServiceId === subServiceIds.get(line.id) && !usedServiceIds.has(s.id)
        );
        if (!match) {
          unmatched++;
          continue;
        }
        usedServiceIds.add(match.id);
        entries.push({ line, invoiceId, invoiceServiceId: match.id });
      }
      await act.markBilled(entries);
    }

    return { invoices, unmatched };
  };

  return { generate };
}
