"use client";
/**
 * fieldRegistry.js
 *
 * Central registry mapping a filter field "type" to a render function.
 * To add a new field type (MultiSelect, Checkbox Group, Autocomplete,
 * Number Input, Switch, etc.) just register it here — no changes needed
 * inside FilterDialog itself.
 *
 * Each renderer receives:
 *   field   -> the field config object the parent declared
 *   value   -> current value for this field (from internal draft state)
 *   onChange-> (newValue) => void  — call this to update the draft state
 */

import React from "react";
import CustomSelect from "../formbuilder/CustomSelect";
import { Input } from "../ui/input";
import DatePicker from "../DatePicker";
import DateTimeRangePicker from "../DateTimeRangePicker";
import Select from "../ui/Select";
// import Input from "../Input";
// import CustomSelect from "../CustomSelect";
// import DatePicker from "../DatePicker/DatePicker";
// import DateRangePicker from "../DateRangePicker/DateRangePicker"; 

/* ---------------------------------- text ---------------------------------- */
const renderText = (field, value, onChange) => (
  <Input
    name={field.name}
    placeholder={field.placeholder}
    value={value ?? ""}
    onChange={(e) => onChange(e.target.value)}
    {...field.componentProps}
  />
);

/* --------------------------------- select ---------------------------------- */
const renderSelect = (field, value, onChange) => (
  <Select
    name={field.name}
    placeholder={field.placeholder}
    options={field.options || []}
    value={value ?? ""}
    onChange={(val) => onChange(val)}
    isMulti={field.isMulti}
    {...field.componentProps}
  />
);

/* ---------------------------------- date ------------------------------------ */
const renderDate = (field, value, onChange) => (
  <DatePicker
    placeholder={field.placeholder}
    value={value ? new Date(value) : null}
    minDate={field.minDate}
    maxDate={field.maxDate}
    showTime={field.showTime}
    onChange={(e) => onChange(e?.target?.value ?? "")}
    {...field.componentProps}
  />
);

/* ------------------------------- date-range ---------------------------------- */
const renderDateRange = (field, value, onChange) => (
  <DateTimeRangePicker
    value={value || { from: null, to: null }}
    onChange={(range) => onChange(range)}
    showTime={field.showTime}
    showPresets={field.showPresets}
    blockedDates={field.blockedDates}
    disabledDates={field.disabledDates}
    minDate={field.minDate}
    maxDate={field.maxDate}
    disableWeekends={field.disableWeekends}
    placeholder={field.placeholder}
    {...field.componentProps}
  />
);

/* ---------------------------------- radio ------------------------------------ */
const renderRadio = (field, value, onChange) => (
  <div className="flex flex-wrap gap-4">
    {(field.options || []).map((opt) => {
      const checked = value === opt.value;
      return (
        <label
          key={String(opt.value)}
          className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none"
        >
          <input
            type="radio"
            name={field.name}
            checked={checked}
            onChange={() => onChange(opt.value)}
            className="accent-red-600 w-4 h-4 cursor-pointer"
          />
          {opt.label}
        </label>
      );
    })}
  </div>
);

/**
 * The registry itself. Exported so consumers can extend it at app
 * bootstrap time, e.g.:
 *
 *   import { fieldRegistry } from "./fieldRegistry";
 *   fieldRegistry.register("switch", (field, value, onChange) => (...));
 */
const registry = {
  text: renderText,
  select: renderSelect,
  date: renderDate,
  "date-range": renderDateRange,
  radio: renderRadio,
};

export const fieldRegistry = {
  render(field, value, onChange) {
    const renderer = registry[field.type];
    if (!renderer) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[FilterDialog] No renderer registered for field type "${field.type}". Skipping field "${field.name}".`
        );
      }
      return null;
    }
    return renderer(field, value, onChange);
  },
  register(type, renderFn) {
    registry[type] = renderFn;
  },
  has(type) {
    return Boolean(registry[type]);
  },
};

export default fieldRegistry;