"use client"
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  aiLinks,
  industryLinks,
  platformLinks,
  productLinks,
} from "./navData";
import { Button } from "../ui/button";
import { Logo } from "./Logo";
import { SmartLink } from "./SmartLink";
import { usePathname } from "next/navigation";

const menus = {
  platform: {
    label: "Platform",
    to: "/",
    items: platformLinks,
    cols: 1,
  },

  products: {
    label: "Products",
    to: "",
    items: productLinks,
    cols: 2,
  },

  ai: {
    label: "AI Features",
    to: "/",
    items: aiLinks,
    cols: 1,
  },

  industries: {
    label: "Industries",
    to: "/",
    items: industryLinks,
    cols: 2,
  },
};

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);

  const loginUrl = "/login";

  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setMobile(false);
    setOpen(null);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 bg-red-400",
        scrolled
          ? "border-b border-white/10 bg-navy-deep/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
      onMouseLeave={() => setOpen(null)}
    >
      <div className="w-full mx-auto max-w-7xl flex h-18 items-center justify-between gap-4 py-3">
        <Logo invert />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {Object.keys(menus).map((key) => {
            const menu = menus[key];
            const active = pathname.startsWith(menu.to);

            return (
              <div
                key={key}
                className="relative"
                onMouseEnter={() => setOpen(key)}
              >
                <SmartLink
                  to={menu.to}
                  className={cn(
                    "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white/75 transition-colors hover:text-white",
                    active && "text-white"
                  )}
                >
                  {menu.label}

                  <ChevronDown
                    className={cn(
                      "size-3.5 transition-transform duration-200",
                      open === key && "rotate-180"
                    )}
                  />
                </SmartLink>

                {/* Active underline */}
                <span
                  className={cn(
                    "absolute inset-x-3 -bottom-0.5 h-px origin-left scale-x-0 bg-[image:var(--gradient-brand)] transition-transform duration-300",
                    active && "scale-x-100"
                  )}
                />

                {/* Dropdown */}
                {open === key && (
                  <div className="absolute left-0 top-full pt-3">
                    <div
                      className={cn(
                        "animate-in fade-in-0 slide-in-from-top-1 grid gap-1 rounded-2xl border border-white/10 bg-navy-deep/95 p-3 shadow-glow backdrop-blur-xl duration-200",
                        menu.cols === 2
                          ? "w-[38rem] grid-cols-2"
                          : "w-80 grid-cols-1"
                      )}
                    >
                      {menu.items.map((item) => (
                        <SmartLink
                          key={item.label}
                          to={item.to}
                          hash={item.hash}
                          id={item.id}
                          className="group rounded-xl px-3 py-2.5 transition-colors hover:bg-white/8"
                        >
                          <span className="block text-sm font-semibold text-white">
                            {item.label}
                          </span>

                          {item.desc && (
                            <span className="mt-0.5 block text-xs text-white/55">
                              {item.desc}
                            </span>
                          )}
                        </SmartLink>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Pricing / About */}
          {[
            {
              label: "Pricing",
              to: "#pricing",
              id: "nav-pricing",
            },
            {
              label: "About",
              to: "#industries",
              id: "nav-about",
            },
          ].map((link) => (
            <SmartLink
              key={link.to}
              to={link.to}
              id={link.id}
              onMouseEnter={() => setOpen(null)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-white/75 transition-colors hover:text-white",
                pathname === link.to && "text-white"
              )}
            >
              {link.label}
            </SmartLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="glass" size="default">
            <SmartLink to={loginUrl}>Sign In</SmartLink>
          </Button>

          <Button asChild variant="hero" size="default">
            <SmartLink to="/book-demo">Book Demo</SmartLink>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-expanded={mobile}
          onClick={() => setMobile((value) => !value)}
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 text-white lg:hidden"
        >
          {mobile ? (
            <Menu className="size-5 rotate-90" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobile && (
        <div className="animate-in slide-in-from-top-2 max-h-[calc(100vh-4.5rem)] overflow-y-auto border-t border-white/10 bg-navy-deep/97 backdrop-blur-xl duration-200 lg:hidden">
          <div className="container-x space-y-6 py-6">
            {Object.keys(menus).map((key) => {
              const menu = menus[key];

              return (
                <div key={key}>
                  <SmartLink
                    to={menu.to}
                    className="flex items-center justify-between text-sm font-semibold tracking-wide text-white uppercase"
                  >
                    {menu.label}

                    <X className="size-0 opacity-0" />
                  </SmartLink>

                  <div className="mt-2 grid gap-1">
                    {menu.items.map((item) => (
                      <SmartLink
                        key={item.label}
                        to={item.to}
                        hash={item.hash}
                        id={item.id}
                        className="rounded-lg px-2 py-1.5 text-sm text-white/65"
                      >
                        {item.label}
                      </SmartLink>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Pricing / About */}
            <div className="grid gap-2 border-t border-white/10 pt-4">
              <SmartLink
                id="mobile-nav-pricing"
                to="/pricing"
                className="px-2 py-1.5 text-sm font-semibold text-white"
              >
                Pricing
              </SmartLink>

              <SmartLink
                id="mobile-nav-about"
                to="/about"
                className="px-2 py-1.5 text-sm font-semibold text-white"
              >
                About
              </SmartLink>
            </div>

            {/* Mobile Actions */}
            <div className="grid gap-2">
              <Button asChild variant="glass" size="xl">
                <SmartLink to="/login">Sign In</SmartLink>
              </Button>

              <Button asChild variant="hero" size="xl">
                <SmartLink to="/book-demo">Book Demo</SmartLink>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
