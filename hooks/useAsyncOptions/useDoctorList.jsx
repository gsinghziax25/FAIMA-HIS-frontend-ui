
"use client";

import { useLazyGetDoctorsQuery } from "@/features/api/doctorApi";
import { useCallback } from "react";
import { PROVIDER_PAGE_SIZE, providerOptionsPage } from "./providerOptionsPage";

export const useDoctorList = () => {
  const [triggerGetDoctors] = useLazyGetDoctorsQuery();

  return useCallback(
    async (search, pageNumber = 1) => {
      const result = await triggerGetDoctors(
        {
          SearchTerm: search?.trim() || "",
          PageNumber: pageNumber,
          PageSize: PROVIDER_PAGE_SIZE,
          IsActive: true,
        },
        true
      ).unwrap();

      return providerOptionsPage(result, pageNumber);
    },
    [triggerGetDoctors]
  );
};
