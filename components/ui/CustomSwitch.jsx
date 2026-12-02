"use client"
import * as Switch from "@radix-ui/react-switch";

const CustomSwitch = ({ checked, onChange, color = "#22c55e", className }) => {
  return (
    <Switch.Root
      checked={checked}
      onCheckedChange={onChange}
      className="relative w-11 h-6 rounded-full transition-colors outline-none cursor-pointer"
      style={{
        backgroundColor: checked ? color : "#e5e7eb",
      }}
    >
      <Switch.Thumb
        className={`block w-4 h-4 bg-white rounded-full shadow transition-transform ${className}`}
        style={{
          transform: checked ? "translateX(24px)" : "translateX(2px)",
        }}
      />
    </Switch.Root>
  );
};

export default CustomSwitch;