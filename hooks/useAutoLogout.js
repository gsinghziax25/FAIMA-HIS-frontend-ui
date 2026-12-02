import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";

export default function useAutoLogout(
  inactiveDelay = 30 * 60 * 1000,
  countdownDelay = 2 * 60
) {
  const { logout } = useAuth();

  const [remainingTime, setRemainingTime] = useState(null);
  const [isWarning, setIsWarning] = useState(false);

  const inactiveTimer = useRef(null);
  const countdownTimer = useRef(null);

  const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];

  const clearTimers = () => {
    if (inactiveTimer.current) clearTimeout(inactiveTimer.current);
    if (countdownTimer.current) clearInterval(countdownTimer.current);
  };

  const startCountdown = () => {
    let secondsLeft = countdownDelay;

    setRemainingTime(secondsLeft);
    setIsWarning(true);

    countdownTimer.current = setInterval(() => {
      secondsLeft--;
      setRemainingTime(secondsLeft);

      if (secondsLeft <= 0) {
        clearTimers();
        logout();
      }
    }, 1000);
  };

  const resetTimer = () => {
    clearTimers();
    setIsWarning(false);
    setRemainingTime(null);

    // After 2 minutes with no activity → start countdown
    inactiveTimer.current = setTimeout(() => {
      startCountdown();
    }, inactiveDelay);
  };

  useEffect(() => {
    resetTimer();

    events.forEach((event) => window.addEventListener(event, resetTimer));

    return () => {
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      clearTimers();
    };
  }, []);

  return { remainingTime, isWarning };
}
