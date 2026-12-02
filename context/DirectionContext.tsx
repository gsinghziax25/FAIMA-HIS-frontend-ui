"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface DirectionContextType {
  direction: "ltr" | "rtl";
  setDirection: (dir: "ltr" | "rtl") => void;
  toggleDirection: () => void;
}

const DirectionContext = createContext<DirectionContextType | undefined>(
  undefined
);

export function DirectionProvider({ children }) {
  const [direction, setDirectionState] = useState<"ltr" | "rtl">("ltr");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("direction");
    if (stored === "rtl" || stored === "ltr") {
      setDirectionState(stored);
    }
    setMounted(true);
  }, []);

  const setDirection = (dir: "ltr" | "rtl") => {
    localStorage.setItem("direction", dir);
    setDirectionState(dir);
  };

  const toggleDirection = () => {
    setDirection(direction === "ltr" ? "rtl" : "ltr");
  };

  if (!mounted) return null; // prevents SSR/Client mismatch

  return (
    <DirectionContext.Provider value={{ direction, toggleDirection, setDirection }}>
      {children}
    </DirectionContext.Provider>
  );
}

export const useDirection = () => {
  const ctx = useContext(DirectionContext);
  if (!ctx) throw new Error("useDirection must be used within DirectionProvider");
  return ctx;
};
