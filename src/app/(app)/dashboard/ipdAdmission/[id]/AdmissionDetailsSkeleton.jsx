import React from "react";

const Skeleton = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded bg-gray-200 ${className}`}
  />
);

const SkeletonCard = ({
  titleWidth = "w-32",
  className = "",
  children,
}) => {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-gray-200 bg-white ${className}`}
    >
      {/* Card Header */}
      <div className="flex h-11 items-center gap-2 border-b border-gray-200 bg-gray-50 px-4">
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className={`h-3 ${titleWidth}`} />
      </div>

      {/* Card Content */}
      <div className="p-4">{children}</div>
    </div>
  );
};

const FieldSkeleton = ({ className = "" }) => (
  <div className={className}>
    <Skeleton className="mb-2 h-2.5 w-24" />
    <Skeleton className="h-3.5 w-32" />
  </div>
);

const ThreeColumnFields = () => (
  <div className="grid grid-cols-3">
    <div className="pe-4">
      <FieldSkeleton />
    </div>

    <div className="border-s border-gray-200 px-4">
      <FieldSkeleton />
    </div>

    <div className="border-s border-gray-200 ps-4">
      <FieldSkeleton />
    </div>
  </div>
);

const AdmissionOverviewSkeleton = () => (
  <SkeletonCard
    titleWidth="w-36"
    className="col-span-12 lg:col-span-5"
  >
    <div className="space-y-5">
      <ThreeColumnFields />
      <div className="border-t border-gray-200" />
      <ThreeColumnFields />
      <div className="border-t border-gray-200" />
      <ThreeColumnFields />
    </div>
  </SkeletonCard>
);

const BedLocationSkeleton = () => (
  <SkeletonCard
    titleWidth="w-24"
    className="col-span-12 lg:col-span-2"
  >
    <div className="space-y-5">
      <FieldSkeleton />

      <div className="border-t border-gray-200" />

      <FieldSkeleton />

      <div className="border-t border-gray-200" />

      <FieldSkeleton />
    </div>
  </SkeletonCard>
);

const CareTeamSkeleton = () => (
  <SkeletonCard
    titleWidth="w-24"
    className="col-span-12 lg:col-span-2"
  >
    <div className="space-y-5">
      <FieldSkeleton />

      <div className="border-t border-gray-200" />

      <FieldSkeleton />

      <div className="border-t border-gray-200" />

      <FieldSkeleton />
    </div>
  </SkeletonCard>
);

const PatientSummarySkeleton = () => (
  <SkeletonCard
    titleWidth="w-28"
    className="col-span-12 lg:col-span-3"
  >
    <div className="flex gap-3">
      <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />

      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-2.5 w-32" />
        <Skeleton className="h-2.5 w-24" />
      </div>
    </div>

    <div className="mt-5 space-y-3">
      <div className="flex justify-between">
        <Skeleton className="h-2.5 w-10" />
        <Skeleton className="h-2.5 w-20" />
      </div>

      <div className="flex justify-between">
        <Skeleton className="h-2.5 w-12" />
        <Skeleton className="h-2.5 w-24" />
      </div>

      <Skeleton className="mt-4 h-3 w-28" />
    </div>
  </SkeletonCard>
);

const ClinicalInformationSkeleton = () => (
  <SkeletonCard
    titleWidth="w-32"
    className="col-span-12 lg:col-span-5"
  >
    <div className="space-y-5">
      {/* Diagnosis */}
      <div>
        <Skeleton className="mb-2 h-2.5 w-32" />

        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="mt-2 h-3.5 w-3/5" />
      </div>

      <div className="border-t border-gray-200" />

      <ThreeColumnFields />

      <div className="border-t border-gray-200" />

      <ThreeColumnFields />

      <div className="border-t border-gray-200" />

      <ThreeColumnFields />
    </div>
  </SkeletonCard>
);

const DischargeStatusSkeleton = () => (
  <SkeletonCard
    titleWidth="w-28"
    className="col-span-12 lg:col-span-4"
  >
    <div className="space-y-5">
      {/* Status */}
      <Skeleton className="h-9 w-full rounded-lg" />

      {/* Dates */}
      <div className="grid grid-cols-3 gap-4">
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
      </div>

      {/* Checklist */}
      <div className="rounded-lg bg-gray-50 p-4">
        <Skeleton className="mb-4 h-3 w-32" />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-2.5 w-28" />
            </div>

            <Skeleton className="h-2.5 w-20" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-2.5 w-28" />
            </div>

            <Skeleton className="h-2.5 w-20" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-2.5 w-28" />
            </div>

            <Skeleton className="h-2.5 w-20" />
          </div>
        </div>
      </div>

      {/* Button */}
      <Skeleton className="h-9 w-full rounded-md" />
    </div>
  </SkeletonCard>
);

const CurrentStatusSkeleton = () => (
  <SkeletonCard
    titleWidth="w-28"
    className="col-span-12 lg:col-span-3"
  >
    <div className="space-y-3">
      <Skeleton className="h-3.5 w-28" />
      <Skeleton className="h-2.5 w-40" />
    </div>
  </SkeletonCard>
);

const QuickActionsSkeleton = () => (
  <SkeletonCard
    titleWidth="w-24"
    className="col-span-12 lg:col-span-3"
  >
    <div className="space-y-2">
      <Skeleton className="h-9 w-full rounded-md" />
      <Skeleton className="h-9 w-full rounded-md" />
      <Skeleton className="h-9 w-full rounded-md" />
      <Skeleton className="h-9 w-full rounded-md" />
      <Skeleton className="h-9 w-full rounded-md" />
    </div>
  </SkeletonCard>
);

const RecentDocumentsSkeleton = () => (
  <SkeletonCard
    titleWidth="w-32"
    className="col-span-12 lg:col-span-3"
  >
    <Skeleton className="h-3 w-36" />
  </SkeletonCard>
);

const AdditionalInformationSkeleton = () => (
  <SkeletonCard
    titleWidth="w-36"
    className="col-span-12 lg:col-span-5"
  >
    <div className="space-y-5">
      <ThreeColumnFields />

      <div className="border-t border-gray-200" />

      <ThreeColumnFields />
    </div>
  </SkeletonCard>
);

const AdmissionDetailsSkeleton = () => {
  return (
    <div className="grid grid-cols-12 gap-3">
      {/* Row 1 */}
      <AdmissionOverviewSkeleton />
      <BedLocationSkeleton />
      <CareTeamSkeleton />
      <PatientSummarySkeleton />

      {/* Row 2 */}
      <ClinicalInformationSkeleton />
      <DischargeStatusSkeleton />
      <CurrentStatusSkeleton />

      {/* Row 3 */}
      <AdditionalInformationSkeleton />
      <QuickActionsSkeleton />
      <RecentDocumentsSkeleton />
    </div>
  );
};

export default AdmissionDetailsSkeleton;
