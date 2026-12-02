export const generatePagination = (
  currentPage,
  totalPages,
  siblingCount = 2
) => {
  if (!totalPages || totalPages <= 0) return [];

  const pages = new Set();

  pages.add(1);
  pages.add(totalPages);

  for (
    let i = currentPage - siblingCount;
    i <= currentPage + siblingCount;
    i++
  ) {
    if (i > 0 && i <= totalPages) {
      pages.add(i);
    }
  }

  const sortedPages = [...pages].sort((a, b) => a - b);

  const result = [];

  for (let i = 0; i < sortedPages.length; i++) {
    const current = sortedPages[i];
    const previous = sortedPages[i - 1];

    if (previous && current - previous > 1) {
      result.push("...");
    }

    result.push(current);
  }

  return result;
};