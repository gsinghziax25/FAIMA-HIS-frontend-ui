import {
  Activity,
  BedDouble,
  Building2,
  CalendarCheck,
  CreditCard,
  FlaskConical,
  HeartPulse,
  Pill,
  PhoneCall,
  Scan,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Bars, DashFrame } from "./Dashbaords";


const chips = [
  { icon: Building2, label: "Hospital Dashboard" },
  { icon: UserPlus, label: "Patient Registration" },
  { icon: PhoneCall, label: "Call Agent CRM" },
  { icon: CalendarCheck, label: "Appointments" },
  { icon: HeartPulse, label: "Doctor Dashboard" },
  { icon: Sparkles, label: "AI Diagnostics" },
  { icon: BedDouble, label: "IPD & Wards" },
  { icon: FlaskConical, label: "Laboratory" },
  { icon: Scan, label: "Radiology" },
  { icon: Pill, label: "Pharmacy" },
  { icon: CreditCard, label: "Billing" },
  { icon: Activity, label: "Analytics" },
];

export function HeroVisual() {
  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
        viewBox="0 0 500 460"
        fill="none"
        aria-hidden
      >
        <g
          stroke="oklch(0.78 0.13 205 / 0.5)"
          strokeWidth="1"
          strokeDasharray="6 8"
          style={{
            animation: "pulse-line 6s linear infinite",
          }}
        >
          <path d="M60 90 C 180 120, 250 60, 430 110" />
          <path d="M40 250 C 170 240, 300 300, 470 240" />
          <path d="M80 400 C 200 380, 300 420, 450 360" />
          <path d="M250 40 L250 420" />
        </g>
      </svg>

      <div className="relative space-y-4">
        {/* Hospital Dashboard */}
        <div className="animate-float">
          <DashFrame
            tone="dark"
            title="FAIMA · Hospital Command Center"
            subtitle="Live operations · All departments connected"
          >
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  l: "OPD Today",
                  v: "482",
                },
                {
                  l: "Inpatients",
                  v: "126",
                },
                {
                  l: "Bed Occupancy",
                  v: "78%",
                },
              ].map((s) => (
                <div
                  key={s.l}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <p className="text-[10px] tracking-wide text-white/50 uppercase">
                    {s.l}
                  </p>

                  <p className="mt-1 font-display text-xl font-semibold text-white">
                    {s.v}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/10 p-3">
              <p className="mb-2 text-[11px] font-semibold text-white/80">
                Department throughput
              </p>

              <Bars
                tone="dark"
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
          </DashFrame>
        </div>

        {/* CRM + AI Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div
            className="glass-card p-4"
            style={{
              animation: "float-slow 8s ease-in-out infinite",
            }}
          >
            <div className="flex items-center gap-2">
              <PhoneCall className="size-4 text-cyan" />

              <p className="text-xs font-semibold text-white">
                Call Agent CRM
              </p>
            </div>

            <p className="mt-2 text-[11px] text-white/55">
              AI call summary → appointment booked with cardiology.
            </p>

            <div className="mt-3 flex gap-2 text-[10px] text-white/70">
              <span className="rounded-full bg-white/10 px-2 py-1">
                Leads 141
              </span>

              <span className="rounded-full bg-white/10 px-2 py-1">
                Converted 96
              </span>
            </div>
          </div>

          <div
            className="glass-card p-4"
            style={{
              animation: "float-slow 9.5s ease-in-out infinite 0.6s",
            }}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-cyan" />

              <p className="text-xs font-semibold text-white">
                AI Diagnostics
              </p>
            </div>

            <p className="mt-2 text-[11px] text-white/55">
              3 charts flagged for clinician review · resource demand +18%.
            </p>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[86%] rounded-full bg-[image:var(--gradient-brand)]" />
            </div>
          </div>
        </div>

        {/* Feature Chips */}
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <span
              key={c.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] text-white/70 backdrop-blur-md transition-colors hover:border-cyan/40 hover:text-white"
            >
              <c.icon className="size-3 text-cyan" />
              {c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}