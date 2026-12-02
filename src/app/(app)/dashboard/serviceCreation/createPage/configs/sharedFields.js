import { tService } from "./sharedFormatters";

// The exported option arrays keep their shape ({ label, value }); the labels are getters that
// resolve through the `service` dictionary when read, so existing consumers need no changes and
// pick up the active language on every render. Stored values stay English / numeric.
const option = (key, defaultValue, value) => ({
  get label() {
    return tService(`serviceCreationB.options.${key}`, { defaultValue });
  },
  value,
});

const dayOption = (key, defaultValue, value) => ({
  get label() {
    return tService(`serviceCreationB.days.${key}`, { defaultValue });
  },
  value,
});

export const DISCOUNT_TYPE_OPTIONS = [
  option("percentage", "Percentage", "percentage"),
  option("fixed", "Fixed", "fixed"),
];

// i changed reverse because logic is mapped reverse
export const COMMISSION_TYPE_OPTIONS = [
  option("percentage", "Percentage", "fixed"),
  option("fixed", "Fixed", "percentage"),
];

export const IS_MANDATORY_OPTIONS = [
  option("yes", "Yes", "yes"),
  option("no", "No", "no"),
];

export const IS_ACTIVE_OPTIONS = [
  option("yes", "Yes", "yes"),
  option("no", "No", "no"),
];

export const DAY_OF_WEEK_OPTIONS = [
  dayOption("sunday", "Sunday", 0),
  dayOption("monday", "Monday", 1),
  dayOption("tuesday", "Tuesday", 2),
  dayOption("wednesday", "Wednesday", 3),
  dayOption("thursday", "Thursday", 4),
  dayOption("friday", "Friday", 5),
  dayOption("saturday", "Saturday", 6),
];
