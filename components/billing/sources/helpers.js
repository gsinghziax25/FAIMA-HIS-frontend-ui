// Small helpers shared by the charge sources.

// Lab / radiology unbilled lists are patient-wide (their endpoints take no visit
// filter), so when a BillingPanel is scoped to one OPD/ED visit the rows are
// narrowed here by their encounter source ({ sourceType, encounterId }).
export const matchesEncounter = (item, { opVisitId, edVisitId }) => {
  if (!opVisitId && !edVisitId) return true;
  const s = item?.source;
  if (!s?.encounterId) return false;
  if (opVisitId && s.sourceType === "OPD" && s.encounterId === opVisitId) return true;
  if (edVisitId && s.sourceType === "ED" && s.encounterId === edVisitId) return true;
  return false;
};
