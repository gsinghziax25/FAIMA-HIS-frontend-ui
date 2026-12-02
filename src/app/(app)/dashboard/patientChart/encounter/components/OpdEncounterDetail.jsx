"use client";

import React from "react";
import {
  FiActivity, FiClipboard, FiCheckCircle, FiFileText, FiUser,
  FiAlertCircle, FiSearch, FiTool, FiSend, FiBookOpen, FiTarget, FiLogOut,
} from "react-icons/fi";

import { useT } from "@/lib/i18n/useT";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetVisitSummaryQuery } from "@/features/api/opdWorkflowApi";
import { usePatientByIdQuery } from "@/features/api/patientApi";

import { formatDateTime, StatusBadge, SectionCard, DocField, Badge, EmptyNote, inputSectionClass } from "./EncounterDetailShared";
import PatientBanner from "../../components/PatientBanner";
import { formatDate } from "@/utils/helpers";


/* ---------- small helpers ---------- */

const isEmpty = (v) =>
  v === null || v === undefined || (typeof v === "string" && v.trim() === "");

const Field = ({ label, value }) => (
  <div className="min-w-0">
    <div className="text-xs text-gray-500">{label}</div>
    <div className="text-sm text-gray-800 break-words">
      {isEmpty(value) ? "-" : <bdi>{value}</bdi>}
    </div>
  </div>
);

const FieldGrid = ({ items, cols = "md:grid-cols-3" }) => (
  <div className={`grid grid-cols-2 ${cols} gap-x-4 gap-y-2`}>
    {items.map(([label, value]) => (
      <Field key={label} label={label} value={value} />
    ))}
  </div>
);

const ItemCard = ({ children }) => (
  <div className="border border-gray-100 rounded-lg p-3 space-y-2">{children}</div>
);

const ItemHeader = ({ title, sub, right }) => (
  <div className="flex items-start justify-between gap-2 flex-wrap">
    <div>
      <span className="font-medium text-sm text-gray-800">{title}</span>
      {sub && <span className="text-xs text-gray-500 ms-2"><bdi>{sub}</bdi></span>}
    </div>
    {right && <div className="flex items-center gap-1.5">{right}</div>}
  </div>
);

const NormalBadge = ({ isNormal, t }) => (
  <Badge
    styles={
      isNormal
        ? "bg-green-50 text-green-700 border-green-200"
        : "bg-red-50 text-red-700 border-red-200"
    }
  >
    {isNormal ? t("opdEnc.normal") : t("opdEnc.abnormal")}
  </Badge>
);

const List = ({ items, empty, render }) =>
  items.length === 0 ? <EmptyNote>{empty}</EmptyNote> : <div className="space-y-3">{items.map(render)}</div>;

/* ---------- tabs ---------- */

const OverviewTab = ({ s, t }) => (
  <>
    <div className={inputSectionClass}>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h3 className="text-base font-semibold text-gray-800">
          {t("opdEnc.visit")} <bdi>{s.visit?.visitNumber}</bdi>
        </h3>
        <StatusBadge status={s.visit?.status} />
      </div>
      <FieldGrid
        cols="md:grid-cols-4"
        items={[
          [t("opdEnc.visitDate"), formatDateTime(s.visit?.visitDate)],
          [t("opdEnc.appointmentNo"), s.appointment?.appointmentNo],
          [t("opdEnc.appointmentTime"), s.appointment?.appointmentTime],
          [t("opdEnc.reason"), s.reasonForVisit || s.appointment?.reason],
          [t("opdEnc.token"), s.queue?.tokenNumber],
          [t("opdEnc.checkIn"), s.queue?.checkInTime],
          [t("opdEnc.waitTime"), s.queue?.waitTime],
          [t("opdEnc.triageSeverity"), s.triage?.severityName],
        ]}
      />
    </div>

    <SectionCard icon={<FiAlertCircle className="w-4 h-4" />} title={t("opdEnc.chiefComplaints")}>
      <List
        items={s.chiefComplaints}
        empty={t("opdEnc.chiefComplaintsEmpty")}
        render={(c) => (
          <ItemCard key={c.id}>
            <ItemHeader title={c.name} right={c.onsetType && <Badge>{c.onsetType}</Badge>} />
            <FieldGrid
              items={[
                [t("opdEnc.duration"), c.duration],
                [t("opdEnc.severity"), !isEmpty(c.severity) ? `${c.severity}/10` : null],
                [t("opdEnc.informant"), c.informantType],
              ]}
            />
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiActivity className="w-4 h-4" />} title={t("opdEnc.vitals.title")}>
      {s.vitals.length === 0 ? (
        <EmptyNote>{t("opdEnc.vitals.empty")}</EmptyNote>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {s.vitals.map((v) => (
            <div
              key={v.id}
              className={`border rounded-lg px-3 py-2 ${
                v.isAbnormal ? "border-red-200 bg-red-50" : "border-gray-100"
              }`}
            >
              <div className="text-xs text-gray-500">{v.type}</div>
              <div className={`font-semibold ${v.isAbnormal ? "text-red-700" : ""}`}>
                <bdi>{v.value} {v.unit}</bdi>
              </div>
              <div className="text-[11px] text-gray-400">
                <bdi>{v.minRange}–{v.maxRange}</bdi> · {formatDate(v.recordedAt)}
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  </>
);

const GE_SIGNS = ["pallor", "icterus", "cyanosis", "clubbing", "edema"];

const HistoryExamTab = ({ s, t }) => (
  <>
    <SectionCard icon={<FiFileText className="w-4 h-4" />} title={t("opdEnc.hpi.title")}>
      <List
        items={s.hpi}
        empty={t("opdEnc.hpi.empty")}
        render={(h) => {
          const extra = [
            "timeline", "onsetType", "location", "character", "associatedSymptoms",
            "aggravatingFactors", "alleviatingFactors", "radiation", "timing", "severity",
          ].filter((k) => !isEmpty(h[k]));
          return (
            <ItemCard key={h.id}>
              <DocField label={t("opdEnc.hpi.description")} value={h.description} />
              {extra.length > 0 && (
                <FieldGrid items={extra.map((k) => [t(`opdEnc.hpi.${k}`), h[k]])} />
              )}
            </ItemCard>
          );
        }}
      />
    </SectionCard>

    <SectionCard icon={<FiSearch className="w-4 h-4" />} title={t("opdEnc.ros.title")}>
      <List
        items={s.reviewOfSystems}
        empty={t("opdEnc.ros.empty")}
        render={(r) => (
          <ItemCard key={r.id}>
            <ItemHeader title={r.systemName} right={<NormalBadge isNormal={!r.hasSymptoms} t={t} />} />
            {(r.symptoms || r.notes) && (
              <p className="text-sm text-gray-700">{[r.symptoms, r.notes].filter(Boolean).join(" — ")}</p>
            )}
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiUser className="w-4 h-4" />} title={t("opdEnc.generalExam.title")}>
      <List
        items={s.generalExamination}
        empty={t("opdEnc.generalExam.empty")}
        render={(g) => (
          <div key={g.id} className="flex flex-wrap gap-2">
            {GE_SIGNS.map((sign) => (
              <Badge
                key={sign}
                styles={g[sign] ? "bg-red-50 text-red-700 border-red-200" : "bg-gray-50 text-gray-600 border-gray-200"}
              >
                {t(`opdEnc.generalExam.${sign}`)}: {g[sign] ? t("opdEnc.present") : t("opdEnc.absent")}
                {g[`${sign}Notes`] ? ` (${g[`${sign}Notes`]})` : ""}
              </Badge>
            ))}
          </div>
        )}
      />
    </SectionCard>

    {[
      // ["physicalExamination", "physicalExam"],
      ["systemExamination", "systemExam"],
    ].map(([key, i18n]) => (
      <SectionCard key={key} icon={<FiClipboard className="w-4 h-4" />} title={t(`opdEnc.${i18n}.title`)}>
        <List
          items={s[key]}
          empty={t(`opdEnc.${i18n}.empty`)}
          render={(e) => (
            <ItemCard key={e.id}>
              <ItemHeader
                title={e.systemName}
                sub={e.examinationTime && formatDateTime(e.examinationTime)}
                right={<NormalBadge isNormal={e.isNormal} t={t} />}
              />
              {(e.findings || e.abnormalFindings) && (
                <p className="text-sm text-gray-700">{e.abnormalFindings || e.findings}</p>
              )}
            </ItemCard>
          )}
        />
      </SectionCard>
    ))}
  </>
);

const AssessmentTab = ({ s, t }) => (
  <>
    <SectionCard icon={<FiClipboard className="w-4 h-4" />} title={t("opdEnc.diagnoses.title")}>
      <List
        items={s.diagnoses}
        empty={t("opdEnc.diagnoses.empty")}
        render={(d) => (
          <ItemCard key={d.id}>
            <ItemHeader
              title={d.name}
              sub={d.code}
              right={
                <>
                  {d.isPrimary && (
                    <Badge styles="bg-blue-50 text-blue-700 border-blue-200">
                      {t("opdEnc.diagnoses.primary")}
                    </Badge>
                  )}
                  {d.verificationStatus && <Badge>{d.verificationStatus}</Badge>}
                  {d.clinicalStatus && <StatusBadge status={d.clinicalStatus} />}
                </>
              }
            />
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiFileText className="w-4 h-4" />} title={t("opdEnc.consultation.title")}>
      <List
        items={s.assessmentAndPlan}
        empty={t("opdEnc.consultation.empty")}
        render={(c) => (
          <div key={c.id} className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap text-xs text-gray-500">
              <span>{t("opdEnc.consultation.author")}: {c.authorName || "-"}</span>
              <span>· {formatDateTime(c.consultationDate)}</span>
              {c.isSigned && (
                <Badge styles="bg-green-50 text-green-700 border-green-200">
                  {t("opdEnc.consultation.signedBy", { name: c.signedByName })} · {formatDateTime(c.signedAt)}
                </Badge>
              )}
            </div>
            <DocField label={t("opdEnc.consultation.subjective")} value={c.subjective} />
            <DocField label={t("opdEnc.consultation.objective")} value={c.objective} />
            <DocField label={t("opdEnc.consultation.assessment")} value={c.assessment} />
            <DocField label={t("opdEnc.consultation.plan")} value={c.opdPlan} />
            {c.amendmentText && (
              <div className="border-s-4 border-amber-400 bg-amber-50 rounded p-3">
                <p className="text-xs font-semibold text-amber-800">
                  {t("opdEnc.consultation.amendment")}
                  {c.amendmentReason && ` — ${c.amendmentReason}`}
                </p>
                <p className="text-sm text-gray-800 mt-1 whitespace-pre-line">{c.amendmentText}</p>
              </div>
            )}
          </div>
        )}
      />
    </SectionCard>
  </>
);

const OrdersTab = ({ s, t }) => (
  <>
    <SectionCard icon={<FiCheckCircle className="w-4 h-4" />} title={t("opdEnc.prescriptions.title")}>
      {s.prescriptions.length === 0 ? (
        <EmptyNote>{t("opdEnc.prescriptions.empty")}</EmptyNote>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-xs text-gray-500 uppercase border-b border-gray-200">
                {["medicine", "dosage", "frequency", "duration", "route", "instructions"].map((h) => (
                  <th key={h} className="py-2 pe-4 text-start">{t(`opdEnc.prescriptions.${h}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.prescriptions.map((p) => (
                <tr key={p.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2 pe-4 font-medium">{p.medicine}</td>
                  <td className="py-2 pe-4"><bdi>{p.dosage || "-"}</bdi></td>
                  <td className="py-2 pe-4">{p.frequencyName || "-"}</td>
                  <td className="py-2 pe-4"><bdi>{p.duration || "-"}</bdi></td>
                  <td className="py-2 pe-4">{p.route || "-"}</td>
                  <td className="py-2 pe-4">{p.instructions || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>

    <SectionCard icon={<FiFileText className="w-4 h-4" />} title={t("opdEnc.investigations.title")}>
      <List
        items={s.investigations}
        empty={t("opdEnc.investigations.empty")}
        render={(inv) => (
          <ItemCard key={inv.id}>
            <ItemHeader
              title={inv.name}
              sub={inv.orderNumber}
              right={
                <>
                  {inv.priority && <Badge>{inv.priority}</Badge>}
                  <StatusBadge status={inv.status} />
                </>
              }
            />
            <FieldGrid
              cols="md:grid-cols-4"
              items={[
                [t("opdEnc.investigations.category"), inv.category],
                [t("opdEnc.investigations.orderDate"), formatDateTime(inv.orderDate)],
                [t("opdEnc.investigations.referenceRange"), inv.referenceRange],
                [t("opdEnc.investigations.indication"), inv.indication],
              ]}
            />
            {inv.resultsText && <DocField label={t("opdEnc.investigations.results")} value={inv.resultsText} />}
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiTool className="w-4 h-4" />} title={t("opdEnc.procedures.title")}>
      <List
        items={s.procedures}
        empty={t("opdEnc.procedures.empty")}
        render={(p) => (
          <ItemCard key={p.id}>
            <ItemHeader title={p.name} sub={p.code} right={<StatusBadge status={p.status} />} />
            <FieldGrid
              cols="md:grid-cols-4"
              items={[
                [t("opdEnc.procedures.orderDate"), formatDateTime(p.orderDate)],
                [t("opdEnc.procedures.performedOn"), p.performedOn && formatDateTime(p.performedOn)],
                [t("opdEnc.procedures.laterality"), p.laterality],
                [t("opdEnc.procedures.anesthesia"), p.anesthesiaType],
              ]}
            />
            {p.cancellationReason && (
              <p className="text-xs text-red-600">
                {t("opdEnc.procedures.cancelReason")}: {p.cancellationReason}
              </p>
            )}
          </ItemCard>
        )}
      />
    </SectionCard>
  </>
);

const CarePlanTab = ({ s, t }) => (
  <>
    <SectionCard icon={<FiUser className="w-4 h-4" />} title={t("opdEnc.followUp.title")}>
      <List
        items={s.followUps}
        empty={t("opdEnc.followUp.empty")}
        render={(f) => (
          <ItemCard key={f.id}>
            <ItemHeader title={formatDate(f.followUpDate || f.date)} sub={f.method} right={<StatusBadge status={f.status} />} />
            {f.followUpReason && <p className="text-sm text-gray-700">{f.followUpReason}</p>}
            {f.appointment && (
              <FieldGrid
                items={[
                  [t("opdEnc.followUp.provider"), f.appointment.providerName],
                  [t("opdEnc.followUp.department"), f.appointment.departmentName],
                  [t("opdEnc.followUp.appointmentDate"), formatDate(f.appointment.appointmentDate)],
                ]}
              />
            )}
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiSend className="w-4 h-4" />} title={t("opdEnc.referrals.title")}>
      <List
        items={s.referrals}
        empty={t("opdEnc.referrals.empty")}
        render={(r) => (
          <ItemCard key={r.id}>
            <ItemHeader
              title={r.specialty}
              sub={r.referredProviderName || r.referredToFacility}
              right={
                <>
                  {r.priority && (
                    <Badge styles={r.priority === "Urgent" ? "bg-red-50 text-red-700 border-red-200" : undefined}>
                      {r.priority}
                    </Badge>
                  )}
                  <StatusBadge status={r.status} />
                </>
              }
            />
            <FieldGrid
              items={[
                [t("opdEnc.referrals.date"), formatDate(r.referralDate)],
                [t("opdEnc.referrals.expiry"), formatDate(r.expiryDate)],
                [t("opdEnc.referrals.reason"), r.reason],
              ]}
            />
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiTarget className="w-4 h-4" />} title={t("opdEnc.carePlan.title")}>
      <List
        items={s.carePlanGoals}
        empty={t("opdEnc.carePlan.empty")}
        render={(g) => (
          <ItemCard key={g.id}>
            <ItemHeader title={t("opdEnc.carePlan.target", { date: formatDate(g.targetDate) })} right={<StatusBadge status={g.status} />} />
            <DocField label={t("opdEnc.carePlan.goal")} value={g.goalText} />
            <DocField label={t("opdEnc.carePlan.measure")} value={g.measure} />
            {g.interventions?.length > 0 && (
              <ul className="space-y-1.5">
                {g.interventions.map((i) => (
                  <li key={i.id} className="text-sm flex items-start gap-2">
                    <Badge>{i.interventionType}</Badge>
                    <span className="flex-1">{i.interventionText}</span>
                    <StatusBadge status={i.status} />
                  </li>
                ))}
              </ul>
            )}
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiBookOpen className="w-4 h-4" />} title={t("opdEnc.education.title")}>
      <List
        items={s.patientEducation}
        empty={t("opdEnc.education.empty")}
        render={(e) => (
          <ItemCard key={e.id}>
            <ItemHeader title={e.materialTitle} sub={e.topic} />
            <FieldGrid
              items={[
                [t("opdEnc.education.method"), e.method],
                [t("opdEnc.education.understanding"), e.patientUnderstanding],
                [t("opdEnc.education.providedAt"), formatDateTime(e.providedAt)],
              ]}
            />
          </ItemCard>
        )}
      />
    </SectionCard>

    <SectionCard icon={<FiLogOut className="w-4 h-4" />} title={t("opdEnc.encounterSummary.title")}>
      <List
        items={s.outpatientEncounterSummary}
        empty={t("opdEnc.encounterSummary.empty")}
        render={(e) => (
          <ItemCard key={e.id}>
            <FieldGrid
              items={[
                [t("opdEnc.encounterSummary.disposition"), e.dischargeDisposition],
                [t("opdEnc.encounterSummary.acknowledged"), e.patientAcknowledged ? t("opdEnc.yes") : t("opdEnc.no")],
                [t("opdEnc.encounterSummary.providedAt"), formatDateTime(e.providedAt)],
              ]}
            />
            {["generalInstructions", "dietInstructions", "activityRestrictions", "warningSigns", "whenToSeekHelp"]
              .filter((k) => !isEmpty(e[k]))
              .map((k) => (
                <DocField key={k} label={t(`opdEnc.encounterSummary.${k}`)} value={e[k]} />
              ))}
          </ItemCard>
        )}
      />
    </SectionCard>
  </>
);

/* ---------- main ---------- */

const ARRAY_KEYS = [
  "vitals", "chiefComplaints", "hpi", "reviewOfSystems", "physicalExamination",
  "generalExamination", "systemExamination", "diagnoses", "assessmentAndPlan",
  "prescriptions", "investigations", "procedures", "followUps", "referrals",
  "patientEducation", "carePlanGoals", "outpatientEncounterSummary",
];

const normalize = (raw) => {
  const s = { ...raw };
  ARRAY_KEYS.forEach((k) => (s[k] = Array.isArray(raw?.[k]) ? raw[k] : []));
  return s;
};

const OpdEncounterDetail = ({ visitId, patientId }) => {
  const t = useT("chart");

  const { data: summaryResp, isLoading } = useGetVisitSummaryQuery(visitId, { skip: !visitId });
  const raw = summaryResp?.data ?? summaryResp;
  const resolvedPatientId = patientId ?? raw?.patient?.patientId;

  const { data: patientResp, isLoading: patientLoading } = usePatientByIdQuery(resolvedPatientId, {
    skip: !resolvedPatientId,
  });
  const patient = patientResp?.data ?? patientResp;

  const s = React.useMemo(() => (raw ? normalize(raw) : null), [raw]);

  if (isLoading || !s) return <TableSkeleton rows={6} columns={1} />;

  const tabs = [
    { value: "overview", label: t("opdEnc.tabs.overview"), count: s.vitals.length + s.chiefComplaints.length, Comp: OverviewTab },
    {
      value: "history",
      label: t("opdEnc.tabs.history"),
      count: s.hpi.length + s.reviewOfSystems.length + s.physicalExamination.length + s.generalExamination.length + s.systemExamination.length,
      Comp: HistoryExamTab,
    },
    { value: "assessment", label: t("opdEnc.tabs.assessment"), count: s.diagnoses.length + s.assessmentAndPlan.length, Comp: AssessmentTab },
    { value: "orders", label: t("opdEnc.tabs.orders"), count: s.prescriptions.length + s.investigations.length + s.procedures.length, Comp: OrdersTab },
    {
      value: "care",
      label: t("opdEnc.tabs.care"),
      count: s.followUps.length + s.referrals.length + s.carePlanGoals.length + s.patientEducation.length,
      Comp: CarePlanTab,
    },
  ];

  return (
    <div className="space-y-4">
      <PatientBanner patient={patient} fallback={s.patient} isLoading={patientLoading} />

      <Tabs defaultValue="overview">
        <TabsList>
          {tabs.map(({ value, label, count }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              {count > 0 && (
                <span className="ms-1.5 rounded-full bg-gray-100 px-1.5 text-xs text-gray-600">{count}</span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map(({ value, Comp }) => (
          <TabsContent key={value} value={value} className="space-y-4 pt-2">
            <Comp s={s} t={t} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default OpdEncounterDetail;