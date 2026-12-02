"use client";
import { useLazyGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { useCallback } from "react";

// OPD_DiagnosisMaster has no server-side search/pagination — fetch the (RTK-cached) full
// list once and filter/paginate client-side so it still fits the asyncSelect
// {options, hasMore} contract every other picker in this module uses.
const PAGE_SIZE = 20;

export const useDiagnosisMasterList = () => {
  const [triggerGetDiagnoses] = useLazyGetDiagnosisMasterQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetDiagnoses().unwrap();
      const all = result?.data ?? [];
      const term = (search || "").toLowerCase().trim();
      const filtered = term
        ? all.filter(
            (d) =>
              d.name?.toLowerCase().includes(term) ||
              d.icdCode?.toLowerCase().includes(term)
          )
        : all;

      const start = (page - 1) * PAGE_SIZE;
      const options = filtered.slice(start, start + PAGE_SIZE);
      return { options, hasMore: start + PAGE_SIZE < filtered.length };
    },
    [triggerGetDiagnoses]
  );
};
