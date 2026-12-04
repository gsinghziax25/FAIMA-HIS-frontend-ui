import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"
import { showPermissionDenied } from "@/utils/alertServices";

// button.tsx (replace your existing variant definitions here)

const buttonVariants = cva(
  "inline-flex items-center  transform justify-center gap-2 whitespace-nowrap rounded text-sm font-medium transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-[#446986]  hover:shadow-lg text-white hover:bg-[#162B40] rounded-[7px] py-[14px] px-[16px] hover:scale-101 transition-all",
        outline:
          "border border-[#446986]  hover:shadow-lg text-[#446986] hover:bg-[#446986] hover:text-white rounded-[7px] py-[14px] px-[16px] hover:scale-101 transition-all",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90",
        ghost:
          "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        // If you want to keep shadcn default:
        default: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-[7px] py-[14px] px-[16px] hover:scale-101 transition-all",
        // 🔴 Filled Red Button
        danger: "bg-red-500 text-white hover:bg-red-600 hover:shadow-lg py-[14px] px-[16px] rounded-[7px] hover:scale-101 transition-all",

        // 🔴 Outlined Red Button
        dangerOutline:
          "border border-red-500 text-red-500 py-[14px] px-[16px] rounded-[7px] hover:scale-105 hover:shadow-lg transition-all",
        successOutline:
          "border border-green-500 text-green-500 py-[14px] px-[16px] rounded-[7px] hover:scale-105 hover:shadow-lg transition-all",
        inActive:
          " text-red-500 py-[14px] px-[16px] transition-all",
        active:
          " text-green-500 py-[14px] px-[16px] transition-all",
      },
      size: {
        default: "h-10 py-[14px] px-[16px] ",
        sm: "h-8 px-3",
        lg: "h-12 px-6",
        icon: "size-9",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
      fullWidth: false,
    },
  }
)


function Button({
  className = "",
  variant = "primary",
  size = "default",
  fullWidth = false,
  asChild = false,
  children = null,
  loading = false,
  icon = null,
  type = "button",
  disabled = false,
  onClick,
  // 🔐 Permission props (all allowed by default)
  permission = null, // "read" | "write" | "delete" | null (no check)
  canRead = true,
  canWrite = true,
  canDelete = true,
  ...props
}) {
  const Comp = asChild ? Slot : "button"
  const allowed = { read: canRead, write: canWrite, delete: canDelete };
  const denied = permission ? !allowed[permission] : false;

  const handleClick = (e) => {
    if (denied) {
      e.preventDefault();   // blocks form submit / Link navigation
      e.stopPropagation();
      showPermissionDenied(permission);
      return;
    }
    onClick?.(e);
  };

  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : type}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      aria-disabled={denied || disabled || undefined}
      data-permission-denied={denied || undefined}
      onClick={handleClick}
      className={cn(
        buttonVariants({ variant, size, fullWidth, className }),
        denied && "opacity-50 cursor-not-allowed hover:scale-100 hover:shadow-none",
        className
      )}
      {...props}
    >
      {icon ? <span className="text-lg">{icon}</span> : null}
      {children}
    </Comp>
  )
}


export { Button, buttonVariants }
