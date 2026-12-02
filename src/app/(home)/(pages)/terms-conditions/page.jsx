"use client";

import { useEffect, useRef, useState } from "react";
import { Footer } from "../../components/site/Footer";
import Link from "next/link";

const EFFECTIVE_DATE = "[Effective date]";
const DESKTOP = "(min-width: 1024px)";

const SECTIONS = [
  {
    id: "scope",
    title: "Parties, Acceptance and Scope",
    body: [
      'These Terms & Conditions govern access to FAIMA software products provided ("FAIMA", "we", "us") to the subscribing hospital, clinic, company or other legal entity ("Customer", "you"). An individual accepting these Terms represents that they have authority to bind the Customer. These Terms apply to FAIMA Hospital Information System ("HIS") and FAIMA CRM AI (each a "Service"), including their authorized modules, APIs, updates and support, subject to the signed order form or subscription agreement ("Order").',
      'If terms conflict, the following order applies unless expressly agreed otherwise: (1) signed Order or negotiated master agreement; (2) applicable Data Processing Agreement ("DPA") and jurisdiction-specific health-data addendum for data-processing issues; (3) service-level or support schedule; (4) these Terms; (5) published product documentation. Mandatory law prevails to the extent applicable.',
    ],
  },
  {
    id: "subscription",
    title: "Subscription, Permitted Use and Users",
    body: [
      "Subject to payment and these Terms, FAIMA grants the Customer a limited, non-exclusive, non-transferable right during the subscription term to access and use the licensed Services for the Customer's internal business or healthcare operations, within the user, facility, volume, geography and feature limits stated in the Order. The Customer must assign named users, protect credentials, promptly revoke departed users, and configure role-based access in accordance with least-privilege principles. The Customer is responsible for activities through its accounts except to the extent resulting from FAIMA's breach.",
      "Customer shall not resell, sublicense, reverse engineer except as law permits, circumvent usage controls, introduce malware, access another tenant's data, use the Services unlawfully, or use features outside their documented purpose. Reasonable security testing requires prior written coordination with FAIMA.",
    ],
  },
  {
    id: "implementation",
    title: "Implementation, Integrations and Changes",
    body: [
      "Implementation, configuration, migration, training, custom development, interfaces and go-live acceptance shall follow the Order or statement of work. Customer shall provide accurate source data, qualified decision-makers, clinical workflow sign-off, test environments and timely approvals. Changes to scope, milestones or fees require documented agreement. Third-party systems, payment gateways, telephony, messaging and government exchanges may have separate terms, charges and service dependencies. FAIMA does not warrant uninterrupted third-party availability.",
    ],
  },
  {
    id: "his",
    title: "FAIMA HIS: Healthcare-Specific Obligations",
    body: [
      "The HIS supports administrative and clinical workflows such as patient registration, appointments, encounters, orders, documentation, medication workflows, pharmacy, laboratory, radiology, admissions, discharge, inventory and billing, only as licensed/configured. It is a support system, not a replacement for professional medical judgment, licensed clinical personnel, local hospital policy or required independent checks.",
    ],
    list: [
      { label: "Clinical responsibility", text: "Customer and its licensed professionals remain responsible for diagnosis, treatment, prescriptions, drug-allergy and interaction checks, patient identification, documentation accuracy, clinical review and patient safety decisions." },
      { label: "Configuration and validation", text: "Customer shall validate formularies, clinical content, reference ranges, order sets, units, coding, prices, taxes, insurance rules, interfaces and critical alerts before production use and after material changes." },
      { label: "Records and access", text: "Customer determines lawful patient access, amendment and retention rules, emergency or break-glass access, consent practices and medical-record release procedures, subject to law and written specifications." },
      { label: "Continuity", text: "Customer shall maintain appropriate emergency, downtime, disaster and manual-care procedures, including independent means to continue urgent care when the Service or connectivity is unavailable." },
      { label: "Regulated functionality", text: "No feature is represented as a certified medical device, approved clinical decision-support product or compliant national reporting solution unless expressly identified with applicable evidence in the Order." },
    ],
  },
  {
    id: "crm-ai",
    title: "FAIMA CRM AI: Communications and AI-Specific Obligations",
    body: [
      "CRM AI may support lead management, customer records, pipelines, campaigns, communications, analytics, recommendations, AI-assisted content and automation, to the extent enabled under the Order. Generated text, summaries, predictions, classifications and recommendations can be inaccurate, incomplete or biased. The Customer must review consequential outputs before reliance, publication or action.",
    ],
    list: [
      { label: "Lawful outreach", text: "Customer is responsible for appropriate notice, consent or other lawful basis, suppression and opt-out lists, marketing preferences, permitted contact hours, and applicable email, SMS, voice and telemarketing requirements." },
      { label: "Human oversight", text: "Customer shall maintain human approval where AI outputs affect legal rights, significant customer treatment, financial terms, health-related matters or other high-impact decisions; automated decisions require separate assessment where regulated." },
      { label: "AI disclosures", text: "Customer must provide legally required disclosures that communications or content are AI-generated or AI-assisted, including recording/call disclosures when applicable." },
      { label: "Restricted data", text: "Do not enter patient information, payment-card data, sensitive personal data or confidential third-party content into CRM AI features unless the particular feature and applicable DPA expressly authorize that category and processing purpose." },
    ],
    after: [
      "The availability of AI providers, model versions, prompts, usage caps, inference regions and any opt-out from provider training must be documented in the Order/DPA and approved subprocessor list; these Terms do not promise a particular provider or model.",
    ],
  },
  {
    id: "data",
    title: "Customer Data, Privacy and Confidentiality",
    body: [
      '"Customer Data" means data submitted to or processed through the Services by or for Customer, including patient, staff, lead and contact data. As between the parties, Customer retains its rights in Customer Data. Customer grants FAIMA the limited rights needed to host, process, transmit, back up and support that data to provide contracted Services and fulfill legal duties. Customer is responsible for providing required privacy notices, obtaining appropriate permissions and maintaining a lawful basis for collection and processing.',
      "For personal data processed on Customer's documented instructions, the parties shall enter into a DPA specifying controller/processor or equivalent roles, processing purposes, categories of persons and data, technical and organizational safeguards, subprocessors, cross-border transfers, breach cooperation, data-subject requests, retention and return/deletion. Where FAIMA independently determines a processing purpose, that purpose must be separately disclosed and supported by an appropriate legal basis.",
      "Each party shall protect the other's non-public business, technical and personal information using reasonable care, use it only for authorized purposes, and disclose it only to personnel/advisers with a need to know and confidentiality obligations, or as law requires. Confidentiality does not cover information lawfully public, independently developed or rightfully obtained without restrictions.",
    ],
  },
  {
    id: "security",
    title: "Security, Incidents and Backup",
    body: [
      "FAIMA will maintain security safeguards appropriate to the nature of its Services and the agreed security schedule, potentially including access management, authentication, encryption, logging, vulnerability management, personnel controls and backups where contracted. Exact controls, recovery targets (RPO/RTO), residency, audit reports, penetration-testing access and service-level commitments must be specified in the Order or security annex. Customer shall secure endpoints, local networks, staff access and its own integrated systems.",
      "Each party shall promptly notify the other through designated incident channels of confirmed security incidents affecting Customer Data, consistent with the DPA and applicable law. Timelines, investigation cooperation, regulatory notifications and remediation responsibilities shall be defined in the DPA. Neither party may make unverified assertions about a breach or the other party's fault.",
    ],
  },
  {
    id: "fees",
    title: "Fees, Taxes, Renewal and Suspension",
    body: [
      "Fees, billing cycle, implementation charges, usage allowances, overage prices, payment terms, currency, taxes, renewal term and any price adjustment mechanism shall be stated in the Order. Fees are non-refundable except as expressly agreed or required by law. Uncontested overdue amounts may accrue lawful charges specified in the Order. FAIMA may suspend affected access after reasonable written notice for material non-payment or serious security risk, provided emergency measures may occur without prior notice when necessary to contain imminent harm. FAIMA will seek to limit suspension and restore service once resolved.",
    ],
  },
  {
    id: "availability",
    title: "Availability, Support and Maintenance",
    body: [
      'FAIMA will provide the support tier, channels, hours, severity definitions, response targets, availability objective, planned maintenance notices, exclusions and remedies stated in a Service Level Agreement ("SLA") or Order. In the absence of an agreed SLA, no specific uptime percentage or response time is guaranteed. Scheduled maintenance, force majeure, internet/provider failures and Customer-caused issues shall be handled as defined in the SLA.',
    ],
  },
  {
    id: "ip",
    title: "Intellectual Property and Feedback",
    body: [
      "FAIMA and its licensors retain ownership of software, models, interfaces, product documentation, improvements and related intellectual property. Customer retains ownership of its data and materials. Customer permits FAIMA to use voluntarily provided product feedback to improve Services without identifying Customer or revealing confidential information. No party receives rights beyond those expressly granted. Third-party components remain subject to applicable third-party licenses.",
    ],
  },
  {
    id: "warranties",
    title: "Warranties and Disclaimers",
    body: [
      "FAIMA warrants that it will provide the Services with reasonable professional skill and care and materially in accordance with agreed documentation during the paid term. Customer shall notify FAIMA of material nonconformity within a reasonable time and cooperate in verification. FAIMA will use commercially reasonable efforts to correct it or provide a reasonable workaround; if it cannot, Customer may terminate the affected Service and receive a pro-rata refund of prepaid unused fees, subject to the Order.",
      "Except for express warranties and non-excludable legal rights, the Services and AI outputs are provided without guarantees of error-free operation, specific clinical or commercial outcomes, uninterrupted third-party services or suitability for unsupported uses. No disclaimer excuses FAIMA from mandatory statutory obligations, fraud or other liability that cannot lawfully be excluded.",
    ],
  },
  {
    id: "liability",
    title: "Liability and Indemnification",
    body: [
      "Subject to applicable law and the negotiated Order, each party's aggregate contractual liability arising during a rolling 12-month period is proposed to be capped at fees paid or payable for the affected Services in that period. [This cap is a negotiation placeholder and requires legal approval.] Neither party is liable for indirect or consequential losses, lost profits or business opportunity except where exclusion is unlawful. Proposed carve-outs from a general cap include fraud, willful misconduct, unpaid fees, IP infringement indemnities and liabilities that cannot legally be limited; data protection/confidentiality liability requires a separately agreed cap or treatment.",
      "FAIMA will defend third-party claims that the unmodified Service infringes their intellectual property rights and pay finally awarded amounts or approved settlements, subject to prompt notice, control of defense and cooperation. FAIMA may modify, replace or license affected functionality; if not reasonably possible, terminate affected access and refund prepaid unused fees. Customer will defend claims arising from its unlawful Customer Data or unauthorized use, to the extent caused by Customer. Specific exclusions and procedures must be finalized in a signed agreement.",
    ],
  },
  {
    id: "termination",
    title: "Term, Termination and Exit",
    body: [
      "The agreement begins on the effective date specified in the Order and continues for the subscribed term and any agreed renewals. Either party may terminate for material breach not cured within [30] days after written notice, or immediately for insolvency where allowed by law or a breach incapable of cure. On expiry or termination, access ends, but accrued fees, confidentiality, IP, liability and other surviving provisions continue.",
      "Customer must have a defined exit process: export formats, assistance rates, read-only period where available, backup retention, secure deletion timeline, legal holds and certification of deletion should be stated in the DPA/exit schedule.",
      "FAIMA will return or delete Customer Data pursuant to that schedule and applicable legal retention obligations. Customer should arrange data export before the contracted access period ends.",
    ],
  },
  {
    id: "compliance",
    title: "Regulatory Compliance and Restricted Use",
    body: [
      "Each party shall comply with laws applicable to its own obligations, including applicable privacy, healthcare, cybersecurity, consumer protection, anti-bribery and sanctions requirements. The Customer is responsible for professional licensing, clinic/hospital authorizations, medical record retention, patient notices and local workflows. Where relevant, jurisdiction-specific agreements may be needed for Saudi PDPL requirements, US HIPAA business associate arrangements, EU/UK processor obligations, cross-border transfers and local data hosting. Signing these Terms alone does not establish statutory compliance.",
    ],
  },
  {
    id: "general",
    title: "General Provisions",
    body: [
      "Neither party may assign the agreement without the other's consent, not unreasonably withheld, except to an affiliate or as part of a reorganization or sale where obligations are assumed and data protections maintained. Neither party is responsible for delay caused by events outside reasonable control, excluding payment obligations, provided it notifies the other and mitigates disruption. Invalid terms are severed without invalidating the remainder. Failure to enforce a term is not waiver. Changes to these Terms for an existing paid Order require the notice and acceptance procedure stated in the Order; material adverse changes should not apply retroactively without agreement.",
    ],
  },
//   {
//     id: "schedules",
//     title: "Schedules",
//     list: [
//       { label: "Schedule A - Commercial Order", text: "Legal entities, products/modules, facilities and users, term, fees, taxes, renewal, hosting location and support tier." },
//       { label: "Schedule B - Data Processing Agreement", text: "Categories of data, processing roles, instructions, subprocessors, AI providers, international transfers, security controls, breach timelines, retention/deletion and audit rights." },
//       { label: "Schedule C - HIS Clinical/Operational Matrix", text: "Included clinical functions, patient safety controls, migration, interfaces, testing and customer sign-off responsibilities." },
//       { label: "Schedule D - SLA and Business Continuity", text: "Service hours, uptime, maintenance, incident response, RPO/RTO, backup and disaster recovery tests." },
//       { label: "Schedule E - CRM AI Acceptable Use", text: "Outreach consent, suppression, AI review, usage limits, prohibited automated decisions, recording and third-party messaging charges." },
//     ],
//   },
];

// Highlights unfilled [placeholders] so they're easy to spot before launch
function Text({ children }) {
  return children.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") ? (
      <mark key={i} className="rounded bg-amber-100 px-1 text-amber-900">{part}</mark>
    ) : (
      part
    )
  );
}

function Paragraphs({ items }) {
  return items?.map((p, i) => (
    <p key={i} className="leading-7 text-slate-600"><Text>{p}</Text></p>
  ));
}

function TocLinks({ active, onClick }) {
  return (
    <ol className="space-y-1 text-sm">
      {SECTIONS.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            onClick={onClick}
            className={`flex gap-2 rounded-md px-3 py-1.5 transition-colors ${
              active === s.id
                ? "bg-red-50 font-medium text-red-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span className="w-5 shrink-0 tabular-nums text-slate-400">{i + 1}.</span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

export default function TermsPage() {
  const [active, setActive] = useState(SECTIONS[0].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const scrollRef = useRef(null);

  // Desktop: the content panel scrolls. Mobile: the window scrolls.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    let observer;
    let target;

    const onScroll = () => {
      const y = mq.matches ? scrollRef.current.scrollTop : window.scrollY;
      setShowTop(y > 600);
    };

    const setup = () => {
      observer?.disconnect();
      target?.removeEventListener("scroll", onScroll);

      const root = mq.matches ? scrollRef.current : null;
      target = root ?? window;

      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.find((e) => e.isIntersecting);
          if (visible) setActive(visible.target.id);
        },
        { root, rootMargin: "-10% 0px -70% 0px" }
      );
      SECTIONS.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el) observer.observe(el);
      });
      target.addEventListener("scroll", onScroll, { passive: true });
    };

    setup();
    mq.addEventListener("change", setup);
    return () => {
      observer?.disconnect();
      target?.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", setup);
    };
  }, []);

  const scrollToTop = () => {
    const el = window.matchMedia(DESKTOP).matches ? scrollRef.current : window;
    el.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="/" aria-label="FAIMA home">
            <img src="/images/logo.png" alt="FAIMA" className="h-12 w-auto sm:h-12" />
          </a>

          <div className="flex gap-4">
            <Link href={"/"} className="text-slate-500 hover:text-red-600">Home</Link>
          <span className="text-sm font-medium text-slate-500">Terms &amp; Conditions</span>
          </div>
        </div>
      </header>

      {/* Fixed-height split view on desktop */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[280px_1fr] lg:gap-12 lg:px-8">
        <aside className="hidden lg:block lg:overflow-y-auto lg:py-10">
          <nav aria-label="Table of contents">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              On this page
            </p>
            <TocLinks active={active} />
          </nav>
        </aside>

        <main ref={scrollRef} className="min-w-0 scroll-smooth py-8 lg:overflow-y-auto lg:py-10 lg:pr-2">
          {/* Title */}
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-red-600">Legal</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-3 text-base text-slate-600 sm:text-lg">
              Hospital Information System (HIS) | CRM AI
            </p>
            {/* <p className="mt-3 text-sm text-slate-500">
              Effective date: <Text>{EFFECTIVE_DATE}</Text>
            </p> */}
          </div>

          {/* Mobile TOC */}
          <div className="mb-8 lg:hidden">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm"
            >
              On this page
              <svg className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {menuOpen && (
              <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                <TocLinks active={active} onClick={() => setMenuOpen(false)} />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            {SECTIONS.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                className="scroll-mt-24 border-b border-slate-100 py-8 first:pt-0 last:border-0 last:pb-0 lg:scroll-mt-6"
              >
                <h2 className="flex gap-3 text-xl font-semibold text-slate-900 sm:text-2xl">
                  <span className="text-red-600">{i + 1}.</span>
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4">
                  <Paragraphs items={s.body} />
                  {s.list && (
                    <ul className="space-y-3">
                      {s.list.map((item, j) => (
                        <li key={j} className="flex gap-3 leading-7 text-slate-600">
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                          <span>
                            {item.label && <strong className="font-semibold text-slate-800">{item.label}: </strong>}
                            <Text>{item.text}</Text>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Paragraphs items={s.after} />
                </div>
              </section>
            ))}
          </div>
        </main>
      </div>

      <Footer />

      {/* Back to top */}
      {showTop && (
        <button
          onClick={scrollToTop}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-40 rounded-full bg-red-600 p-3 text-white shadow-lg transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}
    </div>
  );
}