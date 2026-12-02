export const SidebarMenuSkeleton = () => {
  return (
    <div className="px-3 space-y-3 animate-pulse">
      {/* Main Menu Items */}
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="space-y-2">
          {/* Parent Menu */}
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="h-5 w-5 rounded-md bg-gray-200" />
            <div className="h-4 flex-1 rounded bg-gray-200" />
            <div className="h-3 w-3 rounded bg-gray-200" />
          </div>

          {/* Child Menus */}
          {index === 1 || index === 4 ? (
            <div className="ml-8 space-y-2">
              <div className="h-3 w-3/4 rounded bg-gray-100" />
              <div className="h-3 w-2/3 rounded bg-gray-100" />
              <div className="h-3 w-1/2 rounded bg-gray-100" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
};