// import React from "react";
// import { DayPicker } from "@daypicker/react";
// import "@daypicker/react/style.css";

// const DateRangeInput = React.memo(
//   ({ selected, onSelect, blockedDates, minDate, maxDate, disableWeekends }) => {
//     const disabledMatchers = [];

//     if (blockedDates) {
//       disabledMatchers.push(blockedDates);
//     }

//     if (disableWeekends) {
//       disabledMatchers.push({
//         dayOfWeek: [0, 6],
//       });
//     }

//     if (minDate) {
//       disabledMatchers.push({
//         before: minDate,
//       });
//     }

//     if (maxDate) {
//       disabledMatchers.push({
//         after: maxDate,
//       });
//     }

//     return (
//       <div className=" rounded-lg border bg-white p-3">
//         <DayPicker
//           mode="range"
//           selected={selected}
//           onSelect={onSelect}
//           disabled={disabledMatchers}
//           numberOfMonths={2}
//           pagedNavigation
//           showOutsideDays
//         />
//       </div>
//     );
//   }
// );

// export default DateRangeInput;




import React from "react";
import { DayPicker } from "@daypicker/react";
import "@daypicker/react/style.css";

const DateRangeInput = React.memo(function DateRangeInput({
  selected,
  onSelect,
  blockedDates,
  minDate,
  maxDate,
  disableWeekends,
}) {
  const disabledMatchers = [];

  if (blockedDates) {
    disabledMatchers.push(blockedDates);
  }

  if (disableWeekends) {
    disabledMatchers.push({
      dayOfWeek: [0, 6],
    });
  }

  if (minDate) {
    disabledMatchers.push({
      before: minDate,
    });
  }

  if (maxDate) {
    disabledMatchers.push({
      after: maxDate,
    });
  }

  return (
    <div className="rounded-lg border bg-white p-3">
      <DayPicker
        mode="range"
        selected={selected}
        onSelect={onSelect}
        disabled={disabledMatchers}
        numberOfMonths={2}
        pagedNavigation
        showOutsideDays
      />
    </div>
  );
});

export default DateRangeInput;
