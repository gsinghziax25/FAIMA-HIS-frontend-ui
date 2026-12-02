import {
  Activity,
  BedDouble,
  FlaskConical,
  PhoneCall,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- primitives ---------- */

export function DashFrame({
  title,
  subtitle,
  children,
  className,
  tone = "light",
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border",
        tone === "light"
          ? "border-border bg-card shadow-elevate"
          : "border-white/12 bg-white/4 backdrop-blur-xl",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 border-b px-4 py-3",
          tone === "light"
            ? "border-border bg-secondary/60"
            : "border-white/10 bg-white/5"
        )}
      >
        <div className="flex gap-1.5">
          <span className="size-2 rounded-full bg-signal/70" />
          <span className="size-2 rounded-full bg-cyan/60" />
          <span className="size-2 rounded-full bg-mint/60" />
        </div>

        <div className="ml-2 min-w-0">
          <p
            className={cn(
              "truncate text-xs font-semibold",
              tone === "light" ? "text-foreground" : "text-white"
            )}
          >
            {title}
          </p>

          {subtitle && (
            <p
              className={cn(
                "truncate text-[10px]",
                tone === "light"
                  ? "text-muted-foreground"
                  : "text-white/50"
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className={cn("p-4", tone === "dark" && "text-white")}>
        {children}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  trend,
  tone = "light",
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-3",
        tone === "light"
          ? "border-border bg-secondary/40"
          : "border-white/10 bg-white/5"
      )}
    >
      <p
        className={cn(
          "text-[10px] tracking-wide uppercase",
          tone === "light"
            ? "text-muted-foreground"
            : "text-white/50"
        )}
      >
        {label}
      </p>

      <p className="mt-1 font-display text-lg font-semibold text-neutral-800">
        {value}
      </p>

      {trend && (
        <p className="text-[10px] text-mint">
          {trend}
        </p>
      )}
    </div>
  );
}

export function Bars({
  data,
  tone = "light",
}) {
  const max = Math.max(...data.map((d) => d.v));

  return (
    <div className="flex h-24 items-end gap-2">
      {data.map((d) => (
        <div
          key={d.l}
          className="flex flex-1 flex-col items-center gap-1.5"
        >
          <div
            className="w-full rounded-t-md bg-[image:var(--gradient-brand)] transition-all duration-500"
            style={{
              height: `${Math.max(8, (d.v / max) * 100)}%`,
            }}
          />

          <span
            className={cn(
              "text-[9px]",
              tone === "light"
                ? "text-muted-foreground"
                : "text-white/45"
            )}
          >
            {d.l}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({
  className,
}) {
  return (
    <svg
      viewBox="0 0 240 60"
      className={cn("h-16 w-full", className)}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="spark" x1="0" x2="1">
          <stop
            offset="0%"
            stopColor="oklch(0.52 0.17 250)"
          />
          <stop
            offset="100%"
            stopColor="oklch(0.78 0.13 205)"
          />
        </linearGradient>

        <linearGradient
          id="sparkFill"
          x1="0"
          x2="0"
          y1="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="oklch(0.62 0.18 250 / 0.35)"
          />
          <stop
            offset="100%"
            stopColor="oklch(0.62 0.18 250 / 0)"
          />
        </linearGradient>
      </defs>

      <path
        d="M0 45 L30 38 L60 42 L90 26 L120 30 L150 16 L180 22 L210 9 L240 14 V60 H0 Z"
        fill="url(#sparkFill)"
      />

      <path
        d="M0 45 L30 38 L60 42 L90 26 L120 30 L150 16 L180 22 L210 9 L240 14"
        fill="none"
        stroke="url(#spark)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Row({
  a,
  b,
  c,
  status,
  tone = "light",
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[1.4fr_1fr_auto] items-center gap-3 border-b py-2 text-xs last:border-0",
        tone === "light"
          ? "border-border/70"
          : "border-white/8"
      )}
    >
      <span className="truncate font-medium text-neutral-800">
        {a}
      </span>

      <span
        className={cn(
          "truncate",
          tone === "light"
            ? "text-muted-foreground"
            : "text-white/50"
        )}
      >
        {b}
      </span>

      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
          status === "ok" &&
            "bg-mint/15 text-mint",
          status === "warn" &&
            "bg-signal/15 text-signal",
          (!status || status === "info") &&
            "bg-electric/15 text-electric"
        )}
      >
        {c}
      </span>
    </div>
  );
}

/* ---------- product dashboards ---------- */

export function HospitalDash({
  tone = "light",
}) {
  return (
    <DashFrame
      tone={tone}
      title="FAIMA · Hospital Command Center"
      subtitle="Enterprise operations overview"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          tone={tone}
          label="OPD Today"
          value="482"
          trend="Live queue synced"
        />

        <Stat
          tone={tone}
          label="Inpatients"
          value="126"
          trend="Ward capacity healthy"
        />

        <Stat
          tone={tone}
          label="Bed Occupancy"
          value="78%"
        />

        <Stat
          tone={tone}
          label="Avg. Wait"
          value="11 min"
          trend="Improving"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <p className="mb-2 text-[11px] font-semibold">
            Department throughput
          </p>

          <Bars
            tone={tone}
            data={[
              { l: "OPD", v: 92 },
              { l: "IPD", v: 64 },
              { l: "Lab", v: 78 },
              { l: "Rad", v: 46 },
              { l: "Pharm", v: 71 },
              { l: "ER", v: 58 },
            ]}
          />
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <p className="mb-1 text-[11px] font-semibold">
            Operational alerts
          </p>

          <Row
            tone={tone}
            a="ICU bed availability"
            b="Ward B"
            c="Watch"
            status="warn"
          />

          <Row
            tone={tone}
            a="Lab TAT"
            b="Biochemistry"
            c="On track"
            status="ok"
          />

          <Row
            tone={tone}
            a="Pharmacy stock"
            b="3 items"
            c="Reorder"
            status="info"
          />

          <Row
            tone={tone}
            a="Discharge queue"
            b="7 patients"
            c="Active"
            status="info"
          />
        </div>
      </div>
    </DashFrame>
  );
}

export function CrmDash({
  tone = "light",
}) {
  return (
    <DashFrame
      tone={tone}
      title="FAIMA · Call Agent CRM"
      subtitle="Patient engagement & conversion workspace"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          tone={tone}
          label="Inbound Calls"
          value="318"
        />

        <Stat
          tone={tone}
          label="Outbound"
          value="204"
        />

        <Stat
          tone={tone}
          label="Leads"
          value="141"
          trend="Qualified pipeline"
        />

        <Stat
          tone={tone}
          label="Appointments"
          value="96"
          trend="Converted"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <div className="flex items-center gap-2">
            <PhoneCall className="size-3.5 text-electric" />

            <p className="text-[11px] font-semibold text-neutral-800">
              Live call — AI summary
            </p>
          </div>

          <p
            className={cn(
              "mt-2 text-[11px] leading-relaxed",
              tone === "light"
                ? "text-muted-foreground"
                : "text-white/60"
            )}
          >
            Caller requesting cardiology follow-up.
            Intent: appointment booking. Suggested slot
            Thursday 10:30 with Dr. Rahman. Insurance
            verification pending.
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              "Book slot",
              "Send WhatsApp",
              "Create follow-up",
            ].map((t) => (
              <span
                key={t}
                className="rounded-full bg-electric/12 px-2 py-1 text-[10px] font-semibold text-electric"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <p className="mb-1 text-[11px] font-semibold text-neutral-800">
            Agent performance
          </p>

          <Row
            tone={tone}
            a="Agent · Noura"
            b="62 calls"
            c="94%"
            status="ok"
          />

          <Row
            tone={tone}
            a="Agent · Faisal"
            b="48 calls"
            c="88%"
            status="ok"
          />

          <Row
            tone={tone}
            a="Campaign · Recall"
            b="Follow-ups"
            c="Running"
            status="info"
          />

          <Row
            tone={tone}
            a="Missed callbacks"
            b="Queue"
            c="5"
            status="warn"
          />
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1 text-[11px] font-semibold">
          Conversion trend
        </p>

        <Sparkline />
      </div>
    </DashFrame>
  );
}

export function IpdDash({
  tone = "light",
}) {
  return (
    <DashFrame
      tone={tone}
      title="FAIMA · IPD & Ward Management"
      subtitle="Admission to discharge"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          tone={tone}
          label="Admissions"
          value="34"
        />

        <Stat
          tone={tone}
          label="Occupied Beds"
          value="126"
        />

        <Stat
          tone={tone}
          label="Nursing Tasks"
          value="212"
          trend="Shift on schedule"
        />

        <Stat
          tone={tone}
          label="Discharges"
          value="18"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <div className="mb-2 flex items-center gap-2">
            <BedDouble className="size-3.5 text-electric" />

            <p className="text-[11px] font-semibold">
              Ward B · Bed map
            </p>
          </div>

          <div className="grid grid-cols-8 gap-1.5">
            {Array.from({ length: 32 }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "aspect-square rounded-[4px]",
                  i % 7 === 0
                    ? "bg-signal/60"
                    : i % 3 === 0
                      ? "bg-electric/70"
                      : i % 5 === 0
                        ? "bg-mint/60"
                        : tone === "light"
                          ? "bg-secondary"
                          : "bg-white/10"
                )}
              />
            ))}
          </div>
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <p className="mb-1 text-[11px] font-semibold">
            Inpatient activity
          </p>

          <Row
            tone={tone}
            a="Doctor rounds · 3F"
            b="Dr. Haddad"
            c="In progress"
            status="info"
          />

          <Row
            tone={tone}
            a="Medication schedule"
            b="14:00 dose"
            c="Due"
            status="warn"
          />

          <Row
            tone={tone}
            a="Investigation"
            b="CBC + CRP"
            c="Resulted"
            status="ok"
          />

          <Row
            tone={tone}
            a="Discharge summary"
            b="Bed 214"
            c="Ready"
            status="ok"
          />

          <Row
            tone={tone}
            a="Inpatient billing"
            b="Bed 118"
            c="Posted"
            status="info"
          />
        </div>
      </div>
    </DashFrame>
  );
}

export function AiDash({
  tone = "dark",
}) {
  return (
    <DashFrame
      tone={tone}
      title="FAIMA · AI Intelligence Layer"
      subtitle="Insights, predictions & recommendations"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: Sparkles,
            t: "AI Recommendation",
            d: "Shift 2 nurses to Ward C for evening peak.",
          },
          {
            icon: Activity,
            t: "Predictive Signal",
            d: "OPD volume expected +18% next Tuesday.",
          },
          {
            icon: Stethoscope,
            t: "Decision Support",
            d: "Flagged 3 charts for clinician review.",
          },
        ].map((c) => (
          <div
            key={c.t}
            className={cn(
              "rounded-xl border p-3",
              tone === "light"
                ? "border-border bg-secondary/40"
                : "border-white/10 bg-white/5"
            )}
          >
            <c.icon className="size-4 text-cyan" />

            <p className="mt-2 text-[11px] font-semibold">
              {c.t}
            </p>

            <p
              className={cn(
                "mt-1 text-[11px]",
                tone === "light"
                  ? "text-muted-foreground"
                  : "text-white/55"
              )}
            >
              {c.d}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <p className="mb-2 text-[11px] font-semibold">
            Model insight confidence
          </p>

          {[
            {
              l: "Readmission risk",
              v: 86,
            },
            {
              l: "No-show prediction",
              v: 74,
            },
            {
              l: "Resource demand",
              v: 91,
            },
          ].map((b) => (
            <div
              key={b.l}
              className="mb-2.5"
            >
              <div className="flex justify-between text-[10px]">
                <span>{b.l}</span>
                <span className="text-cyan">
                  {b.v}%
                </span>
              </div>

              <div
                className={cn(
                  "mt-1 h-1.5 overflow-hidden rounded-full",
                  tone === "light"
                    ? "bg-secondary"
                    : "bg-white/10"
                )}
              >
                <div
                  className="h-full rounded-full bg-[image:var(--gradient-brand)]"
                  style={{
                    width: `${b.v}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <p className="mb-1 text-[11px] font-semibold">
            Automation queue
          </p>

          <Row
            tone={tone}
            a="Auto follow-up SMS"
            b="42 patients"
            c="Sent"
            status="ok"
          />

          <Row
            tone={tone}
            a="Smart scheduling"
            b="OPD slots"
            c="Optimized"
            status="ok"
          />

          <Row
            tone={tone}
            a="AI report drafts"
            b="Radiology"
            c="Review"
            status="info"
          />
        </div>
      </div>
    </DashFrame>
  );
}

export function AnalyticsDash({
  tone = "light",
}) {
  return (
    <DashFrame
      tone={tone}
      title="FAIMA · Healthcare Analytics"
      subtitle="Executive intelligence"
    >
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div
          className={cn(
            "rounded-xl border p-3",
            tone === "light"
              ? "border-border"
              : "border-white/10"
          )}
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="size-3.5 text-electric" />

            <p className="text-[11px] font-semibold">
              Revenue & utilisation trend
            </p>
          </div>

          <Sparkline className="mt-2 h-28" />
        </div>

        <div className="grid gap-3">
          <Stat
            tone={tone}
            label="Revenue Cycle"
            value="Real time"
            trend="Billing synced"
          />

          <Stat
            tone={tone}
            label="Data Visibility"
            value="Unified"
          />

          <Stat
            tone={tone}
            label="Reports"
            value="Automated"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          {
            i: FlaskConical,
            l: "Lab TAT",
            v: "Tracked per test",
          },
          {
            i: BedDouble,
            l: "Bed Utilisation",
            v: "Ward level",
          },
          {
            i: Activity,
            l: "Clinical KPIs",
            v: "Department wise",
          },
        ].map((c) => (
          <div
            key={c.l}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3",
              tone === "light"
                ? "border-border bg-secondary/40"
                : "border-white/10 bg-white/5"
            )}
          >
            <c.i className="size-4 text-electric" />

            <div>
              <p className="text-[11px] font-semibold">
                {c.l}
              </p>

              <p
                className={cn(
                  "text-[10px]",
                  tone === "light"
                    ? "text-muted-foreground"
                    : "text-white/50"
                )}
              >
                {c.v}
              </p>
            </div>
          </div>
        ))}
      </div>
    </DashFrame>
  );
}