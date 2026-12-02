import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addMonths,
    subMonths,
    addDays,
    isSameDay,
    isSameMonth,
} from "date-fns";

export const getMonthDays = (monthDate) => {
    const start = startOfWeek(
        startOfMonth(monthDate),
        {
            weekStartsOn: 1,
        }
    );

    const end = endOfWeek(
        endOfMonth(monthDate),
        {
            weekStartsOn: 1,
        }
    );

    const days = [];
    let current = start;

    while (current <= end) {
        days.push(current);
        current = addDays(current, 1);
    }

    return days;
};

export const formatDisplayDate = (
    date,
    locale,
    showTime = false,
    displayFormat = "dd-MM-yyyy"
) => {
    if (!date) return "";

    return format(
        date,
        showTime
            ? `${displayFormat} HH:mm`
            : displayFormat,
        { locale }
    );
};

export const previousMonth = subMonths;
export const nextMonth = addMonths;

export const isSelectedDay = isSameDay;
export const isCurrentMonth = isSameMonth;