"use client";

import { useLazyGetNursesQuery } from "@/features/api/doctorApi";
import { useCallback } from "react";
import { PROVIDER_PAGE_SIZE, providerOptionsPage } from "./providerOptionsPage";

export const useNurseList = () => {
  const [triggerGetNurses] = useLazyGetNursesQuery();

  return useCallback(
    async (search, pageNumber = 1) => {
      const result = await triggerGetNurses(
        {
          SearchTerm: search?.trim() || "",
          PageNumber: pageNumber,
          PageSize: PROVIDER_PAGE_SIZE,
        },
        true
      ).unwrap();

      return providerOptionsPage(result, pageNumber);
    },
    [triggerGetNurses]
  );
};
