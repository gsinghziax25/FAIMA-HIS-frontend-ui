// A panel ordered as one (e.g. CBC) shares ONE specimen, so lab worklists show its components as a
// single row. Rows without a panelTestId pass through untouched. `keyOf(row)` decides what counts
// as the same panel instance (order + panel, plus the sample code where the list is per specimen);
// `label(row)` builds the grouped row's test name (row.componentNames holds every component name).
export function groupPanelRows(rows, { keyOf, label }) {
  const out = [];
  const groups = new Map();
  rows.forEach((row) => {
    if (!row.panelTestId) {
      out.push(row);
      return;
    }
    const key = keyOf(row);
    const group = groups.get(key);
    if (group) {
      group.componentNames.push(row.testName);
    } else {
      const grouped = { ...row, isPanel: true, componentNames: [row.testName] };
      groups.set(key, grouped);
      out.push(grouped);
    }
  });
  return out.map((row) => (row.isPanel ? { ...row, testName: label(row) } : row));
}
