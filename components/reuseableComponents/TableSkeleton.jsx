// components/reuseableComponents/TableSkeleton.jsx
import React from "react";

const TableSkeleton = ({ rows = 6, columns = 5, rowsPerPage=8 }) => {
  return (
    // <div className="w-full border border-gray-200 rounded-md overflow-hidden">
    //     {/* Header */}
    //     <div className="grid grid-cols-5 gap-4 bg-gray-100 p-4">
    //         {Array.from({ length: columns }).map((_, i) => (
    //             <div
    //                 key={i}
    //                 className="h-4 bg-gray-300 rounded animate-pulse"
    //             />
    //         ))}
    //     </div>

    //     {/* Rows */}
    //     {Array.from({ length: rows }).map((_, rowIndex) => (
    //         <div
    //             key={rowIndex}
    //             className="grid grid-cols-5 gap-4 p-4 border-t"
    //         >
    //             {Array.from({ length: columns }).map((_, colIndex) => (
    //                 <div
    //                     key={colIndex}
    //                     className="h-4 bg-gray-200 rounded animate-pulse"
    //                 />
    //             ))}
    //         </div>
    //     ))}
    // </div>
    <div className="p-4 space-y-3">
      {Array.from({ length: rowsPerPage }).map((_, i) => (
        <div key={i} className="h-10 rounded-md bg-gray-100 animate-pulse" />
      ))}
    </div>
  );
};

export default TableSkeleton;
