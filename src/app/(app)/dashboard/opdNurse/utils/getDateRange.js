const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
};

export const getDateRange = (filter) => {
  const today = new Date();

  switch (filter) {
    case "today":
      return {
        fromDate: formatDate(today),
        toDate: formatDate(today),
      };

    case "yesterday":
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      return {
        fromDate: formatDate(yesterday),
        toDate: formatDate(yesterday),
      };

    case "last7days":
      const last7 = new Date(today);
      last7.setDate(today.getDate() - 6);

      return {
        fromDate: formatDate(last7),
        toDate: formatDate(today),
      };

    case "last30days":
      const last30 = new Date(today);
      last30.setDate(today.getDate() - 29);

      return {
        fromDate: formatDate(last30),
        toDate: formatDate(today),
      };

    case "thisMonth":
      return {
        fromDate: formatDate(
          new Date(today.getFullYear(), today.getMonth(), 1)
        ),
        toDate: formatDate(today),
      };

    case "lastMonth":
      const firstDayLastMonth = new Date(
        today.getFullYear(),
        today.getMonth() - 1,
        1
      );

      const lastDayLastMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        0
      );

      return {
        fromDate: formatDate(firstDayLastMonth),
        toDate: formatDate(lastDayLastMonth),
      };

    default:
      return {
        fromDate: formatDate(today),
        toDate: formatDate(today),
      };
  }
};