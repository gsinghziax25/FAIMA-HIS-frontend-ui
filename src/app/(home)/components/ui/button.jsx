import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",

        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",

        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",

        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",

        ghost:
          "hover:bg-accent hover:text-accent-foreground",

        link:
          "text-primary underline-offset-4 hover:underline",

        hero:
          "bg-[image:var(--gradient-brand)] text-primary-foreground shadow-glow hover:brightness-110 transition-all",

        glass:
          "border border-white/20 bg-white/5 text-white backdrop-blur-md hover:bg-white/12 hover:border-white/35 transition-all",

        onDark:
          "bg-white text-navy-deep hover:bg-white/90 shadow-elevate",

        subtle:
          "bg-secondary text-secondary-foreground hover:bg-accent",
      },

      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        xl: "h-12 rounded-xl px-7 text-[0.95rem]",
        icon: "h-9 w-9",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      children,
      ...props
    },
    ref
  ) => {
    const classes = cn(
      buttonVariants({
        variant,
        size,
      }),
      className
    );

    /*
     * asChild mode
     *
     * Example:
     *
     * <Button asChild variant="hero">
     *   <Link href="/book-demo">
     *     Book a Demo
     *   </Link>
     * </Button>
     *
     * Button becomes the child element itself.
     */
    if (asChild) {
      if (!React.isValidElement(children)) {
        console.error(
          "Button: `asChild` requires exactly one valid React element as its child."
        );

        return null;
      }

      return React.cloneElement(children, {
        ...props,
        ref,
        className: cn(
          classes,
          children.props?.className
        ),
      });
    }

    /*
     * Normal button mode
     *
     * <Button variant="hero">
     *   Click me
     * </Button>
     */
    return (
      <button
        ref={ref}
        className={classes}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export {
  Button,
  buttonVariants,
};