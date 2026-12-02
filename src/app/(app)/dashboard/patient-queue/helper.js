// `t` is the `opd` module translator; without it the English "1h 5m" / "5 min" text is used.
export const formatWaitTime = (waitTime, t) => {
  if (!waitTime) return "-";

  const minutes = parseInt(waitTime.replace(/[^\d-]/g, ""), 10);

  if (isNaN(minutes)) return waitTime;

  const absMinutes = Math.abs(minutes);

  if (absMinutes >= 60) {
    const hours = Math.floor(absMinutes / 60);
    const mins = absMinutes % 60;

    if (t) {
      return mins > 0
        ? t("queue.wait.hoursMinutes", { hours, minutes: mins })
        : t("queue.wait.hours", { hours });
    }
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }

  return t ? t("queue.wait.minutes", { minutes: absMinutes }) : `${absMinutes} min`;
};