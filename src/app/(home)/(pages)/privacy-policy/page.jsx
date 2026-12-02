"use client";

import { useEffect, useRef, useState } from "react";
import { Footer } from "../../components/site/Footer";
import Link from "next/link";

const EFFECTIVE_DATE = "[Effective date]";

const SECTIONS = [
  {
    id: "about",
    title: "About this Policy",
    body: [
      'This Privacy Policy explains how FAIMA handles personal data in connection with FAIMA websites, demonstrations, support, commercial relationships, and FAIMA software products, including its Customer Relationship Management platform ("FAIMA CRM") and Hospital Information System ("FAIMA HIS") (together, the "Services"). It applies to customer administrators, authorized users, prospective customers, business contacts and, where relevant, patients and other individuals whose information is processed through the Services.',
      "FAIMA HIS is software used by healthcare organizations; it is not itself a hospital or a medical-care provider. A healthcare provider may have its own privacy notice governing clinical data collection and treatment.",
    ],
  },
  {
    id: "controllers",
    title: "Who Controls the Data",
    list: [
      {
        label: "Customer-controlled data",
        text: 'For patient records, appointments, prescriptions, encounters, billing, hospital staff information and CRM lead/customer records uploaded or entered by a customer, the customer typically decides why and how the data is used (the "controller" or equivalent role). FAIMA generally processes such data on the customer\'s documented instructions as a service provider/processor, subject to contract and law.',
      },
      {
        label: "FAIMA-controlled data",
        text: "FAIMA generally determines purposes for its own prospect outreach, sales inquiries, website operation, subscription administration, account contacts, support, product security and lawful business communications.",
      },
      {
        label: "Role exceptions",
        text: "Actual roles vary by deployment, contractual arrangements and law. Where FAIMA separately determines a purpose, it must identify that use and its legal basis. Customer privacy notices and agreements may provide additional information.",
      },
    ],
  },
  {
    id: "data-we-process",
    title: "Personal Data We May Process",
    list: [
      {
        label: "Business, account and user data",
        text: "Names, work contact details, organization, job title, account identifiers, permissions, login and authentication events, support tickets and communications.",
      },
      {
        label: "CRM data",
        text: "Leads, contacts, company details, sales opportunities, lead sources, tags, pipeline stages, interaction histories, notes, campaign preferences and communications metadata/content supplied by a customer.",
      },
      {
        label: "HIS and healthcare data",
        text: "Patient identifiers, demographics, contact details, medical-record numbers, appointments, diagnoses, allergies, medications, prescriptions, laboratory/radiology results, clinical documentation, admissions, ward/bed assignments, insurance and payment/billing records, where enabled by the hospital.",
      },
      {
        label: "Technical data",
        text: "Device/browser characteristics, IP addresses, cookies or similar technologies, usage events, audit logs, error reports and security signals as applicable.",
      },
      {
        label: "Integration data",
        text: "Information exchanged through customer-enabled interfaces with laboratories, pharmacies, payment processors, insurers, health-information exchanges, messaging providers and other systems.",
      },
    ],
    after: [
      "The exact fields depend on the modules purchased, configuration, integrations and the information customers choose to process. Health data and certain identifiers are sensitive and require heightened safeguards.",
    ],
  },
  {
    id: "use",
    title: "How and Why Data Is Used",
    list: [
      {
        text: "Deliver configured CRM and HIS functions, including clinical workflows, scheduling, medication management, patient registration, operational reporting, lead management and customer communications.",
      },
      {
        text: "Authenticate users, administer accounts and permissions, maintain audit trails, support integrations, process instructions and troubleshoot service issues.",
      },
      {
        text: "Protect Services against unauthorized access, misuse, fraud, operational failures and cybersecurity threats.",
      },
      {
        text: "Manage contracts, subscriptions, invoices, customer relationships and support, and communicate service notices.",
      },
      {
        text: "Improve reliability and usability using appropriately governed telemetry, aggregated or de-identified information where feasible and lawful.",
      },
      {
        text: "Meet applicable legal, regulatory, recordkeeping, reporting and lawful disclosure obligations.",
      },
    ],
    after: [
      "FAIMA will not use customer patient records or confidential CRM content for unrelated marketing, targeted advertising, or training general-purpose AI models unless a separate valid legal basis, required permissions and contractual authorization support that use. [Verify AI features, model providers, training settings and any exceptions before publication.]",
    ],
  },
  {
    id: "legal-bases",
    title: "Legal Bases and Permissions",
    body: [
      "Depending on applicable law and FAIMA's role, processing may rely on contract performance, compliance with legal obligations, consent where required, or another legally recognized basis. For sensitive health data, additional conditions and safeguards may be necessary. Healthcare customers are responsible for establishing a lawful basis for their clinical and administrative activities and providing required notices; FAIMA assists as required by contract and law. Consent is not assumed merely because a person visits a website or uses a hospital system.",
    ],
  },
  {
    id: "disclosure",
    title: "Access, Disclosure and Recipients",
    body: [
      "Data may be accessed by authorized customer personnel according to customer-defined roles, and by appropriately authorized FAIMA personnel or vendors only to the extent needed for service delivery, security or support. Categories of recipients may include hosting providers, cloud infrastructure, identity providers, helpdesk tools, communications providers, payment partners, implementation partners and approved integration endpoints. Disclosure may also occur where legally required or in a lawful corporate transaction subject to applicable safeguards.",
      "FAIMA does not treat customer-uploaded patient or CRM records as information it may freely sell or disclose.",
    ],
  },
  {
    id: "security",
    title: "Security and Confidentiality",
    body: [
      "FAIMA aims to apply security measures proportionate to the sensitivity of the data and the deployment environment. Depending on the deployed service, these may include role-based access controls, authentication safeguards, encryption in transit and at rest, tenant separation, access and audit logs, backup/recovery procedures, security monitoring, vulnerability management, staff confidentiality commitments, and incident-response procedures. These are control categories to verify, not an assertion that every control is already implemented. Customer organizations must also manage their authorized users, passwords, permissions, workstations, local networks and lawful access to health records.",
    ],
  },
  {
    id: "retention",
    title: "Retention, Return and Deletion",
    body: [
      "Customer-controlled CRM and HIS data is retained according to customer instructions, the service agreement and applicable medical-record, financial, audit and other legal retention requirements. Upon termination, the parties' contract should specify export, return, deletion, backup expiry and legally required preservation. FAIMA's own account, sales and support data is retained only as necessary for stated purposes and legitimate records obligations.",
    ],
  },
  {
    id: "transfers",
    title: "Hosting and International Transfers",
    body: [
      "FAIMA or its authorized providers may host, access or support data in the locations agreed with customers. Cross-border transfers, remote support access and third-party hosting must be assessed against applicable restrictions and protected by required legal and technical safeguards.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies, Analytics and Communications",
    body: [
      "FAIMA websites and user portals may use essential session/security technologies and, where enabled, optional analytics cookies. Any non-essential technologies should be disclosed in a separate cookie notice or preference mechanism where required. Operational service messages may be necessary; promotional CRM communications must follow applicable consent, opt-out and anti-spam requirements. Hospitals and CRM customers are responsible for configuring their campaigns and honoring recipients' preferences.",
    ],
  },
  {
    id: "ai",
    title: "AI, Automation and Automated Decisions",
    body: [
      "If optional AI or automation features are enabled, their data flows, providers, purposes, retention and human-review controls should be described in a module-specific notice or product documentation. FAIMA should not send identifiable patient data to an external AI provider without appropriate authorization, safeguards and a lawful basis. Clinical outputs, if any, should be reviewed by qualified healthcare professionals and are not a substitute for clinical judgment.",
    ],
  },
  {
    id: "rights",
    title: "Individual Privacy Rights",
    body: [
      "Subject to local law, individuals may have rights to be informed, access information, request correction or deletion, obtain a copy, withdraw consent where applicable, object to certain processing, and complain to a competent authority. Some rights may be limited by medical-record retention, patient safety, legal duties and other statutory exceptions.",
      "For patient records or CRM records held on behalf of a hospital or customer, individuals should first contact that organization. FAIMA will reasonably assist the customer with verified requests as required by contract and law. For FAIMA's own business-contact data, requests may be sent to [saleh.alsayari@focuscoltd.com]. FAIMA may verify identity before responding.",
    ],
  },
  {
    id: "children",
    title: "Children and Patient Records",
    body: [
      "FAIMA HIS may process records concerning minors where a healthcare customer lawfully provides care and maintains the records. The healthcare customer is responsible for parental/guardian authority and other protections where required. FAIMA's own marketing and business-facing Services are not directed to children.",
    ],
  },
  {
    id: "incidents",
    title: "Incidents and Notifications",
    body: [
      "FAIMA will maintain appropriate incident-response arrangements and notify affected customers, regulators or individuals where required by applicable law and contract. Timing, scope, escalation contacts and responsibilities should be established in the service agreement and incident-response plan.",
    ],
  },
  {
    id: "saudi-law",
    title: "Saudi Arabia and Other Applicable Laws",
    body: [
      "For processing subject to Saudi Arabian law, FAIMA and its customers should assess the Saudi Personal Data Protection Law (PDPL), its Implementing Regulations, rules for transfers outside the Kingdom, and relevant health-sector confidentiality and health-information exchange requirements. Other jurisdictions may impose additional rules, including local healthcare privacy, data protection, consent and breach-notification obligations. This Policy does not replace country-specific notices, customer data-processing agreements or regulatory assessments.",
    ],
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    body: [
      "We may revise this Policy to reflect changes in products, processing practices or applicable law. A new effective date will be shown when changes are issued, and material changes will be communicated as required by law or contract.",
    ],
  },
];

// Highlights unfilled [placeholders] so they're easy to spot before launch
function Text({ children }) {
  return children.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") ? (
      <mark key={i} className="rounded bg-amber-100 px-1 text-amber-900">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function Paragraphs({ items }) {
  return items?.map((p, i) => (
    <p key={i} className="leading-7 text-slate-600">
      <Text>{p}</Text>
    </p>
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
            <span className="w-5 shrink-0 tabular-nums text-slate-400">
              {i + 1}.
            </span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

const DESKTOP = "(min-width: 1024px)";

export default function PrivacyPage() {
  const [active, setActive] = useState(SECTIONS[0].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const scrollRef = useRef(null);

  // Desktop: the content panel is the scroll container. Mobile: the window.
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
            <img
              src="/images/logo.png"
              alt="FAIMA"
              className="h-12 w-auto sm:h-12"
            />
          </a>
          <div className="flex gap-4 ">
            <Link href={"/"} className="text-slate-500 hover:text-red-600">Home</Link>
            <span className="text-sm font-medium text-slate-500">
              Privacy Policy
            </span>
          </div>
        </div>
      </header>

      {/* Fixed-height split view on desktop */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[280px_1fr] lg:gap-12 lg:px-8">
        {/* Sidebar: stays put; scrolls internally only if the TOC is taller than the screen */}
        <aside className="hidden lg:block lg:overflow-y-auto lg:py-10">
          <nav aria-label="Table of contents">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              On this page
            </p>
            <TocLinks active={active} />
          </nav>
        </aside>

        {/* Scrollable content */}
        <main
          ref={scrollRef}
          className="min-w-0 scroll-smooth py-8 lg:overflow-y-auto lg:py-10 lg:pr-2"
        >
          {/* Title */}
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-red-600">
              Legal
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-base text-slate-600 sm:text-lg">
              CRM and Hospital Information System (HIS)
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
              <svg
                className={`h-4 w-4 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            {menuOpen && (
              <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
                <TocLinks active={active} onClick={() => setMenuOpen(false)} />
              </div>
            )}
          </div>

          {/* Policy content */}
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
                        <li
                          key={j}
                          className="flex gap-3 leading-7 text-slate-600"
                        >
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                          <span>
                            {item.label && (
                              <strong className="font-semibold text-slate-800">
                                {item.label}:{" "}
                              </strong>
                            )}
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
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
