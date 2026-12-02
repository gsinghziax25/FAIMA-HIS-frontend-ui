import { useState } from "react";

export const useDatePicker = ({
  value,
  defaultValue,
  onChange
}) => {
  const isControlled = value !== undefined;

  const [internalDate, setInternalDate] =
    useState(defaultValue || null);

  const selectedDate = isControlled
    ? value
    : internalDate;

  const setDate = (date) => {
    if (!isControlled) {
      setInternalDate(date);
    }
  };

  return {
    selectedDate,
    setDate,
  };
};