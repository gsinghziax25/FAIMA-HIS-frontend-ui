import React from "react";

export const SkeletonLine = ({ w = "w-24", h = "h-4" }) => (
  <div className={`${w} ${h} animate-pulse rounded bg-slate-200`} />
);

export const SkeletonCircle = ({ size = "size-28" }) => (
  <div className={`${size} animate-pulse rounded-full bg-slate-200`} />
);

// Mirrors the shape of one InfoField (label + value) while loading.
export const SkeletonField = () => (
  <div className="space-y-2">
    <SkeletonLine w="w-20" h="h-3" />
    <SkeletonLine w="w-32" h="h-4" />
  </div>
);

export const SkeletonCard = ({ fields = 4 }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <SkeletonLine w="w-40" h="h-5" />
    <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: fields }).map((_, i) => (
        <SkeletonField key={i} />
      ))}
    </div>
  </div>
);

export const SkeletonSidebar = () => (
  <div className="rounded-xl border border-slate-200 bg-white p-6">
    <div className="flex flex-col items-center gap-3">
      <SkeletonCircle />
      <SkeletonLine w="w-28" h="h-5" />
      <SkeletonLine w="w-20" h="h-3" />
    </div>
    <div className="mt-6 space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonLine key={i} w="w-full" h="h-4" />
      ))}
    </div>
  </div>
);