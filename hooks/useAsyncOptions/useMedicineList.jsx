"use client";

import { useLazyGetMedicineListQuery } from "@/features/api/medicineApi";
import { useCallback } from "react";

export const useMedicineList = () => {
  const [triggerGetMedicines] = useLazyGetMedicineListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetMedicines({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetMedicines]
  );
};