import React from "react";

const DateInput = React.forwardRef(
  ({ value, placeholder, onClick }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        className="dp-input text-gray-700 rounded-lg border px-8 py-1.5 min-w-55 border-gray-400 cursor-pointer w-full"
        onClick={onClick}
        aria-haspopup="dialog"
      >
        {value || placeholder}
      </button>
    );
  }
);

DateInput.displayName = "DateInput";

export default DateInput;