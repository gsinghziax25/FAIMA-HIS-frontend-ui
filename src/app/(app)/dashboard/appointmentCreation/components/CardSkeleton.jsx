export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
      <div className="flex items-start gap-3 p-5 pb-4">
        <div className="w-11 h-11 rounded-full bg-gray-200 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
      <div className="px-5 pb-5 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-full" />
        <div className="h-3 bg-gray-200 rounded w-2/3" />
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center gap-6">
          <div className="space-y-1.5">
            <div className="h-2.5 bg-gray-200 rounded w-10" />
            <div className="h-3.5 bg-gray-200 rounded w-14" />
          </div>
          <div className="space-y-1.5">
            <div className="h-2.5 bg-gray-200 rounded w-14" />
            <div className="h-3.5 bg-gray-200 rounded w-10" />
          </div>
        </div>
        <div className="h-9 w-20 bg-gray-200 rounded-lg" />
      </div>
    </div>
  );
}
