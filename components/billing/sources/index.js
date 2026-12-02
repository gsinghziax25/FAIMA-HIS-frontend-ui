import labSource from "./lab";
import radSource from "./rad";
import procSource from "./proc";
import feeSource from "./fee";

// Charge-source registry for the common BillingPanel. A new source (e.g. pharmacy,
// bed charges) is ONE new file here plus one line below. Each source exports:
//
//   key            'lab' | 'rad' | 'proc' | ...       (the BillingPanel `sources` prop)
//   invoice        { serviceName, serviceCode, invoiceTypeName, remarks, description, formatMissingKey? }
//   invoicePer     'run' | 'appointment'              (how invoices are split)
//   capabilities   { reprice, void }                  (row actions the panel offers)
//   successKey     i18n key (module "lab") for the success toast
//   useUnbilled(scope)   hook -> { items, refetch, isFetching }; scope = { patientId,
//                        opVisitId, edVisitId, contextIds, skip }. Items are
//                        { id, name, amount, price, billable, source, ... }
//   useActions()         hook -> { linkSubService(line, subServiceId), markBilled(entries) }
//   toLines(selected)    selected rows -> invoice lines (see useInvoiceGenerator)
//
// The list is a module constant, so the hooks below run in the same order on every
// render (rules of hooks hold even though they are called from a loop).
export const SOURCE_LIST = [labSource, radSource, procSource, feeSource];
export const SOURCES = Object.fromEntries(SOURCE_LIST.map((s) => [s.key, s]));
export const ALL_SOURCE_KEYS = SOURCE_LIST.map((s) => s.key);

// One unbilled feed per source; sources not listed in `activeKeys` are skipped
// (no request is made).
export function useSourceFeeds(scope, activeKeys) {
  const feeds = {};
  for (const source of SOURCE_LIST) {
    feeds[source.key] = source.useUnbilled({
      ...scope,
      skip: !scope.patientId || !activeKeys.includes(source.key),
    });
  }
  return feeds;
}

export function useSourceActions() {
  const actions = {};
  for (const source of SOURCE_LIST) {
    actions[source.key] = source.useActions();
  }
  return actions;
}
