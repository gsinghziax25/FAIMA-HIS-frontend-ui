"use client";

import { useLazyGetUsersListQuery } from "@/features/api/authApi";
import { useCallback } from "react";

export const useUserList = () => {
  const [triggerGetUsers] = useLazyGetUsersListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetUsers({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetUsers]
  );
};