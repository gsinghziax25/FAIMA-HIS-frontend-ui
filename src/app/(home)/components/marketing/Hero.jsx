import { ArrowRight, PlayCircle } from "lucide-react";
import { Eyebrow } from "./common";
import { HeroVisual } from "./HeroVisual";
import Link from "next/link";
import { Button } from "../ui/button";

export function Hero() {
  return (
    <section className="surface-dark relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-28 min-h-dvh">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[46rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.18_250/0.35),transparent_65%)] blur-3xl" />
      <div className="container-x relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_1.1fr]">
          <div>
            <Eyebrow tone="dark">AI Healthcare Technology Platform</Eyebrow>
            <h1 className="mt-6 text-4xl leading-[1.02] font-semibold text-white text-balance sm:text-5xl lg:text-[4.1rem]">
              AI-Powered{" "}
              <span className="text-gradient">Healthcare Ecosystem</span>
            </h1>
            <p className="mt-5 font-display text-lg text-white/80 lg:text-2xl">
              Transforming Hospitals with Intelligent Digital Healthcare
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/55">
              FAIMA connects hospital operations, AI intelligence, patient
              engagement, clinical workflows and enterprise management through
              one intelligent healthcare platform.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-1">
              <Button asChild variant="hero" size="xl">
                <Link href="/book-demo">
                  Book a Demo
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <Button asChild variant="glass" size="xl">
                <Link href="/platform">Explore Platform</Link>
              </Button>
              <a
                href="#showcase"
                className="inline-flex items-center gap-2 px-2 py-2 text-sm font-medium text-white/65 transition-colors hover:text-white"
              >
                <PlayCircle className="size-4" /> Watch Product Tour
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-xs tracking-[0.14em] text-white/45 uppercase">
              <span>HIS</span>
              <span>Call Agent CRM</span>
              <span>IPD</span>
              <span>AI Diagnostics</span>
              <span>Analytics</span>
            </div>
          </div>

          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
