"use client";

import { useMemo, useState } from "react";
import AddGoalDialog from "./components/AddGoalDialog";
// import type { AddGoalPayload } from "./components/AddGoalDialog";
import AddInterventionDialog from "./components/AddInterventionDialog";
import type { AddInterventionPayload } from "./components/AddInterventionDialog";
import { Button } from "@/components/ui/button";
import { useGetPatientProblemsQuery } from "@/features/api/patientProblemApi";
import {
  useGetCarePlanGoalsByPatientQuery,
  useAddCarePlanGoalMutation,
  useUpdateCarePlanGoalMutation,
  useGetCarePlanInterventionsByGoalQuery,
  useAddCarePlanInterventionMutation,
  useUpdateCarePlanInterventionMutation,
} from "@/features/api/opdMasterApi";
import { buildCreatePayload, buildUpdatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import AddGoalForm from "./components/AddGoalForm";
import type { AddGoalPayload } from "./components/AddGoalForm";

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

// Cerner Plan of Care / Epic Care Plan Activity: Problem -> Goal ->
// Intervention. Goals are "patient-centered goals that are measurable and
// time-bound" (Measure + TargetDate); each chronic condition on the
// Problem List maps to a specific intervention.
const GOAL_STATUS_OPTIONS = ["Active", "Achieved", "NotAchieved", "Discontinued"];
const INTERVENTION_STATUS_OPTIONS = ["Planned", "InProgress", "Completed", "Discontinued"];

const GOAL_STATUS_STYLES: Record<string, string> = {
  Active: "bg-blue-50 text-blue-700 border-blue-200",
  Achieved: "bg-green-50 text-green-700 border-green-200",
  NotAchieved: "bg-amber-50 text-amber-700 border-amber-200",
  Discontinued: "bg-gray-100 text-gray-500 border-gray-200",
};

const INTERVENTION_STATUS_STYLES: Record<string, string> = {
  Planned: "bg-slate-100 text-slate-600",
  InProgress: "bg-blue-50 text-blue-700 border border-blue-200",
  Completed: "bg-green-50 text-green-700 border border-green-200",
  Discontinued: "bg-gray-100 text-gray-500 border border-gray-200",
};

const fmtDate = (value?: string | null, lang = "en") => {
  if (!value) return null;
  const iso = String(value).slice(0, 10);
  const d = new Date(`${iso}T00:00:00`);
  return isNaN(d.getTime())
    ? null
    : d.toLocaleDateString(dateLocale(lang), {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
};

function InterventionRow({ intervention, onStatusChange }: any) {
  const t: any = useT("opd");
  return (
    <div className="flex items-center gap-2 rounded-md border border-slate-100 bg-slate-50 px-2.5 py-1.5">
      <span className="flex-1 text-xs text-slate-700">{intervention.interventionText}</span>
      {intervention.interventionType && (
        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 border border-slate-200">
          {t(`planTab.interventionType.${keySlug(intervention.interventionType)}`, {
            defaultValue: intervention.interventionType,
          })}
        </span>
      )}
      <select
        value={intervention.status}
        onChange={(e) => onStatusChange(intervention, e.target.value)}
        className={`rounded-full px-2 py-0.5 text-[11px] font-medium outline-none ${INTERVENTION_STATUS_STYLES[intervention.status] || INTERVENTION_STATUS_STYLES.Planned
          }`}
      >
        {INTERVENTION_STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {t(`planTab.interventionStatus.${keySlug(s)}`, { defaultValue: s })}
          </option>
        ))}
      </select>
    </div>
  );
}

function GoalCard({ goal, onStatusChange, onAddIntervention }: any) {
  const { data: interventionsResponse } = useGetCarePlanInterventionsByGoalQuery(goal.id);
  const interventions = useMemo(() => asList(interventionsResponse), [interventionsResponse]);
  const t: any = useT("opd");
  const { lang } = useLocaleFormat();
  const targetDateLabel = fmtDate(goal.targetDate, lang);

  const [updateIntervention] = useUpdateCarePlanInterventionMutation();
  // buildUpdatePayload doesn't default isActive — spread the full row (already
  // in hand from the list) so nothing else on it gets silently wiped/reset.
  const handleInterventionStatus = async (row: any, status: string) => {
    try {
      await updateIntervention({
        ...row,
        ...buildUpdatePayload({ status, isActive: true }),
      }).unwrap();
    } catch (error) {
      handleApiError(error, t("planTab.toast.interventionStatusFailed"));
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800">{goal.goalText}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            {goal.measure && <span>{t("planTab.goal.measure")}: {goal.measure}</span>}
            {targetDateLabel && (
              <span>
                {t("planTab.goal.target")}: <bdi>{targetDateLabel}</bdi>
              </span>
            )}
          </div>
        </div>
        <select
          value={goal.status}
          onChange={(e) => onStatusChange(goal, e.target.value)}
          className={`rounded-full px-2.5 py-1 text-xs font-medium outline-none shrink-0 ${GOAL_STATUS_STYLES[goal.status] || GOAL_STATUS_STYLES.Active
            }`}
        >
          {GOAL_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {t(`planTab.goalStatus.${keySlug(s)}`, { defaultValue: s })}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 space-y-1.5">
        {interventions.map((iv: any) => (
          <InterventionRow key={iv.id} intervention={iv} onStatusChange={handleInterventionStatus} />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onAddIntervention(goal.id, goal.goalText)}
        className="mt-2 text-xs font-medium text-[#446986] hover:underline"
      >
        {t("planTab.goal.addIntervention")}
      </button>
    </div>
  );
}

export default function TreatmentPlanTab({ opVisitId, patientId }: { opVisitId: string; patientId: string }) {
  const t: any = useT("opd");
  const currentUser = getCurrentUser();

  const { data: problemsResponse } = useGetPatientProblemsQuery(patientId, { skip: !patientId });
  const problems = useMemo(() => asList(problemsResponse), [problemsResponse]);

  const { data: goalsResponse, refetch: refetchGoals } = useGetCarePlanGoalsByPatientQuery(patientId, {
    skip: !patientId,
  });
  const goals = useMemo(() => asList(goalsResponse), [goalsResponse]);

  const [addGoal, { isLoading: addingGoal }] = useAddCarePlanGoalMutation();
  const [updateGoal] = useUpdateCarePlanGoalMutation();
  const [addIntervention, { isLoading: addingIntervention }] = useAddCarePlanInterventionMutation();

  // Controlled dialog state — null = closed, string problemId or "" = general goal
  const [goalDialogProblemId, setGoalDialogProblemId] = useState<string | null>(null);
  const openGoalDialog = (problemId?: string) =>
    setGoalDialogProblemId(problemId ?? "");
  const closeGoalDialog = () => setGoalDialogProblemId(null);

  // Intervention dialog state — null = closed, object = { goalId, goalText }
  const [ivDialogTarget, setIvDialogTarget] = useState<{ goalId: string; goalText: string } | null>(null);
  const openInterventionDialog = (goalId: string, goalText: string) =>
    setIvDialogTarget({ goalId, goalText });
  const closeInterventionDialog = () => setIvDialogTarget(null);

  const goalsByProblem = useMemo(() => {
    const map: Record<string, any[]> = {};
    const unlinked: any[] = [];
    goals.forEach((g: any) => {
      if (g.problemId) {
        map[String(g.problemId)] = map[String(g.problemId)] || [];
        map[String(g.problemId)].push(g);
      } else {
        unlinked.push(g);
      }
    });
    return { map, unlinked };
  }, [goals]);

  // Same reasoning as handleInterventionStatus — spread the full row so a
  // status-only edit doesn't blank out GoalText/Measure/etc.
  const handleGoalStatusChange = async (row: any, status: string) => {
    try {
      await updateGoal({
        ...row,
        ...buildUpdatePayload({ status, isActive: true }),
      }).unwrap();
    } catch (error) {
      handleApiError(error, t("planTab.toast.goalStatusFailed"));
    }
  };

  const submitAddGoal = async (payload: AddGoalPayload) => {
    try {
      await addGoal(
        buildCreatePayload({
          patientId,
          opVisitId,
          problemId: goalDialogProblemId || null,
          goalText: payload.goalText,
          measure: payload.measure,
          targetDate: payload.targetDate,
          status: "Active",
        })
      ).unwrap();
      await refetchGoals();
      handleApiSuccess(t("planTab.toast.goalAdded"));
      closeGoalDialog();
    } catch (error) {
      handleApiError(error, t("planTab.toast.goalAddFailed"));
    }
  };

  const submitAddIntervention = async (payload: AddInterventionPayload) => {
    if (!ivDialogTarget) return;
    try {
      await addIntervention(
        buildCreatePayload({
          goalId: ivDialogTarget.goalId,
          interventionText: payload.interventionText,
          interventionType: payload.interventionType,
          status: "Planned",
        })
      ).unwrap();
      handleApiSuccess(t("planTab.toast.interventionAdded"));
      closeInterventionDialog();
    } catch (error) {
      handleApiError(error, t("planTab.toast.interventionAddFailed"));
    }
  };

  return (
    <div className="w-full space-y-5 p-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">{t("planTab.title")}</h2>
        <p className="text-xs text-slate-400">
          {t("planTab.subtitle")}
        </p>
      </div>

      {problems.length === 0 && goalsByProblem.unlinked.length === 0 && (
        <div className="rounded-lg border border-gray-100 bg-white px-6 py-10 text-center text-sm text-slate-400">
          {t("planTab.emptyProblems")}
        </div>
      )}

      {/* {problems.map((problem: any) => {
        const problemGoals = goalsByProblem.map[String(problem.id)] || [];
        return (
          <div key={problem.id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">{problem.problemName}</p>
                <p className="text-xs text-slate-400">
                  {problem.clinicalStatus} · {problem.verificationStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openGoalDialog(String(problem.id))}
                className="text-xs font-medium text-[#446986] hover:underline shrink-0"
              >
                {t("planTab.addGoal")}
              </button>
            </div>
            <div className="space-y-2">
              {problemGoals.length === 0 ? (
                <p className="text-xs text-slate-400 italic">{t("planTab.noGoalsForProblem")}</p>
              ) : (
                problemGoals.map((goal: any) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onStatusChange={handleGoalStatusChange}
                    onAddIntervention={(goalId: string, goalText: string) => openInterventionDialog(goalId, goalText)}
                  />
                ))
              )}
            </div>
          </div>
        );
      })} */}

      {problems.map((problem: any) => {
        const pid = String(problem.id);
        const problemGoals = goalsByProblem.map[pid] || [];
        const formOpen = goalDialogProblemId === pid;
        return (
          <div key={problem.id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">{problem.problemName}</p>
                <p className="text-xs text-slate-400">
                  {problem.clinicalStatus} · {problem.verificationStatus}
                </p>
              </div>
              {!formOpen && (
                <button
                  type="button"
                  onClick={() => openGoalDialog(pid)}
                  disabled={addingGoal}
                  className="text-xs font-medium text-[#446986] hover:underline shrink-0 disabled:opacity-50"
                >
                  {t("planTab.addGoal")}
                </button>
              )}
            </div>
            <div className="space-y-2">
              {formOpen && (
                <AddGoalForm
                  key={`goal-form-${pid}`}
                  isSubmitting={addingGoal}
                  onCancel={closeGoalDialog}
                  onSubmit={submitAddGoal}
                />
              )}
              {problemGoals.length === 0 ? (
                !formOpen && <p className="text-xs text-slate-400 italic">{t("planTab.noGoalsForProblem")}</p>
              ) : (
                problemGoals.map((goal: any) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onStatusChange={handleGoalStatusChange}
                    onAddIntervention={(goalId: string, goalText: string) => openInterventionDialog(goalId, goalText)}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}

      {/* <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-800">{t("planTab.generalGoals")}</p>
          <button
            type="button"
            onClick={() => openGoalDialog()}
            className="text-xs font-medium text-[#446986] hover:underline shrink-0"
          >
            {t("planTab.addGoal")}
          </button>
        </div>
        <div className="space-y-2">
          {goalsByProblem.unlinked.length === 0 ? (
            <p className="text-xs text-slate-400 italic">{t("planTab.noGeneralGoals")}</p>
          ) : (
            goalsByProblem.unlinked.map((goal: any) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onStatusChange={handleGoalStatusChange}
                onAddIntervention={(goalId: string, goalText: string) => openInterventionDialog(goalId, goalText)}
              />
            ))
          )}
        </div>
      </div> */}

      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-800">{t("planTab.generalGoals")}</p>
          {goalDialogProblemId !== "" && (
            <button
              type="button"
              onClick={() => openGoalDialog()}
              disabled={addingGoal}
              className="text-xs font-medium text-[#446986] hover:underline shrink-0 disabled:opacity-50"
            >
              {t("planTab.addGoal")}
            </button>
          )}
        </div>
        <div className="space-y-2">
          {goalDialogProblemId === "" && (
            <AddGoalForm
              key="goal-form-general"
              isSubmitting={addingGoal}
              onCancel={closeGoalDialog}
              onSubmit={submitAddGoal}
            />
          )}
          {goalsByProblem.unlinked.length === 0 ? (
            goalDialogProblemId !== "" && (
              <p className="text-xs text-slate-400 italic">{t("planTab.noGeneralGoals")}</p>
            )
          ) : (
            goalsByProblem.unlinked.map((goal: any) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onStatusChange={handleGoalStatusChange}
                onAddIntervention={(goalId: string, goalText: string) => openInterventionDialog(goalId, goalText)}
              />
            ))
          )}
        </div>
      </div>

      {/* Add Goal dialog — controlled, mirrors CompleteProcedureDialog pattern */}
      {/* <AddGoalDialog
        open={goalDialogProblemId !== null}
        problemName={
          goalDialogProblemId
            ? problems.find((p: any) => String(p.id) === goalDialogProblemId)
              ?.problemName ?? null
            : null
        }
        isSubmitting={addingGoal}
        onClose={closeGoalDialog}
        onSubmit={submitAddGoal}
      /> */}

      {/* Add Intervention dialog — controlled, mirrors CompleteProcedureDialog pattern */}
      <AddInterventionDialog
        open={ivDialogTarget !== null}
        goalText={ivDialogTarget?.goalText ?? null}
        isSubmitting={addingIntervention}
        onClose={closeInterventionDialog}
        onSubmit={submitAddIntervention}
      />
    </div>
  );
}
