"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

function Tabs({
  className,
  ...props
}) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props} />
  );
}

function TabsList({
  className,
  ...props
}) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "flex w-full overflow-x-auto gap-2 border-b border-gray-300",
        className
      )}
      {...props} />
  );
}

function TabsTrigger({
  className,
  ...props
}) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        " px-4 py-2 pb-2 text-base whitespace-nowrap z-1 font-medium text-sm transition-all",

        // inactive
        "data-[state=inactive]:text-muted-foreground",
        "data-[state=inactive]:hover:text-(--primary-red)",
        "data-[state=inactive]:hover:border-red-500",
        "data-[state=inactive]:hover:border-b-2",
        "data-[state=inactive]:cursor-pointer",

        // // active
        // "data-[state=active]:bg-background",
        "data-[state=active]:text-(--primary-red)",
        // "data-[state=active]:shadow",
        "data-[state=active]:border-b-2 data-[state=active]:border-red-500",

        className
      )}
      {...props} />
  );
}

function TabsContent({
  className,
  ...props
}) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props} />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
