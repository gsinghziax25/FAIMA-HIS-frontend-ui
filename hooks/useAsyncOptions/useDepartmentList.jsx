"use client";

import { useLazyGetDepartmentsListQuery } from "@/features/api/departmentApi";
import { useCallback } from "react";

export const useDepartmentList = () => {
  const [triggerGetDepartments] = useLazyGetDepartmentsListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetDepartments({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetDepartments]
  );
};