export const isDateDisabled = (
  date,
  minDate,
  maxDate
) => {
  if (minDate && date < minDate) {
    return true;
  }

  if (maxDate && date > maxDate) {
    return true;
  }

  return false;
};