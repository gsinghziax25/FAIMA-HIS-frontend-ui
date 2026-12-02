export function formatTime(timeStr) {
  if (!timeStr) return "-";

  const [hours, minutes] = timeStr.split(":");

  const date = new Date();
  date.setHours(hours);
  date.setMinutes(minutes);
  date.setSeconds(0);

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

