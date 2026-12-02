"use client";
import { useLazyGetAllInventoryItemsQuery } from "@/features/api/inventoryApi";
import { useCallback } from "react";

export const useItemMasterList = () => {
  const [triggerGetItems] = useLazyGetAllInventoryItemsQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetItems({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetItems]
  );
};
