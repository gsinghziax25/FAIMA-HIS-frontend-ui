"use client";

import { useLazyRolesQuery } from "@/features/api/rolesApi";
import { useCallback } from "react";

export const useRoleList = (filterRole) => {
  const [triggerGetRoles] = useLazyRolesQuery();

  return useCallback(
    async (SearchTerm, page) => {
      const result = await triggerGetRoles({
        SearchTerm,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();
      const roles = Array.isArray(result) ? result : result?.data ?? [];
      const pageNumber = result?.pageNumber ?? page;
      const totalPages = result?.totalPages;

      return {
        options: filterRole ? roles.filter(filterRole) : roles,
        hasMore:
          result?.hasNextPage ??
          (totalPages !== undefined
            ? pageNumber < totalPages
            : roles.length === 20),
      };
    },
    [filterRole, triggerGetRoles]
  );
};
