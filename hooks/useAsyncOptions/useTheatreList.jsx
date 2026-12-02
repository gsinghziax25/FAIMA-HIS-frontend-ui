"use client";
import { useLazyGetTheatresQuery } from "@/features/api/otApi";
import { useCallback } from "react";

export const useTheatreList = () => {
  const [triggerGetTheatres] = useLazyGetTheatresQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetTheatres({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetTheatres]
  );
};
