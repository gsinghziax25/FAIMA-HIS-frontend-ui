"use client";

import { useEffect, useState } from "react";
import { hsnToday, isHsnEffective } from "@/utils/inventoryHsnDates";

export const useEffectiveHsnOptions = (records) => {
  const [today, setToday] = useState(hsnToday);
  useEffect(() => {
    const refresh = () => setToday(hsnToday());
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (Array.isArray(records) ? records : [])
    .filter((record) => isHsnEffective(record, today))
    .map((record) => ({ label: record.hsnName, value: record.id }));
};
