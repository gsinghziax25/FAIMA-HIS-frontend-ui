"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cn } from "@/lib/utils"
import { useDirection } from "@/context/DirectionContext"

function Tabs({ className, ...props }) {
  const { direction } = useDirection();
  return (
    <TabsPrimitive.Root
      dir={direction}
      data-slot="tabs"
      className={cn("w-full", className)}
      {...props}
    />
  );
}

function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "flex w-full rounded-t-xl bg-[#152B40] overflow-hidden ",
        className
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        " px-6 py-4 text-sm font-medium transition-all overflow-hidden",

        // inactive
        "text-white ",

        // active
        "data-[state=active]:bg-white",
        "data-[state=active]:text-[#152B40]",

        className
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "border border-gray-200 rounded-b-xl bg-white p-6",
        className
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent }