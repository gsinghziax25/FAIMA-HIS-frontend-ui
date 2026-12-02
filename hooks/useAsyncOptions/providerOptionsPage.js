export const PROVIDER_PAGE_SIZE = 20;

export function providerOptionsPage(response, pageNumber) {
  const rows = Array.isArray(response) ? response : response?.data;
  const options = Array.isArray(rows) ? rows : [];
  const totalRecords = response?.totalRecords ?? response?.total;
  const totalPages = response?.totalPages ?? response?.total_pages ??
    (totalRecords == null ? undefined : Math.ceil(totalRecords / PROVIDER_PAGE_SIZE));

  return {
    options,
    hasMore: response?.hasNextPage ??
      (totalPages == null ? options.length === PROVIDER_PAGE_SIZE : pageNumber < totalPages),
  };
}
