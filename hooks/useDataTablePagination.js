import { useState, useCallback, useEffect, useRef } from "react";

/**
 * A reusable hook to manage search and pagination state for DataTable components.
 *
 * @param {Object} initialState Optional initial pagination state overrides
 * @returns {Object} { searchPagination, setSearchPagination, getPaginationProps }
 */
export function useDataTablePagination(initialState = {}, debounceMs = 500) {
  const [searchPagination, setSearchPagination] = useState({
    pageNumber: 1,
    pageSize: 10,
    searchTerm: "",
    fromDate: "",
    toDate: "",
    ...initialState,
  });
  const searchDebounceRef = useRef(null);

  const handleSearchChange = useCallback(
    (searchTerm) => {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = setTimeout(() => {
        setSearchPagination((prev) => ({
          ...prev,
          pageNumber: 1,
          searchTerm: searchTerm.trim(),
        }));
      }, debounceMs);
    },
    [debounceMs]
  );

  useEffect(() => () => clearTimeout(searchDebounceRef.current), []);

  const getPaginationProps = useCallback(
    (apiResponse) => ({
      pageNumber: searchPagination.pageNumber,
      pageSize: searchPagination.pageSize,
      totalRecords: apiResponse?.totalRecords || apiResponse?.total || 0,
      totalPages:
        apiResponse?.totalPages ||
        apiResponse?.total_pages ||
        Math.ceil(
          (apiResponse?.totalRecords || apiResponse?.total || 0) /
            searchPagination.pageSize
        ),
      hasPreviousPage: searchPagination.pageNumber > 1,
      hasNextPage:
        searchPagination.pageNumber <
        (apiResponse?.totalPages ||
          apiResponse?.total_pages ||
          Math.ceil(
            (apiResponse?.totalRecords || apiResponse?.total || 0) /
              searchPagination.pageSize
          )),
      onPageChange: (pageNumber) => {
        setSearchPagination((prev) => ({
          ...prev,
          pageNumber,
        }));
      },
      onPageSizeChange: (pageSize) => {
        setSearchPagination((prev) => ({
          ...prev,
          pageSize: Number(pageSize),
          pageNumber: 1,
        }));
      },
    }),
    [searchPagination]
  );

  return {
    searchPagination,
    setSearchPagination,
    handleSearchChange,
    getPaginationProps,
  };
}
