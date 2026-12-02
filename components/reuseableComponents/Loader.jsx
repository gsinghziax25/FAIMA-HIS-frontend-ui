// Loader.js
import React from "react";

const Loader = ({ height = "h-40" }) => {
  return (
    <div className={`flex items-center justify-center ${height}`}>
      <div className="flex justify-center gap-3">
        <div className="h-6 w-6 bg-blue-500 rounded-full animate-bounce"></div>
        <div className="h-6 w-6 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
        <div className="h-6 w-6 bg-purple-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
      </div>
    </div>
  );
};

export default Loader;
