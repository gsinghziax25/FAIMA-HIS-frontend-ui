"use client";

import { useLazyGetCountryListQuery } from "@/features/api/geoApi";
import { useCallback } from "react";

export const useCountryList = () => {
  const [triggerGetCountryList] = useLazyGetCountryListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetCountryList({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data.filter((country) => country.isActive === true),
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetCountryList]
  );
};
