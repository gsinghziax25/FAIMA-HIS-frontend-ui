"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ClipboardCheck,
  Plus,
  Loader2,
  ActivityIcon,
} from "lucide-react";

import {
  useGetSystemExaminationByVisitQuery,
  useAddSystemExaminationMutation,
  useUpdateSystemExaminationMutation,
  useGetGeneralExaminationByVisitQuery,
  useAddGeneralExaminationMutation,
  useUpdateGeneralExaminationMutation,
} from "@/features/api/opdWorkflowApi";
import { buildCreatePayload, buildUpdatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useDirection } from "@/context/DirectionContext";
import { Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader } from "@/components/ui/drawer";
import {
  EXAM_SYSTEMS,
  EXAM_NORMAL_DEFAULTS,
  COMMON_EXAM_SYSTEMS,
} from "../constants/examSystems";

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100";
const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";
const filterClass =
  "h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 outline-none focus:border-slate-300";

// ── Toggle switch ──
const Toggle = ({
  checked,
  onChange,
  onLabel,
  offLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  onLabel: string;
  offLabel: string;
}) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition ${
      checked
        ? "border-blue-200 bg-blue-50 text-blue-700"
        : "border-slate-200 bg-slate-50 text-slate-500"
    }`}
  >
    {checked ? onLabel : offLabel}
    <span
      className={`relative h-5 w-9 rounded-full transition ${
        checked ? "bg-blue-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
          checked ? "start-4" : "start-0.5"
        }`}
      />
    </span>
  </button>
);

const Pill = ({ tone, children }: { tone: "green" | "red" | "orange" | "slate"; children: ReactNode }) => {
  const map: Record<string, string> = {
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    orange: "bg-orange-100 text-orange-700",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${map[tone]}`}>
      {children}
    </span>
  );
};

const EmptySection = ({
  icon: Icon,
  title,
  description,
  tone = "blue",
}: {
  icon: any;
  title: string;
  description: string;
  tone?: "blue" | "green";
}) => {
  const toneMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-400",
    green: "bg-green-50 text-green-400",
  };
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <div className={`rounded-full p-3 ${toneMap[tone]}`}>
        <Icon size={22} />
      </div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="max-w-xs text-xs text-slate-400">{description}</p>
    </div>
  );
};

const PICCLE_ITEMS = [
  { key: "pallor", label: "Pallor" },
  { key: "icterus", label: "Icterus" },
  { key: "cyanosis", label: "Cyanosis" },
  { key: "clubbing", label: "Clubbing" },
  { key: "edema", label: "Edema" },
] as const;

// Sub-tabs — same pattern as the History tab: one section visible at a
// time by default, with a "Show all at once" opt-out back to the full
// stacked view.
const EXAM_SECTIONS = [
  { id: "systemic", label: "Systemic Examination" },
  { id: "general", label: "General Examination" },
];

export default function ExaminationTab({ opVisitId }: { opVisitId: string }) {
  const t = useT("opd");
  const { direction } = useDirection();
  const systemLabel = (name: any) =>
    name && name !== "-"
      ? t(`examTabs.systems.${keySlug(name)}`, { defaultValue: name })
      : name;
  // Review of Systems moved to the History tab (ROS belongs under History
  // Taking — HPI/ROS/Past History — not under Examination). See tabs/History.tsx.

  const [activeSection, setActiveSection] = useState(EXAM_SECTIONS[0].id);
  const [showAllSections, setShowAllSections] = useState(false);
  const sectionVisible = (id: string) => showAllSections || activeSection === id;

  // ── General Examination (PICCLE) — Pallor/Icterus/Cyanosis/Clubbing/
  // Edema, the standard bedside general-exam screen (Indian/Commonwealth
  // clinical practice), captured alongside the CMS Systemic Examination
  // below rather than folded into it. One record per visit, same shape as
  // Social/Obstetric History. ──
  const { data: generalExamResponse, isFetching: loadingGeneralExam } =
    useGetGeneralExaminationByVisitQuery(opVisitId, { skip: !opVisitId });
  const [addGeneralExamination, { isLoading: savingGeneralExam }] =
    useAddGeneralExaminationMutation();
  const [updateGeneralExamination, { isLoading: updatingGeneralExam }] =
    useUpdateGeneralExaminationMutation();

  const generalExamRecord = asList(generalExamResponse)[0];

  const emptyGeneralExam = () => ({
    pallor: false,
    pallorNotes: "",
    icterus: false,
    icterusNotes: "",
    cyanosis: false,
    cyanosisNotes: "",
    clubbing: false,
    clubbingNotes: "",
    edema: false,
    edemaNotes: "",
  });
  const [generalExam, setGeneralExam] = useState(emptyGeneralExam);
  const [generalExamDrawerOpen, setGeneralExamDrawerOpen] = useState(false);

  const openGeneralExamDrawer = () => {
    setGeneralExam(
      generalExamRecord
        ? {
            pallor: !!generalExamRecord.pallor,
            pallorNotes: generalExamRecord.pallorNotes ?? "",
            icterus: !!generalExamRecord.icterus,
            icterusNotes: generalExamRecord.icterusNotes ?? "",
            cyanosis: !!generalExamRecord.cyanosis,
            cyanosisNotes: generalExamRecord.cyanosisNotes ?? "",
            clubbing: !!generalExamRecord.clubbing,
            clubbingNotes: generalExamRecord.clubbingNotes ?? "",
            edema: !!generalExamRecord.edema,
            edemaNotes: generalExamRecord.edemaNotes ?? "",
          }
        : emptyGeneralExam()
    );
    setGeneralExamDrawerOpen(true);
  };

  const saveGeneralExam = async () => {
    const payload = {
      opVisitId,
      pallor: generalExam.pallor,
      pallorNotes: generalExam.pallor ? generalExam.pallorNotes || null : null,
      icterus: generalExam.icterus,
      icterusNotes: generalExam.icterus ? generalExam.icterusNotes || null : null,
      cyanosis: generalExam.cyanosis,
      cyanosisNotes: generalExam.cyanosis ? generalExam.cyanosisNotes || null : null,
      clubbing: generalExam.clubbing,
      clubbingNotes: generalExam.clubbing ? generalExam.clubbingNotes || null : null,
      edema: generalExam.edema,
      edemaNotes: generalExam.edema ? generalExam.edemaNotes || null : null,
      isActive: true,
      isDelete: false,
    };
    try {
      if (generalExamRecord?.id) {
        await updateGeneralExamination(
          buildUpdatePayload({ id: generalExamRecord.id, ...payload })
        ).unwrap();
        handleApiSuccess(t("examTabs.toast.generalUpdated"));
      } else {
        await addGeneralExamination(buildCreatePayload(payload)).unwrap();
        handleApiSuccess(t("examTabs.toast.generalRecorded"));
      }
      setGeneralExamDrawerOpen(false);
    } catch (error) {
      handleApiError(error, t("examTabs.toast.generalSaveFailed"));
    }
  };

  // ── System examination ──
  const { data: examResponse, isFetching: loadingExam } =
    useGetSystemExaminationByVisitQuery(opVisitId, { skip: !opVisitId });
  const [addSystemExamination, { isLoading: savingExam }] =
    useAddSystemExaminationMutation();
  const [updateSystemExamination, { isLoading: updatingExam }] =
    useUpdateSystemExaminationMutation();

  const examRows = useMemo(
    () =>
      asList(examResponse).map((item: any) => ({
        id: item?.id,
        system: item?.systemName || "-",
        findings: item?.findings || "-",
        isNormal: item?.isNormal !== false,
      })),
    [examResponse]
  );

  // Systems not yet examined this visit — drives the Add drawer's system
  // choices, so the same system can't be documented twice (the exact
  // duplicate-entry bug Review of Systems had before its own fix).
  const examinedSystems = useMemo(
    () => new Set(examRows.map((r) => r.system)),
    [examRows]
  );
  // Common systems first, then the rest of the CMS list in canonical order
  // — makes the routine 5-system exam the fast path without dropping the
  // other 9 for the visits that need them.
  const remainingSystems = useMemo(() => {
    const notExamined = EXAM_SYSTEMS.filter((s) => !examinedSystems.has(s));
    const common = COMMON_EXAM_SYSTEMS.filter((s) => notExamined.includes(s));
    const rest = notExamined.filter((s) => !COMMON_EXAM_SYSTEMS.includes(s));
    return [...common, ...rest];
  }, [examinedSystems]);

  const emptyExam = (systemName?: string) => {
    const system = systemName ?? remainingSystems[0] ?? EXAM_SYSTEMS[0];
    return {
      systemName: system,
      findings: EXAM_NORMAL_DEFAULTS[system] ?? "",
      isNormal: true,
    };
  };
  const [exam, setExam] = useState(emptyExam);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examError, setExamError] = useState("");
  const [examSystemFilter, setExamSystemFilter] = useState("All Systems");
  const [examSearch, setExamSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredExam = useMemo(
    () =>
      examRows.filter((r) => {
        const matchSystem =
          examSystemFilter === "All Systems" || r.system === examSystemFilter;
        const matchSearch =
          !examSearch || r.findings.toLowerCase().includes(examSearch.toLowerCase());
        return matchSystem && matchSearch;
      }),
    [examRows, examSystemFilter, examSearch]
  );

  const isLoading = loadingExam;
  const isEmpty = !isLoading && examRows.length === 0;

  const abnormalCount = examRows.filter((r) => !r.isNormal).length;
  const systemsCovered = new Set(examRows.map((r) => r.system)).size;

  // Toggling Normal back on restores the standard phrase only if the
  // findings field is still whatever the default was (or empty) — never
  // clobbers text the doctor already typed for an abnormal finding.
  const setNormal = (isNormal: boolean) => {
    const defaultPhrase = EXAM_NORMAL_DEFAULTS[exam.systemName] ?? "";
    const findingsIsUntouched =
      exam.findings === "" ||
      exam.findings === defaultPhrase ||
      Object.values(EXAM_NORMAL_DEFAULTS).includes(exam.findings);
    setExam({
      ...exam,
      isNormal,
      findings: isNormal && findingsIsUntouched ? defaultPhrase : exam.findings,
    });
  };

  const openExamForNew = (systemName?: string) => {
    setExam(emptyExam(systemName));
    setEditingExamId(null);
    setExamError("");
    setDrawerOpen(true);
  };

  const openExamForEdit = (row: (typeof examRows)[number]) => {
    setExam({
      systemName: row.system,
      findings: row.findings === "-" ? "" : row.findings,
      isNormal: row.isNormal,
    });
    setEditingExamId(row.id ?? null);
    setExamError("");
    setDrawerOpen(true);
  };

  // ── Save handlers (POST/PUT) ──
  const saveExam = async () => {
    if (!exam.findings.trim()) {
      setExamError(t("examTabs.validation.enterFindings"));
      return;
    }
    setExamError("");
    try {
      if (editingExamId) {
        await updateSystemExamination(
          buildUpdatePayload({
            id: editingExamId,
            opVisitId,
            ...exam,
            isActive: true,
          })
        ).unwrap();
        handleApiSuccess(t("examTabs.toast.findingsUpdated"));
      } else {
        await addSystemExamination(
          buildCreatePayload({ opVisitId, ...exam })
        ).unwrap();
        handleApiSuccess(t("examTabs.toast.findingsSaved"));
      }
      setEditingExamId(null);
      setDrawerOpen(false);
    } catch (error) {
      handleApiError(error, t("examTabs.toast.findingsSaveFailed"));
    }
  };

  return (
    <div className="space-y-6 p-5">
      {/* Header — no tab-level Add button; General Examination and Systemic
          Examination each own their own add/edit trigger inline in their
          card header, since one shared button at the top was ambiguous
          about which section it actually added to. */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-primary">{t("examTabs.title")}</h2>
          <p className="text-sm text-slate-500">
            {t("examTabs.subtitle")}
          </p>
        </div>

        {/* Drawer stays mounted regardless of remainingSystems — editing an
            already-examined system must keep working even once all 14 are
            done and there's nothing left to add. Its trigger now lives in
            the Systemic Examination card below, not here. */}
        <Drawer
          side={direction === "rtl" ? "left" : "right"}
          size="md"
          width={"512px"}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
        >
            <DrawerContent>
              <DrawerHeader>
                {editingExamId ? t("examTabs.systemic.editTitle") : t("examTabs.systemic.addTitle")}
              </DrawerHeader>
              <DrawerBody>
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>{t("examTabs.system")}</label>
                    <select
                      value={exam.systemName}
                      disabled={!!editingExamId}
                      onChange={(e) => {
                        const systemName = e.target.value;
                        setExam({
                          ...exam,
                          systemName,
                          findings: exam.isNormal
                            ? EXAM_NORMAL_DEFAULTS[systemName] ?? ""
                            : exam.findings,
                        });
                      }}
                      className={`${inputClass} ${editingExamId ? "cursor-not-allowed opacity-60" : ""}`}
                    >
                      {(editingExamId ? EXAM_SYSTEMS : remainingSystems).map((s) => (
                        <option key={s} value={s}>
                          {systemLabel(s)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>{t("examTabs.status")}</label>
                    <Toggle
                      checked={exam.isNormal}
                      onChange={setNormal}
                      onLabel={t("examTabs.normal")}
                      offLabel={t("examTabs.abnormal")}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      {t("examTabs.systemic.findings")} <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={exam.findings}
                      onChange={(e) => setExam({ ...exam, findings: e.target.value })}
                      placeholder={t("examTabs.systemic.findingsPlaceholder")}
                      className="min-h-24 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                    {exam.isNormal && (
                      <p className="mt-1 text-xs text-slate-400">
                        {t("examTabs.systemic.prefillHint")}
                      </p>
                    )}
                    {examError && <p className="mt-1 text-xs text-red-500">{examError}</p>}
                  </div>
                </div>
              </DrawerBody>
              <DrawerFooter>
                <Button
                  type="button"
                  onClick={saveExam}
                  disabled={savingExam || updatingExam}
                >
                  {savingExam || updatingExam ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" /> {t("common.saving")}
                    </span>
                  ) : editingExamId ? (
                    t("examTabs.systemic.update")
                  ) : (
                    t("examTabs.systemic.save")
                  )}
                </Button>
              </DrawerFooter>
            </DrawerContent>
        </Drawer>
      </div>

      {/* Sub-tabs — General Examination and Systemic Examination each get
          their own count badge; "Show all at once" reverts to the full
          stacked view. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap gap-1.5">
          {EXAM_SECTIONS.map((s) => {
            const isActive = !showAllSections && activeSection === s.id;
            const count = s.id === "systemic" ? examRows.length : generalExamRecord ? 1 : 0;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSection(s.id)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-red-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                } ${showAllSections ? "opacity-50" : ""}`}
              >
                {t(`examTabs.sections.${s.id}`)}
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-semibold ${
                      isActive ? "bg-white/25 text-white" : "bg-slate-300 text-slate-700"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <label className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500">
          <input
            type="checkbox"
            checked={showAllSections}
            onChange={(e) => setShowAllSections(e.target.checked)}
            className="h-3.5 w-3.5 accent-red-600"
          />
          {t("examTabs.showAll")}
        </label>
      </div>

      {sectionVisible("systemic") && (
      <>
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-white py-16 text-sm text-slate-400">
          <Loader2 size={16} className="animate-spin" />
          {t("examTabs.loading")}
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/60 px-6 py-14 text-center">
          <div className="rounded-2xl bg-red-50 p-4">
            <ActivityIcon className="h-8 w-8 text-red-400" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-600">
            {t("examTabs.empty.title")}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {t("examTabs.empty.description")}
          </p>
          <Button
            className="mt-5 flex items-center gap-1.5"
            onClick={() => openExamForNew()}
          >
            <Plus size={16} />
            {t("examTabs.empty.add")}
          </Button>
        </div>
      ) : (
        <>
          {/* Summary strip */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{t("examTabs.summary.systemsCovered")}</p>
              <p className="mt-1 text-2xl font-bold text-slate-800">
                {systemsCovered}
                <span className="text-sm font-normal text-slate-400"><bdi>/{EXAM_SYSTEMS.length}</bdi></span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">{t("examTabs.summary.abnormalFindings")}</p>
              <p className="mt-1 text-2xl font-bold text-red-600">{abnormalCount}</p>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="rounded-xl border border-slate-100 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-full bg-green-100 p-2">
                    <ClipboardCheck size={16} className="text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{t("examTabs.systemic.title")}</h3>
                    <p className="text-xs text-slate-500">{t("examTabs.systemic.recorded", { count: examRows.length })}</p>
                  </div>
                </div>
                {remainingSystems.length > 0 && (
                  <button
                    onClick={() => openExamForNew()}
                    title={t("examTabs.systemic.addTooltip")}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-500 hover:text-white"
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>

              {examRows.length > 0 && (
                <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
                  <select
                    value={examSystemFilter}
                    onChange={(e) => setExamSystemFilter(e.target.value)}
                    className={filterClass}
                  >
                    <option value="All Systems">{t("examTabs.allSystems")}</option>
                    {EXAM_SYSTEMS.map((s) => (
                      <option key={s} value={s}>
                        {systemLabel(s)}
                      </option>
                    ))}
                  </select>
                  <input
                    value={examSearch}
                    onChange={(e) => setExamSearch(e.target.value)}
                    placeholder={t("examTabs.searchPlaceholder")}
                    className={`${filterClass} flex-1`}
                  />
                </div>
              )}

              {examRows.length === 0 ? (
                <EmptySection
                  icon={ClipboardCheck}
                  title={t("examTabs.noFindings.title")}
                  description={t("examTabs.noFindings.description")}
                  tone="green"
                />
              ) : filteredExam.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-400">
                  {t("examTabs.noMatches")}
                </p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {filteredExam.map((row, i) => (
                    <button
                      key={row.id ?? i}
                      type="button"
                      onClick={() => openExamForEdit(row)}
                      title={t("examTabs.clickToEdit")}
                      className="w-full p-4 text-start transition hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-slate-800">{systemLabel(row.system)}</span>
                        {row.isNormal ? (
                          <Pill tone="green">{t("examTabs.normal")}</Pill>
                        ) : (
                          <Pill tone="red">{t("examTabs.abnormal")}</Pill>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{row.findings}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
      </>
      )}

      {/* General Examination (PICCLE) — below Systemic Examination. Own
          drawer, independent of Systemic Examination's loading/empty state
          above, so it renders regardless of whether Systemic Exam has any
          data yet. */}
      {sectionVisible("general") && (
      <div className="rounded-xl border border-slate-100 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-800">{t("examTabs.general.title")}</h3>
            <p className="text-xs text-slate-500">
              {t("examTabs.general.subtitle")}
            </p>
          </div>
          <button
            onClick={openGeneralExamDrawer}
            title={generalExamRecord ? t("common.edit") : t("common.add")}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-500 hover:text-white"
          >
            <Plus size={14} />
          </button>
        </div>

        {loadingGeneralExam ? (
          <p className="text-sm text-slate-400">{t("common.loading")}</p>
        ) : !generalExamRecord ? (
          <p className="text-sm text-slate-500">
            {t("examTabs.general.none")}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {PICCLE_ITEMS.map(({ key }) => {
              const present = !!generalExamRecord[key];
              const notes = generalExamRecord[`${key}Notes`];
              return (
                <span
                  key={key}
                  title={present && notes ? notes : undefined}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium ${
                    present
                      ? "bg-red-50 text-red-700"
                      : "bg-green-50 text-green-700"
                  }`}
                >
                  {t(`examTabs.piccle.${key}`)}: {present ? t("examTabs.present") : t("examTabs.absent")}
                </span>
              );
            })}
          </div>
        )}

        <Drawer
          side={direction === "rtl" ? "left" : "right"}
          size="md"
          width={"480px"}
          open={generalExamDrawerOpen}
          onOpenChange={setGeneralExamDrawerOpen}
        >
          <DrawerContent>
            <DrawerHeader>
              {generalExamRecord ? t("examTabs.general.editTitle") : t("examTabs.general.addTitle")}
            </DrawerHeader>
            <DrawerBody>
              <div className="space-y-5">
                {PICCLE_ITEMS.map(({ key }) => {
                  const notesKey = `${key}Notes` as keyof typeof generalExam;
                  return (
                    <div key={key}>
                      <label className={labelClass}>{t(`examTabs.piccle.${key}`)}</label>
                      <Toggle
                        checked={!!generalExam[key]}
                        onChange={(v) =>
                          setGeneralExam({ ...generalExam, [key]: v })
                        }
                        onLabel={t("examTabs.present")}
                        offLabel={t("examTabs.absent")}
                      />
                      {generalExam[key] && (
                        <input
                          value={generalExam[notesKey] as string}
                          onChange={(e) =>
                            setGeneralExam({
                              ...generalExam,
                              [notesKey]: e.target.value,
                            })
                          }
                          placeholder={t("examTabs.general.detailPlaceholder")}
                          className={`${inputClass} mt-2`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </DrawerBody>
            <DrawerFooter>
              <Button
                type="button"
                onClick={saveGeneralExam}
                disabled={savingGeneralExam || updatingGeneralExam}
              >
                {savingGeneralExam || updatingGeneralExam ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={14} className="animate-spin" /> {t("common.saving")}
                  </span>
                ) : generalExamRecord ? (
                  t("examTabs.general.update")
                ) : (
                  t("common.save")
                )}
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
      )}
    </div>
  );
}
