"use client";

// "Search / Identify": look the person up BEFORE registering, so a returning patient is opened instead of
// duplicated. Searches by name (English or Arabic), MRN, mobile or ID number (same rules as the patient list).
// Props: { onOpen(patient) }  - called when the user picks an existing record.

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import useDebounce from "@/hooks/useDebounce";
import { useLazyGetPatientsQuery } from "@/features/api/patientApi";

export default function IdentifySearch({ onOpen }) {
  const t = useT("patient");
  const [term, setTerm] = useState("");
  const debounced = useDebounce(term, 400);
  const [fetchPatients, { isFetching }] = useLazyGetPatientsQuery();
  const [rows, setRows] = useState(null);

  useEffect(() => {
    const q = debounced.trim();
    if (q.length < 3) {
      setRows(null);
      return;
    }
    let cancelled = false;
    fetchPatients({ search: q, pageNumber: 1, pageSize: 5 })
      .unwrap()
      .then((res) => !cancelled && setRows(res?.data || []))
      .catch(() => !cancelled && setRows([]));
    return () => {
      cancelled = true;
    };
  }, [debounced, fetchPatients]);

  return (
    <section className="mb-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <h3 className="text-sm font-semibold text-gray-800">{t("registration.identify.title")}</h3>
      <p className="mb-2 text-xs text-gray-500">{t("registration.identify.hint")}</p>
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={t("registration.identify.placeholder")}
          className="w-full rounded-lg border border-gray-300 bg-white py-2 ps-9 pe-3 text-sm outline-none focus:ring-1 focus:ring-primary"
          autoComplete="off"
        />
      </div>

      {isFetching && <p className="mt-2 text-xs text-gray-500">{t("registration.identify.searching")}</p>}

      {!isFetching && rows && rows.length === 0 && (
        <p className="mt-2 text-sm text-green-700">{t("registration.identify.noMatch")}</p>
      )}

      {!isFetching && rows && rows.length > 0 && (
        <ul className="mt-2 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
          {rows.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium text-gray-900">
                  {[p.patientName, p.patientMiddleName, p.patientLastName].filter(Boolean).join(" ")}
                </p>
                <p className="text-xs text-gray-500">
                  <bdi>{p.mrnNumber}</bdi>
                  {p.dob ? <> · <bdi>{String(p.dob).split("T")[0]}</bdi></> : null}
                  {p.contactNumber ? <> · <bdi>{p.contactNumber}</bdi></> : null}
                  {p.nationalIdOrPassport ? <> · <bdi>{p.nationalIdOrPassport}</bdi></> : null}
                </p>
              </div>
              <button type="button" className="shrink-0 text-xs text-primary underline" onClick={() => onOpen?.(p)}>
                {t("registration.identify.open")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
