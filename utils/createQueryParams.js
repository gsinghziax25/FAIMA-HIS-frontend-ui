export const createQueryParams = ({
  pageNumber = 1,
  pageSize = 10,
  search = "",
  ...rest
} = {}) => {
  const params = new URLSearchParams({
    PageNumber: String(pageNumber),
    PageSize: String(pageSize),
  });

  if (search?.trim()) {
    params.set("SearchTerm", search.trim());
  }

  Object.entries(rest).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return;
      params.set(key, trimmed);
    } else {
      params.set(key, String(value));
    }
  });

  return params.toString();
};