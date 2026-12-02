import React from "react";

const TimeRangeInput = React.memo(
  function TimeRangeInput({
    fromTime,
    toTime,
    onFromTimeChange,
    onToTimeChange,
    disabled,
  }) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium">
            From Time
          </label>

          <input
            type="time"
            value={fromTime}
            disabled={disabled}
            onChange={(e) =>
              onFromTimeChange?.(e.target.value)
            }
            className="w-full rounded-md border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            To Time
          </label>

          <input
            type="time"
            value={toTime}
            disabled={disabled}
            onChange={(e) =>
              onToTimeChange?.(e.target.value)
            }
            className="w-full rounded-md border px-3 py-2"
          />
        </div>
      </div>
    );
  }
);

export default TimeRangeInput;