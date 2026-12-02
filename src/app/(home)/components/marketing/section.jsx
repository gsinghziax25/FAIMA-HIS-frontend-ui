import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BedDouble,
  Boxes,
  Building2,
  CalendarCheck,
  ClipboardList,
  Cloud,
  CreditCard,
  Database,
  FlaskConical,
  Globe2,
  HeartPulse,
  LayoutDashboard,
  Lock,
  Network,
  PhoneCall,
  Pill,
  Scan,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserPlus,
  Users,
  Workflow as WorkflowIcon,
  Zap,
} from "lucide-react";
// import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Section, SectionHeading, Eyebrow } from "./common";
import { SmartLink } from "../site/SmartLink";
import { Reveal } from "../site/Reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { AiDash, AnalyticsDash, CrmDash, HospitalDash, IpdDash } from "./Dashbaords";
import Link from "next/link";
import { Button } from "../ui/button";

/* ============ TRUST ============ */

export function TrustSection() {
  const stats = [
    { l: "Healthcare Organizations", v: "Hospitals, groups & clinics", i: Building2 },
    { l: "Patient Records", v: "Unified across departments", i: Database },
    { l: "Hospital Operations", v: "OPD · IPD · Lab · Pharmacy", i: WorkflowIcon },
    { l: "AI Insights", v: "Continuous & contextual", i: Sparkles },
    { l: "Platform Availability", v: "24/7 cloud-native", i: Cloud },
  ];
  return (
    <Section tone="muted">
      <SectionHeading
        align="center"
        eyebrow="Trusted foundation"
        title="Powering the Future of Healthcare"
        description="FAIMA is built as the connective technology layer of the modern hospital — designed for scale, reliability and enterprise governance."
      />
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s, i) => (
          <Reveal key={s.l} delay={i * 70}>
            <div className="h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevate">
              <s.i className="size-5 text-electric" />
              <p className="mt-4 font-display text-sm font-semibold text-neutral-800">{s.l}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.v}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============ PLATFORM ECOSYSTEM ============ */

const ecosystemNodes = [
  { l: "Patient", i: Users },
  { l: "Registration", i: UserPlus },
  { l: "Call Agent CRM", i: PhoneCall },
  { l: "Appointment", i: CalendarCheck },
  { l: "OPD", i: Stethoscope },
  { l: "Doctor", i: HeartPulse },
  { l: "Laboratory", i: FlaskConical },
  { l: "Radiology", i: Scan },
  { l: "IPD", i: BedDouble },
  { l: "Ward", i: Building2 },
  { l: "Nursing", i: ClipboardList },
  { l: "Pharmacy", i: Pill },
  { l: "Billing", i: CreditCard },
  { l: "Discharge", i: ArrowRight },
  { l: "Follow-up", i: CalendarCheck },
  { l: "Analytics", i: TrendingUp },
];

export function PlatformSection() {
  const [active, setActive] = useState("Call Agent CRM");
  return (
    <Section id="architecture" tone="dark" className="relative overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative">
        <SectionHeading
          tone="dark"
          eyebrow="The platform"
          title={
            <>
              One Intelligent Platform.
              <br />
              Every Healthcare Workflow.
            </>
          }
          description="Every module writes to a single clinical and operational data layer, so registration, care delivery, pharmacy, billing and analytics never fall out of sync."
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="glass-card p-6 lg:p-8">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ecosystemNodes.map((n) => (
                <button
                  key={n.l}
                  type="button"
                  onMouseEnter={() => setActive(n.l)}
                  onFocus={() => setActive(n.l)}
                  onClick={() => setActive(n.l)}
                  className={cn(
                    "group flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all duration-300",
                    active === n.l
                      ? "border-cyan/50 bg-white/12 shadow-glow"
                      : "border-white/10 bg-white/4 hover:border-white/25",
                  )}
                >
                  <n.i
                    className={cn(
                      "size-4 transition-colors",
                      active === n.l ? "text-cyan" : "text-white/60",
                    )}
                  />
                  <span className="text-[11px] font-semibold text-white">{n.l}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <Network className="size-5 shrink-0 text-cyan" />
              <p className="text-sm text-white/70">
                <span className="font-semibold text-white">{active}</span> is connected to the FAIMA
                core — sharing patient context, orders, billing events and AI insight with every
                other module in real time.
              </p>
            </div>
          </Reveal>

          <Reveal delay={120} className="space-y-4">
            {[
              { i: Database, t: "Unified data layer", d: "One patient identity across every department and facility." },
              { i: Sparkles, t: "AI woven in", d: "Insight and automation applied at the point of work, not bolted on." },
              { i: ShieldCheck, t: "Role-based governance", d: "Granular permissions for clinicians, agents, finance and executives." },
              { i: Globe2, t: "Multi-hospital ready", d: "Operate a network from one enterprise control plane." },
            ].map((c) => (
              <div key={c.t} className="flex gap-4 rounded-2xl border border-white/10 bg-white/4 p-5">
                <c.i className="mt-0.5 size-5 shrink-0 text-cyan" />
                <div>
                  <p className="font-display text-sm font-semibold text-white">{c.t}</p>
                  <p className="mt-1 text-sm text-white/55">{c.d}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

/* ============ PRODUCTS ============ */

export const products = [
  {
    id: "his",
    icon: Building2,
    name: "Hospital Information System",
    desc: "Manage hospital-wide operations through a unified platform.",
    caps: ["OPD & appointments", "Patient registration", "Departments & roles", "Invoicing"],
    preview: "hospital",
  },
  {
    id: "crm",
    icon: PhoneCall,
    name: "Call Agent CRM",
    desc: "AI-powered patient engagement, lead management, appointment scheduling, calls, follow-ups and CRM automation.",
    caps: ["Inbound & outbound calls", "Lead pipeline", "AI call summaries", "Campaigns"],
    preview: "crm",
  },
  {
    id: "ai-diagnostics",
    icon: Sparkles,
    name: "AI Diagnostics",
    desc: "AI-powered clinical intelligence, insights, recommendations and predictive analytics.",
    caps: ["Clinical decision support", "Predictive signals", "Risk scoring", "AI reporting"],
    preview: "ai",
  },
  {
    id: "ipd",
    icon: BedDouble,
    name: "IPD Management",
    desc: "Manage admissions, beds, wards, nursing, doctor rounds, treatment, medication, billing and discharge.",
    caps: ["Bed & ward map", "Nursing station", "Doctor rounds", "Discharge workflow"],
    preview: "ipd",
  },
  {
    id: "lab",
    icon: FlaskConical,
    name: "Laboratory Management",
    desc: "Manage test orders, sample collection, processing, validation and reporting.",
    caps: ["Order management", "Sample tracking", "Result validation", "Report delivery"],
    preview: "analytics",
  },
  {
    id: "radiology",
    icon: Scan,
    name: "Radiology",
    desc: "Manage imaging workflows, reporting and diagnostic operations.",
    caps: ["Modality scheduling", "Study worklist", "Structured reporting", "Turnaround tracking"],
    preview: "analytics",
  },
  {
    id: "pharmacy",
    icon: Pill,
    name: "Pharmacy Management",
    desc: "Manage medicines, inventory, dispensing, purchase, stock and expiry.",
    caps: ["Dispensing", "Stock & expiry", "Purchase & procurement", "Formulary"],
    preview: "hospital",
  },
  {
    id: "analytics",
    icon: TrendingUp,
    name: "Healthcare Analytics",
    desc: "Turn healthcare data into actionable operational and executive insights.",
    caps: ["Executive dashboards", "Department KPIs", "Revenue visibility", "Automated reports"],
    preview: "analytics",
  },
];

function MiniPreview({ kind }) {
  if (kind === "crm") return <CrmDash />;
  if (kind === "ipd") return <IpdDash />;
  if (kind === "ai") return <AiDash tone="light" />;
  if (kind === "analytics") return <AnalyticsDash />;
  return <HospitalDash />;
}

export function ProductsSection() {
  return (
    <Section id="products">
      <SectionHeading
        eyebrow="Products"
        title="Everything Your Hospital Needs. One Intelligent Ecosystem."
        description="Deploy the full platform or start with the modules your organization needs today — every product shares the same data core, design system and governance model."
      />
      <div className="mt-14 space-y-10">
        {products.map((p, i) => (
          <Reveal key={p.id}>
            <article
              id={p.id}
              className={cn(
                "grid scroll-mt-28 items-center gap-8 rounded-3xl border border-border bg-card p-6 transition-shadow duration-300 hover:shadow-elevate lg:grid-cols-2 lg:gap-12 lg:p-10",
                i % 2 === 1 && "lg:[&>*:first-child]:order-2",
              )}
            >
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[image:var(--gradient-brand)] text-primary-foreground">
                  <p.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-2xl font-semibold lg:text-3xl">{p.name}</h3>
                <p className="mt-3 text-muted-foreground">{p.desc}</p>
                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {p.caps.map((c) => (
                    <li key={c} className="flex items-center gap-2 text-sm text-foreground/80">
                      <span className="size-1.5 rounded-full bg-electric" />
                      {c}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild variant="default" size="lg">
                    <Link href="/book-demo">Book a Demo</Link>
                  </Button>
                  <Button asChild variant="subtle" size="lg">
                    <SmartLink href="/platform" hash="architecture">
                      Learn More <ArrowRight className="size-4" />
                    </SmartLink>
                  </Button>
                </div>
              </div>
              <div className="transition-transform duration-500 hover:-translate-y-1.5">
                <MiniPreview kind={p.preview} />
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function ProductGrid() {
  return (
    <Section tone="muted">
      <SectionHeading
        eyebrow="Products"
        title="Everything Your Hospital Needs. One Intelligent Ecosystem."
        description="Eight core products, one connected healthcare platform."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {products.map((p, i) => (
          <Reveal key={p.id} delay={i * 60}>
            <SmartLink
              to="/products"
              hash={p.id}
              className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-electric/40 hover:shadow-elevate"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-electric transition-colors group-hover:bg-[image:var(--gradient-brand)] group-hover:text-primary-foreground">
                <p.icon className="size-5" />
              </span>
              <h3 className="mt-5 font-display text-base font-semibold text-neutral-800">{p.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-electric">
                Learn more
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </SmartLink>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============ AI FEATURES ============ */

export const aiFeatures = [
  { id: "ai-diagnostics", i: Sparkles, t: "AI Diagnostics", d: "Assist clinicians with detection, analysis and treatment recommendations." },
  { id: "predictive", i: TrendingUp, t: "Predictive Analytics", d: "Anticipate demand, no-shows, readmission risk and resource pressure." },
  { id: "cds", i: Stethoscope, t: "Clinical Decision Support", d: "Context-aware guidance surfaced at the point of care." },
  { id: "recommendations", i: Zap, t: "AI Recommendations", d: "Next-best actions for clinicians, agents and administrators." },
  { id: "scheduling", i: CalendarCheck, t: "Smart Scheduling", d: "Optimise slots, staff and rooms against real demand." },
  { id: "reporting", i: ClipboardList, t: "AI Reporting", d: "Draft structured reports and summaries automatically." },
  { id: "operational", i: Activity, t: "Operational Intelligence", d: "See bottlenecks across departments as they form." },
  { id: "automation", i: WorkflowIcon, t: "Automation", d: "Remove repetitive manual steps across the patient journey." },
  { id: "executive", i: LayoutDashboard, t: "Executive Insights", d: "Board-level visibility into performance and growth." },
];

export function AiSection() {
  return (
    <Section tone="dark" id="ai" className="relative overflow-hidden">
      <div className="pointer-events-none absolute top-1/3 -right-40 size-[34rem] rounded-full bg-[radial-gradient(circle,oklch(0.78_0.13_205/0.22),transparent_65%)] blur-3xl" />
      <div className="relative grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <SectionHeading
            tone="dark"
            eyebrow="AI Features"
            title="Intelligence Built Into Healthcare"
            description="FAIMA applies AI where it changes outcomes: inside clinical workflows, patient conversations and operational decisions — not as a separate tool nobody opens."
          />
          <div className="mt-8">
            <AiDash tone="dark" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {aiFeatures.map((f, i) => (
            <Reveal key={f.t} delay={i * 50}>
              <div
                id={f.id}
                className="h-full scroll-mt-28 rounded-2xl border border-white/10 bg-white/4 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:bg-white/8"
              >
                <f.i className="size-5 text-cyan" />
                <p className="mt-4 font-display text-sm font-semibold text-white">{f.t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/55">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ============ CRM ============ */

export function CrmSection() {
  return (
    <Section id="crm" tone="muted">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <div>
          <SectionHeading
            eyebrow="Call Agent CRM"
            title="Turn Every Patient Conversation Into an Opportunity."
            description="A serious enterprise CRM built for healthcare contact centers — every call, lead, follow-up and campaign connected directly to the hospital's clinical calendar."
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              "Incoming & outbound calls",
              "Lead management",
              "Appointment conversion",
              "Follow-up scheduling",
              "Call history & recordings",
              "Unified patient profile",
              "AI call summary",
              "Agent performance",
              "Campaign management",
              "WhatsApp & communication",
            ].map((c) => (
              <div key={c} className="flex items-center gap-2 text-sm text-foreground/80">
                <span className="size-1.5 rounded-full bg-electric" />
                {c}
              </div>
            ))}
          </div>
          <Button asChild variant="hero" size="xl" className="mt-8">
            <Link href="/book-demo">See the CRM in action</Link>
          </Button>
        </div>
        <Reveal delay={100}>
          <CrmDash />
        </Reveal>
      </div>
    </Section>
  );
}

/* ============ IPD ============ */

export function IpdSection() {
  const journey = [
    "Admission",
    "Bed Management",
    "Ward Management",
    "Nursing Station",
    "Doctor Rounds",
    "Patient Monitoring",
    "Treatment Plan",
    "Medication",
    "Investigations",
    "Inpatient Billing",
    "Discharge",
  ];
  return (
    <Section id="ipd" tone="muted">
      <SectionHeading
        eyebrow="Inpatient"
        title="Smarter Inpatient Care. From Admission to Discharge."
        description="Every inpatient event — bed allocation, nursing task, round note, medication, investigation and charge — captured in one continuous record."
      />
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <Reveal>
          <IpdDash />
        </Reveal>
        <Reveal delay={100} className="space-y-2">
          {journey.map((step, i) => (
            <div
              key={step}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3 transition-all duration-300 hover:translate-x-1 hover:border-electric/40"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent font-display text-[11px] font-bold text-electric">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-sm font-medium text-neutral-800">{step}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </Section>
  );
}

/* ============ WORKFLOW ============ */

const workflowSteps = [
  { l: "Patient", d: "First contact through any channel — walk-in, call, referral or digital." },
  { l: "Registration", d: "One patient identity created once and reused everywhere." },
  { l: "Call Agent CRM", d: "Enquiries qualified, scheduled and followed up by agents with AI support." },
  { l: "Appointment", d: "Slots matched to doctor availability, room and modality." },
  { l: "OPD Consultation", d: "Clinical notes, orders and prescriptions captured in the visit." },
  { l: "Laboratory / Radiology", d: "Orders flow to diagnostics and results return to the chart." },
  { l: "IPD Admission", d: "Admission decisions carry full context from the OPD visit." },
  { l: "Bed / Ward", d: "Live bed map allocates capacity across wards and floors." },
  { l: "Nursing", d: "Shift tasks, vitals and medication rounds tracked in real time." },
  { l: "Doctor Rounds", d: "Round notes, orders and treatment updates at the bedside." },
  { l: "Treatment", d: "Care plan executed and monitored across the stay." },
  { l: "Pharmacy", d: "Dispensing linked to prescriptions, stock and charges." },
  { l: "Billing", d: "Charges accrue automatically from clinical activity." },
  { l: "Discharge", d: "Summary, instructions and settlement in one flow." },
  { l: "Follow-up", d: "CRM re-engages the patient at the right moment." },
  { l: "Analytics", d: "Every step becomes measurable operational intelligence." },
];

export function WorkflowSection() {
  const [active, setActive] = useState(0);
  return (
    <Section id="workflow" tone="dark" className="relative overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
      <div className="relative">
        <SectionHeading
          tone="dark"
          eyebrow="Healthcare workflow"
          title="The Complete Patient Journey, Connected"
          description="Select any stage to see how FAIMA carries context forward — nothing is re-entered, nothing is lost between departments."
        />
        <div className="mt-12 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-wrap gap-2">
            {workflowSteps.map((s, i) => (
              <button
                key={s.l}
                type="button"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300",
                  active === i
                    ? "border-cyan/60 bg-[image:var(--gradient-brand)] text-white shadow-glow"
                    : "border-white/12 bg-white/4 text-white/60 hover:border-white/30 hover:text-white",
                )}
              >
                {String(i + 1).padStart(2, "0")} · {s.l}
              </button>
            ))}
          </div>
          <div className="glass-card flex flex-col justify-center p-7">
            <p className="text-xs tracking-[0.18em] text-cyan uppercase">
              Stage {String(active + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-white">{workflowSteps[active].l}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/60">{workflowSteps[active].d}</p>
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[image:var(--gradient-brand)] transition-all duration-500"
                style={{ width: `${((active + 1) / workflowSteps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ============ SHOWCASE TABS ============ */

const showcaseTabs = [
  { k: "hospital", l: "Hospital", node: <HospitalDash /> },
  { k: "crm", l: "CRM", node: <CrmDash /> },
  { k: "ipd", l: "IPD", node: <IpdDash /> },
  { k: "ai", l: "AI", node: <AiDash tone="light" /> },
  { k: "analytics", l: "Analytics", node: <AnalyticsDash /> },
];

export function ShowcaseSection() {
  const [tab, setTab] = useState("hospital");
  const current = showcaseTabs.find((t) => t.k === tab);
  return (
    <Section id="showcase" tone="muted">
      <SectionHeading
        align="center"
        eyebrow="Product showcase"
        title="See the Platform, Not a Slide Deck"
        description="Switch between the surfaces your teams live in every day."
      />
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {showcaseTabs.map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k)}
            aria-pressed={tab === t.k}
            className={cn(
              "rounded-xl border px-5 py-2.5 text-sm font-semibold transition-all duration-300",
              tab === t.k
                ? "border-transparent bg-[image:var(--gradient-brand)] text-primary-foreground shadow-glow"
                : "border-border bg-card text-muted-foreground hover:border-electric/40 hover:text-foreground",
            )}
          >
            {t.l}
          </button>
        ))}
      </div>
      <div key={tab} className="animate-in fade-in-0 slide-in-from-bottom-2 mt-10 duration-500">
        {current.node}
      </div>
    </Section>
  );
}

/* ============ INDUSTRIES ============ */

export const industries = [
  { id: "hospitals", i: Building2, t: "Hospitals", d: "Run every department on one system, from OPD and emergency to IPD, theatre support and billing." },
  { id: "medical-centers", i: HeartPulse, t: "Medical Centers", d: "Coordinate multi-speciality outpatient care with shared records and unified scheduling." },
  { id: "clinics", i: Stethoscope, t: "Clinics", d: "Lightweight deployment for appointments, consultations, pharmacy and payments." },
  { id: "diagnostics", i: FlaskConical, t: "Diagnostic Centers", d: "Order-to-report workflows for laboratory and imaging with turnaround visibility." },
  { id: "government", i: ShieldCheck, t: "Government Healthcare", d: "Standardised workflows, role-based governance and consolidated reporting across facilities." },
  { id: "groups", i: Boxes, t: "Healthcare Groups", d: "One operating model and one data standard across every entity in the group." },
  { id: "networks", i: Network, t: "Multi-Hospital Networks", d: "Enterprise control plane with facility-level autonomy and network-level insight." },
];

export function IndustriesSection() {
  return (
    <Section id="industries" tone="muted">
      <SectionHeading
        eyebrow="Industries"
        title="Built for Every Healthcare Environment"
        description="From a single clinic to a national network — the same platform, configured to the scale and governance you operate at."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {industries.map((ind, i) => (
          <Reveal key={ind.id} delay={i * 60}>
            <div
              id={ind.id}
              className="h-full scroll-mt-28 rounded-2xl border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-elevate"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-accent text-electric">
                <ind.i className="size-5" />
              </span>
              <h3 className="text-neutral-800 mt-5 font-display text-lg font-semibold">{ind.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ind.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============ WHY FAIMA ============ */

const whyItems = [
  { i: Sparkles, t: "AI First", d: "Intelligence designed into every workflow from day one." },
  { i: Cloud, t: "Cloud Native", d: "Built for elastic, always-on healthcare operations." },
  { i: Building2, t: "Enterprise Ready", d: "Governance, roles and controls for large organizations." },
  { i: TrendingUp, t: "Scalable", d: "From one clinic to a multi-facility network." },
  { i: Lock, t: "Secure by Design", d: "Layered access control and auditable activity." },
  { i: Users, t: "Role-Based Access", d: "Clinicians, agents, finance and executives see what they should." },
  { i: Activity, t: "Real-Time Analytics", d: "Operational truth instead of month-old reports." },
  { i: WorkflowIcon, t: "Workflow Automation", d: "Fewer manual handoffs across the patient journey." },
  { i: Network, t: "Multi-Hospital", d: "One platform across every entity you operate." },
  { i: Database, t: "API Integration", d: "Connect existing systems, devices and partners." },
  { i: Globe2, t: "Saudi Ready", d: "Built with the Saudi healthcare transformation agenda in mind." },
  { i: Smartphone, t: "Mobile Ready", d: "Responsive experiences for staff on the move." },
];

export function WhySection() {
  return (
    <Section id="why" tone="muted">
      <SectionHeading
        eyebrow="Why FAIMA"
        title="Not Another Hospital Software. An Intelligent Ecosystem."
        description="The difference is architectural: one data core, AI applied in-workflow and enterprise controls that hold up across a network."
      />
      <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {whyItems.map((w) => (
          <div key={w.t} className="group bg-card p-6 transition-colors duration-300 hover:bg-accent/40">
            <w.i className="size-5 text-electric" />
            <p className="mt-4 text-gray-700 font-display text-sm font-semibold">{w.t}</p>
            <p className="mt-1.5 text-sm text-muted-foreground">{w.d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ============ OUTCOMES ============ */

const outcomes = [
  {
    t: "Operational Efficiency",
    before: "Departments run on separate systems and paper handoffs.",
    change: "FAIMA unifies OPD, IPD, diagnostics, pharmacy and billing on one data core.",
    after: "Fewer handoffs, less duplicate entry, faster throughput.",
  },
  {
    t: "Patient Experience",
    before: "Enquiries lost between calls, walk-ins and follow-ups.",
    change: "Call Agent CRM captures every conversation and schedules the next step.",
    after: "Continuous engagement from first contact to follow-up.",
  },
  {
    t: "Data Visibility",
    before: "Leadership waits on manual, month-old reports.",
    change: "Healthcare Analytics reads live operational and clinical activity.",
    after: "Real-time visibility for executives and department heads.",
  },
];

export function OutcomesSection() {
  return (
    <Section tone="dark">
      <SectionHeading
        tone="dark"
        eyebrow="Outcomes"
        title="Before. Transformation. Outcome."
        description="Illustrative transformation patterns FAIMA is designed to deliver. Verified customer results will be published as programmes complete."
      />
      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        {outcomes.map((o, i) => (
          <Reveal key={o.t} delay={i * 80}>
            <div className="glass-card h-full p-7">
              <h3 className="font-display text-lg font-semibold text-white">{o.t}</h3>
              <div className="mt-6 space-y-5">
                {[
                  { k: "Before", v: o.before },
                  { k: "Transformation", v: o.change },
                  { k: "Outcome", v: o.after },
                ].map((row) => (
                  <div key={row.k}>
                    <p className="text-[10px] tracking-[0.18em] text-cyan uppercase">{row.k}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/65">{row.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============ TESTIMONIALS PLACEHOLDER ============ */

export function TestimonialsSection() {
  const personas = [
    "Hospital Director",
    "Healthcare CEO",
    "Consultant Physician",
    "Hospital IT Director",
    "Operations Manager",
  ];
  return (
    <Section tone="muted">
      <SectionHeading
        align="center"
        eyebrow="Trusted by healthcare leaders"
        title="Voices From the Front Line — Coming Soon"
        description="We publish only verified customer statements. These slots are reserved for named healthcare leaders as programmes go live."
      />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {personas.map((p, i) => (
          <Reveal key={p} delay={i * 60}>
            <div className="h-full rounded-2xl border border-dashed border-border bg-card/60 p-6">
              <div className="size-9 rounded-full bg-accent" />
              <p className="mt-4 font-display text-sm text-gray-700 font-semibold">{p}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Verified testimonial pending publication.
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============ PRICING ============ */

export const plans = [
  {
    name: "Starter",
    tagline: "For clinics and single-site providers beginning digital transformation.",
    price: "Request a quote",
    features: [
      "Core HIS modules",
      "Appointments & OPD",
      "Pharmacy & billing basics",
      "Standard onboarding",
      "Email support",
    ],
    cta: "Contact Sales",
    featured: false,
  },
  {
    name: "Professional",
    tagline: "For hospitals and medical centers running full clinical operations.",
    price: "Custom pricing",
    features: [
      "Full HIS + IPD & wards",
      "Call Agent CRM",
      "Laboratory & radiology",
      "Healthcare analytics",
      "Implementation & training",
      "Priority support",
    ],
    cta: "Request Custom Quote",
    featured: true,
  },
  {
    name: "Enterprise",
    tagline: "For healthcare groups, networks and government organizations.",
    price: "Talk to an expert",
    features: [
      "Multi-hospital deployment",
      "AI diagnostics & automation",
      "API & systems integration",
      "Custom modules & workflows",
      "Dedicated success team",
      "Enterprise SLAs",
    ],
    cta: "Contact Sales",
    featured: false,
  },
];

export function PricingSection() {
  return (
    <Section id="pricing" tone="muted">
      <SectionHeading
        align="center"
        eyebrow="Pricing"
        title="Enterprise Pricing, Shaped Around Your Organization"
        description="Pricing depends on modules, users, facilities and implementation scope. Every engagement includes a structured deployment plan."
      />
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 80}>
            <div
              className={cn(
                "flex h-full flex-col rounded-3xl border p-8 transition-all duration-300",
                p.featured
                  ? "surface-dark border-transparent shadow-glow lg:-translate-y-3"
                  : "border-border bg-card hover:shadow-elevate",
              )}
            >
              {p.featured && <Eyebrow tone="dark">Most adopted</Eyebrow>}
              <h3
                className={cn(
                  "mt-4 font-display text-xl font-semibold text-neutral-900",
                  p.featured && "text-white",
                )}
              >
                {p.name}
              </h3>
              <p className={cn("mt-2 text-sm", p.featured ? "text-white/60" : "text-muted-foreground")}>
                {p.tagline}
              </p>
              <p
                className={cn(
                  "mt-6 font-display text-2xl font-semibold",
                  p.featured ? "text-cyan" : "text-electric",
                )}
              >
                {p.price}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li
                    key={f}
                    className={cn(
                      "flex items-start gap-2 text-sm",
                      p.featured ? "text-white/75" : "text-foreground/80",
                    )}
                  >
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-cyan" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant={p.featured ? "hero" : "default"}
                size="xl"
                className="mt-8 w-full"
              >
                <Link href="/book-demo">{p.cta}</Link>
              </Button>
            </div>
          </Reveal>
        ))}
      </div>
      <div id="services" className="mt-10 grid scroll-mt-28 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {["Modules", "Users", "Implementation", "Training", "Support", "Integration"].map((s) => (
          <div key={s} className="rounded-xl border border-border bg-secondary/40 p-4 text-center">
            <p className="text-xs text-gray-600 font-semibold tracking-wide uppercase">{s}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ============ FAQ ============ */

export function FaqSection() {
  const faqs = [
    {
      q: "Is FAIMA a single product or a platform?",
      a: "FAIMA is a platform. Hospital Information System, Call Agent CRM, IPD, laboratory, radiology, pharmacy, billing, AI diagnostics and analytics all run on one shared data core.",
    },
    {
      q: "Can we start with only a few modules?",
      a: "Yes. Most organizations begin with HIS and Call Agent CRM or IPD, then expand. Because modules share the same core, later additions do not require migration.",
    },
    {
      q: "How does FAIMA handle multi-hospital groups?",
      a: "Groups operate an enterprise control plane with facility-level configuration, consolidated analytics and role-based governance across entities.",
    },
    {
      q: "How is AI used inside the platform?",
      a: "AI runs inside daily workflows: call summarisation, smart scheduling, predictive demand and risk signals, decision support and automated reporting.",
    },
    {
      q: "Can FAIMA integrate with our existing systems?",
      a: "Yes. FAIMA is API-driven and designed to interoperate with existing hospital systems, devices and partner services.",
    },
  ];
  return (
    <Section tone="muted">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions Healthcare Leaders Ask"
          description="Still deciding? Book a demo and we will walk your team through the platform against your own workflows."
        />
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={`item-${i}`}>
              <AccordionTrigger className="text-left font-display text-neutral-700 text-md font-semibold">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}

/* ============ FINAL CTA ============ */

export function FinalCta() {
  return (
    <section className="surface-dark relative overflow-hidden py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-x-0 -bottom-40 h-[36rem] bg-[radial-gradient(60%_60%_at_50%_50%,oklch(0.62_0.18_250/0.35),transparent_70%)] blur-3xl" />
      <div className="container-x relative text-center">
        <Reveal>
          <Eyebrow tone="dark" className="mx-auto">
            Get started
          </Eyebrow>
          <h2 className="mx-auto mt-6 max-w-4xl text-3xl leading-[1.06] font-semibold text-white text-balance sm:text-5xl lg:text-6xl">
            Ready to Transform Your Healthcare Operations?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base text-white/60 lg:text-lg">
            Discover how FAIMA can help your organization build a smarter, more connected, AI-powered
            healthcare ecosystem.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero" size="xl">
              <Link href="/book-demo">
                Book a Demo <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="glass" size="xl">
              <SmartLink to="/book-demo" hash="expert">
                Talk to an Expert
              </SmartLink>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}