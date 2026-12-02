"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

function ButtonTabs({ className, ...props }) {
  return (
    <TabsPrimitive.Root
      data-slot="button-tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function ButtonTabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      data-slot="button-tabs-list"
      className={cn(
        // fit content, never wider than the parent (scrolls on small screens)
        "inline-flex w-fit max-w-full overflow-x-auto",
        "rounded-lg border border-gray-200 bg-white p-0.5 gap-0.5",
        className
      )}
      {...props}
    />
  );
}

function ButtonTabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="button-tabs-trigger"
      className={cn(
        "px-4 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
        "border border-gray-200 cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300",
        "disabled:pointer-events-none disabled:opacity-50",
        // inactive
        "data-[state=inactive]:bg-white data-[state=inactive]:text-[#33475b]",
        "data-[state=inactive]:hover:bg-gray-50",
        // active
        "data-[state=active]:bg-(--primary-red) data-[state=active]:border-(--primary-red)",
        "data-[state=active]:text-white data-[state=active]:shadow-sm",
        className
      )}
      {...props}
    />
  );
}

function ButtonTabsContent({ className, ...props }) {
  return (
    <TabsPrimitive.Content
      data-slot="button-tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { ButtonTabs, ButtonTabsList, ButtonTabsTrigger, ButtonTabsContent };