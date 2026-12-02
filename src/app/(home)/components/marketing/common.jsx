import { cn } from "@/lib/utils";
import { Reveal } from "../site/Reveal";

export function Eyebrow({
  children,
  tone = "light",
  className,
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase",
        tone === "light"
          ? "border-border bg-secondary text-muted-foreground"
          : "border-white/15 bg-white/6 text-cyan",
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-cyan" />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "light",
  align = "left",
  className,
}) {
  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}

      <h2
        className={cn(
          "mt-5 text-3xl leading-[1.08] font-semibold text-navy-deep sm:text-4xl lg:text-[2.9rem]",
          tone === "dark" && "text-white"
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed lg:text-lg",
            tone === "dark"
              ? "text-white/60"
              : "text-muted-foreground"
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}

export function Section({
  children,
  className,
  id,
  tone = "light",
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 py-20 lg:py-28",
        tone === "dark" && "surface-dark",
        tone === "muted" && "bg-white",
        className
      )}
    >
      <div className="container-x">{children}</div>
    </section>
  );
}