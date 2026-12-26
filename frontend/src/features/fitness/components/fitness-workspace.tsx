"use client";

import {
  CheckCircle2,
  Circle,
  Dumbbell,
  Loader2,
  Minus,
  Play,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { NumberInput } from "@/components/ui/number-input";
import { StatusNotice } from "@/components/ui/status-notice";
import { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import {
  addExerciseToWorkoutPlanAction,
  cancelWorkoutSessionAction,
  createWorkoutPlanAction,
  finishWorkoutSessionAction,
  getExerciseDetailAction,
  listExerciseCatalogAction,
  removeExerciseFromWorkoutPlanAction,
  searchExerciseCatalogAction,
  startWorkoutSessionAction,
  updateWorkoutSessionExerciseCompletionAction,
  updateWorkoutSessionExerciseDetailsAction,
} from "@/features/fitness/actions";
import type {
  ExerciseConfig,
  ExerciseDetail,
  ExerciseResolvedMedia,
  ExerciseSummary,
  WorkoutLog,
  WorkoutPlan,
  WorkoutSession,
} from "@/features/fitness/types";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { analyticsEvents } from "@/lib/analytics/events";
import { trackEvent, trackEventOnce, trackOnboardingCompletion } from "@/lib/analytics/client";
import { captureClientError } from "@/lib/monitoring/client";
import { cn } from "@/lib/utils";

type LoadState = "idle" | "loading" | "error";
type Notice = {
  kind: "error" | "info" | "success";
  text: string;
};
type MomentumState = "building" | "resolved" | "starting" | "waiting";
type PendingMutation =
  | { type: "add-exercise" }
  | { type: "cancel-workout" }
  | { type: "create-plan" }
  | { type: "finish-workout" }
  | { exerciseId: string; type: "remove-exercise" }
  | { type: "start-workout" };
type FitnessCopy = (typeof dashboardCopy)["en"]["fitness"];
type CommonCopy = (typeof dashboardCopy)["en"]["common"];
type SessionExerciseDraft = {
  reps: number;
  restSeconds: number;
  sets: number;
  weight: string;
};

const defaultConfig: ExerciseConfig = {
  notes: "",
  reps: 10,
  restSeconds: 90,
  sets: 3,
};
const CATALOG_VISIBLE_BATCH_SIZE = 6;

function getMetaValue(value: string | null | undefined, fallback: string) {
  return value && value.trim().length > 0 ? value : fallback;
}

function getErrorMessage(error: unknown, fallback: string) {
  // Production hides server error details behind a technical English message.
  if (error instanceof Error && !/Minified React|Server Components render/.test(error.message)) {
    return error.message;
  }

  return fallback;
}

function formatWeightDraft(value: number | null) {
  return value === null || value === undefined ? "" : String(value);
}

function toSessionExerciseDraft(
  exercise: WorkoutSession["exercises"][number],
): SessionExerciseDraft {
  return {
    reps: exercise.reps ?? 1,
    restSeconds: exercise.restSeconds ?? 0,
    sets: exercise.sets ?? 1,
    weight: formatWeightDraft(exercise.weight),
  };
}

function parseWeightDraft(value: string) {
  const normalized = value.trim();
  if (!normalized) {
    return null;
  }

  const parsed = Number(normalized.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function applyDraft(
  exercise: WorkoutSession["exercises"][number],
  draft: SessionExerciseDraft,
): WorkoutSession["exercises"][number] {
  return {
    ...exercise,
    reps: draft.reps,
    restSeconds: draft.restSeconds,
    sets: draft.sets,
    weight: parseWeightDraft(draft.weight),
  };
}

// True while the typed text still means the saved value, such as "12," for 12.
function draftMatches(
  draft: SessionExerciseDraft,
  exercise: WorkoutSession["exercises"][number],
) {
  const saved = toSessionExerciseDraft(exercise);

  return (
    draft.reps === saved.reps &&
    draft.restSeconds === saved.restSeconds &&
    draft.sets === saved.sets &&
    parseWeightDraft(draft.weight) === exercise.weight
  );
}

// Matches the Tailwind `lg` breakpoint, where the detail sits beside the list.
const WIDE_QUERY = "(min-width: 1024px)";

function subscribeToWidth(onChange: () => void) {
  const media = window.matchMedia(WIDE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useIsWide() {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true,
  );
}

type FitnessWorkspaceProps = {
  initialActiveSession: WorkoutSession | null;
  initialExercises: ExerciseSummary[];
  initialLoadFailed: boolean;
  initialLogs: WorkoutLog[];
  initialPlans: WorkoutPlan[];
};

export function FitnessWorkspace({
  initialActiveSession,
  initialExercises,
  initialLoadFailed,
  initialLogs,
  initialPlans,
}: FitnessWorkspaceProps) {
  const { locale } = useLandingPreferences();
  const copy = dashboardCopy[locale].fitness;
  const commonCopy = dashboardCopy[locale].common;
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ExerciseSummary[]>(initialExercises);
  const [visibleResultsCount, setVisibleResultsCount] = useState(
    CATALOG_VISIBLE_BATCH_SIZE,
  );
  const [plans, setPlans] = useState<WorkoutPlan[]>(initialPlans);
  const [logs, setLogs] = useState<WorkoutLog[]>(initialLogs);
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(
    initialActiveSession,
  );
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(
    initialPlans.find((plan) => plan.id === initialActiveSession?.workoutPlanId) ??
      initialPlans[0] ??
      null,
  );
  const [selectedExercise, setSelectedExercise] =
    useState<ExerciseDetail | null>(null);
  const [exerciseConfig, setExerciseConfig] = useState(defaultConfig);
  const [planName, setPlanName] = useState("");
  const [planDescription, setPlanDescription] = useState("");
  const [catalogState, setCatalogState] = useState<LoadState>("idle");
  const [detailState, setDetailState] = useState<LoadState>("idle");
  const [pendingMutation, setPendingMutation] =
    useState<PendingMutation | null>(null);
  const [savingSessionExerciseIds, setSavingSessionExerciseIds] = useState<string[]>([]);
  const [sessionExerciseDrafts, setSessionExerciseDrafts] = useState<
    Record<string, SessionExerciseDraft>
  >({});
  const [createPlanSheetOpen, setCreatePlanSheetOpen] = useState(false);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const isWide = useIsWide();
  const [loadingExerciseId, setLoadingExerciseId] = useState<string | null>(null);

  // The sheet only exists on narrow screens; do not let it reappear after a resize.
  if (isWide && detailSheetOpen) {
    setDetailSheetOpen(false);
  }
  const [notice, setNotice] = useState<Notice | null>(
    initialLoadFailed ? { kind: "error", text: copy.initialLoadError } : null,
  );
  const editTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const rollbackSnapshotRef = useRef<
    Record<string, WorkoutSession["exercises"][number]>
  >({});

  const pendingDraftsRef = useRef<Record<string, SessionExerciseDraft>>({});

  // Edits not saved yet win over whatever the server just returned.
  function withPendingDrafts(session: WorkoutSession): WorkoutSession {
    return {
      ...session,
      exercises: session.exercises.map((exercise) => {
        const draft = pendingDraftsRef.current[exercise.id];
        return draft ? applyDraft(exercise, draft) : exercise;
      }),
    };
  }

  const activePlanExercises = useMemo(
    () => activePlan?.exercises ?? [],
    [activePlan],
  );
  const isMutating = pendingMutation !== null;
  const selectedInternalId = selectedExercise?.internalId;
  const visibleResults = results.slice(0, visibleResultsCount);
  const hasMoreResults = visibleResultsCount < results.length;

  async function runSearch(searchQuery: string) {
    setCatalogState("loading");
    setNotice(null);
    setVisibleResultsCount(CATALOG_VISIBLE_BATCH_SIZE);

    try {
      const loadedExercises = searchQuery.trim()
        ? await searchExerciseCatalogAction(searchQuery.trim())
        : await listExerciseCatalogAction();

      setResults(loadedExercises);
      setVisibleResultsCount(CATALOG_VISIBLE_BATCH_SIZE);
      setCatalogState("idle");
    } catch (error) {
      captureClientError(error, {
        action: "search_exercise_catalog",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setCatalogState("error");
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    }
  }

  const sortedPlanExercises = useMemo(
    () =>
      [...activePlanExercises].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      ),
    [activePlanExercises],
  );
  const activeSessionExercises = useMemo(
    () =>
      [...(activeSession?.exercises ?? [])].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      ),
    [activeSession],
  );
  const completedExerciseCount = activeSessionExercises.filter(
    (exercise) => exercise.completed,
  ).length;
  const remainingExerciseCount = Math.max(
    (activeSession
      ? activeSessionExercises.length
      : sortedPlanExercises.length) - completedExerciseCount,
    0,
  );
  const fitnessMomentumState: MomentumState = activeSession
    ? completedExerciseCount > 0
      ? "building"
      : "starting"
    : logs.length > 0
      ? "resolved"
      : plans.length > 0
        ? "waiting"
        : "waiting";
  const [draftsSession, setDraftsSession] = useState<WorkoutSession | null>(null);

  if (draftsSession !== activeSession) {
    setDraftsSession(activeSession);
    setSessionExerciseDrafts((current) =>
      Object.fromEntries(
        (activeSession?.exercises ?? []).map((exercise) => {
          const draft = current[exercise.id];

          return [
            exercise.id,
            draft && draftMatches(draft, exercise)
              ? draft
              : toSessionExerciseDraft(exercise),
          ];
        }),
      ),
    );
  }

  useEffect(() => {
    return () => {
      Object.values(editTimersRef.current).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  function clearSessionEditTimers() {
    Object.values(editTimersRef.current).forEach((timer) => clearTimeout(timer));
    editTimersRef.current = {};
  }

  async function flushPendingDrafts(sessionId: string) {
    for (const [exerciseId, draft] of Object.entries(pendingDraftsRef.current)) {
      if (!(await persistSessionExerciseDraft(sessionId, exerciseId, draft))) {
        return false;
      }
    }

    return true;
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runSearch(query);
  }

  async function handleSelectExercise(exercise: ExerciseSummary) {
    setDetailState("loading");
    setLoadingExerciseId(exercise.id);
    setNotice(null);

    try {
      const detail = await getExerciseDetailAction(exercise.id);
      setSelectedExercise(detail);
      setExerciseConfig(defaultConfig);
      setDetailState("idle");
      setDetailSheetOpen(true);
    } catch (error) {
      captureClientError(error, {
        action: "get_exercise_detail",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setDetailState("error");
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setLoadingExerciseId(null);
    }
  }

  async function handleCreatePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isMutating) {
      return;
    }

    setPendingMutation({ type: "create-plan" });
    setNotice(null);

    try {
      const plan = await createWorkoutPlanAction({
        description: planDescription,
        name: planName,
      });
      setPlans((currentPlans) => [
        plan,
        ...currentPlans.filter((item) => item.id !== plan.id),
      ]);
      setActivePlan(plan);
      setCreatePlanSheetOpen(false);
      setPlanName("");
      setPlanDescription("");
      setNotice({ kind: "success", text: copy.planCreated });
    } catch (error) {
      captureClientError(error, {
        action: "create_workout_plan",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setPendingMutation(null);
    }
  }

  async function handleAddExercise() {
    if (isMutating) {
      return;
    }

    if (!activePlan || !selectedInternalId) {
      setNotice({ kind: "info", text: copy.createPlanFirst });
      return;
    }

    if (activeSession?.workoutPlanId === activePlan.id) {
      setNotice({ kind: "info", text: copy.builder.finishSessionBeforeEditing });
      return;
    }

    setPendingMutation({ type: "add-exercise" });
    setNotice(null);

    try {
      const updatedPlan = await addExerciseToWorkoutPlanAction(
        activePlan.id,
        selectedExercise,
        exerciseConfig,
        activePlanExercises.length + 1,
      );

      setActivePlan(updatedPlan);
      setPlans((currentPlans) =>
        currentPlans.map((plan) =>
          plan.id === updatedPlan.id ? updatedPlan : plan,
        ),
      );
      setNotice({ kind: "success", text: copy.exerciseAdded });
    } catch (error) {
      captureClientError(error, {
        action: "add_exercise_to_plan",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setPendingMutation(null);
    }
  }

  async function handleRemoveExercise(exerciseId: string) {
    if (isMutating) {
      return;
    }

    if (!activePlan) {
      setNotice({ kind: "info", text: copy.createPlanFirst });
      return;
    }

    if (activeSession?.workoutPlanId === activePlan.id) {
      setNotice({ kind: "info", text: copy.builder.finishSessionBeforeEditing });
      return;
    }

    const previousActivePlan = activePlan;
    const previousPlans = plans;
    const removeFromPlan = (plan: WorkoutPlan) => ({
      ...plan,
      exercises: plan.exercises.filter(
        (exercise) => exercise.id !== exerciseId,
      ),
    });

    setPendingMutation({ exerciseId, type: "remove-exercise" });
    setNotice({ kind: "info", text: copy.exerciseRemoving });
    setActivePlan(removeFromPlan(activePlan));
    setPlans((currentPlans) =>
      currentPlans.map((plan) =>
        plan.id === activePlan.id ? removeFromPlan(plan) : plan,
      ),
    );

    try {
      const updatedPlan = await removeExerciseFromWorkoutPlanAction(
        activePlan.id,
        exerciseId,
      );

      setActivePlan(updatedPlan);
      setPlans((currentPlans) =>
        currentPlans.map((plan) =>
          plan.id === updatedPlan.id ? updatedPlan : plan,
        ),
      );
      setNotice({ kind: "success", text: copy.exerciseRemoved });
    } catch (error) {
      captureClientError(error, {
        action: "remove_exercise_from_plan",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setActivePlan(previousActivePlan);
      setPlans(previousPlans);
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setPendingMutation(null);
    }
  }

  async function handleStartWorkout() {
    if (isMutating) {
      return;
    }

    if (activeSession) {
      setNotice({ kind: "info", text: copy.session.resumeReady });
      return;
    }

    if (!activePlan) {
      setNotice({ kind: "info", text: copy.createPlanFirst });
      return;
    }

    if (sortedPlanExercises.length === 0) {
      setNotice({ kind: "info", text: copy.addExerciseBeforeStarting });
      return;
    }

    setPendingMutation({ type: "start-workout" });
    setNotice(null);

    try {
      const isFirstWorkoutStart = logs.length === 0;
      const session = await startWorkoutSessionAction(activePlan.id);
      setActiveSession(session);
      if (!isWide) {
        window.scrollTo({ top: 0 });
      }
      setActivePlan((currentPlan) =>
        currentPlan?.id === session.workoutPlanId
          ? currentPlan
          : plans.find((plan) => plan.id === session.workoutPlanId) ?? currentPlan,
      );
      setNotice({ kind: "success", text: copy.session.started });

      if (isFirstWorkoutStart) {
        trackEventOnce("first_workout_started", analyticsEvents.firstWorkoutStarted, {
          exercise_count: session.exercises.length,
        });
        trackOnboardingCompletion("fitness");
      }
    } catch (error) {
      captureClientError(error, {
        action: "start_workout_session",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setPendingMutation(null);
    }
  }

  async function handleExerciseCompletionToggle(sessionExerciseId: string) {
    if (isMutating || savingSessionExerciseIds.includes(sessionExerciseId)) {
      return;
    }

    if (!activeSession) {
      setNotice({ kind: "info", text: copy.session.startFirst });
      return;
    }

    const currentExercise = activeSession.exercises.find(
      (exercise) => exercise.id === sessionExerciseId,
    );

    if (!currentExercise) {
      return;
    }

    const nextCompleted = !currentExercise.completed;
    const previousSession = activeSession;
    const now = new Date().toISOString();

    setSavingSessionExerciseIds((current) =>
      current.includes(sessionExerciseId)
        ? current
        : [...current, sessionExerciseId],
    );
    setActiveSession({
      ...activeSession,
      exercises: activeSession.exercises.map((exercise) =>
        exercise.id === sessionExerciseId
          ? {
              ...exercise,
              completed: nextCompleted,
              completedAt: nextCompleted ? now : null,
            }
          : exercise,
      ),
      updatedAt: now,
    });

    try {
      const session = await updateWorkoutSessionExerciseCompletionAction({
        completed: nextCompleted,
        sessionExerciseId,
        sessionId: activeSession.id,
      });
      setActiveSession(withPendingDrafts(session));
      setNotice({
        kind: "success",
        text: nextCompleted
          ? copy.session.exerciseCompleted
          : copy.session.exerciseReset,
      });
    } catch (error) {
      captureClientError(error, {
        action: "update_workout_session_exercise_completion",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setActiveSession((current) =>
        current
          ? {
              ...current,
              exercises: current.exercises.map((exercise) =>
                exercise.id === sessionExerciseId
                  ? {
                      ...exercise,
                      completed: currentExercise.completed,
                      completedAt: currentExercise.completedAt,
                    }
                  : exercise,
              ),
              updatedAt: previousSession.updatedAt,
            }
          : current,
      );
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setSavingSessionExerciseIds((current) =>
        current.filter((id) => id !== sessionExerciseId),
      );
    }
  }

  async function persistSessionExerciseDraft(
    sessionId: string,
    sessionExerciseId: string,
    draft: SessionExerciseDraft,
  ) {
    setSavingSessionExerciseIds((current) =>
      current.includes(sessionExerciseId)
        ? current
        : [...current, sessionExerciseId],
    );

    try {
      const session = await updateWorkoutSessionExerciseDetailsAction({
        reps: draft.reps,
        restSeconds: draft.restSeconds,
        sessionExerciseId,
        sessionId,
        sets: draft.sets,
        weight: parseWeightDraft(draft.weight),
      });
      if (pendingDraftsRef.current[sessionExerciseId] === draft) {
        delete pendingDraftsRef.current[sessionExerciseId];
        delete rollbackSnapshotRef.current[sessionExerciseId];
      } else {
        const savedExercise = session.exercises.find(
          (exercise) => exercise.id === sessionExerciseId,
        );

        if (savedExercise) {
          rollbackSnapshotRef.current[sessionExerciseId] = savedExercise;
        }
      }

      setActiveSession(withPendingDrafts(session));
      setNotice({ kind: "success", text: copy.session.exerciseUpdated });
      return true;
    } catch (error) {
      captureClientError(error, {
        action: "update_workout_session_exercise_details",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      const rollbackExercise = rollbackSnapshotRef.current[sessionExerciseId];

      // A newer edit is already queued, so it must not be rolled back.
      const isLatest = pendingDraftsRef.current[sessionExerciseId] === draft;

      if (isLatest) {
        delete pendingDraftsRef.current[sessionExerciseId];
      }

      if (rollbackExercise && isLatest) {
        setActiveSession((current) =>
          current
            ? {
                ...current,
                exercises: current.exercises.map((exercise) =>
                  exercise.id === sessionExerciseId
                    ? {
                        ...rollbackExercise,
                        completed: exercise.completed,
                        completedAt: exercise.completedAt,
                      }
                    : exercise,
                ),
              }
            : current,
        );
        setSessionExerciseDrafts((current) => ({
          ...current,
          [sessionExerciseId]: toSessionExerciseDraft(rollbackExercise),
        }));
      }

      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
      return false;
    } finally {
      setSavingSessionExerciseIds((current) =>
        current.filter((id) => id !== sessionExerciseId),
      );
    }
  }

  function handleSessionExerciseFieldChange(
    sessionExerciseId: string,
    field: keyof SessionExerciseDraft,
    value: number | string,
  ) {
    if (!activeSession || isMutating) {
      return;
    }

    const currentExercise = activeSession.exercises.find(
      (exercise) => exercise.id === sessionExerciseId,
    );

    if (!currentExercise) {
      return;
    }

    rollbackSnapshotRef.current[sessionExerciseId] =
      rollbackSnapshotRef.current[sessionExerciseId] ?? { ...currentExercise };

    const nextDraft = {
      ...(sessionExerciseDrafts[sessionExerciseId] ?? toSessionExerciseDraft(currentExercise)),
      [field]: value,
    } as SessionExerciseDraft;

    pendingDraftsRef.current[sessionExerciseId] = nextDraft;

    setSessionExerciseDrafts((current) => ({
      ...current,
      [sessionExerciseId]: nextDraft,
    }));

    setActiveSession((current) =>
      current
        ? {
            ...current,
            exercises: current.exercises.map((exercise) =>
              exercise.id === sessionExerciseId
                ? {
                    ...exercise,
                    reps: field === "reps" ? Number(value) : nextDraft.reps,
                    restSeconds:
                      field === "restSeconds" ? Number(value) : nextDraft.restSeconds,
                    sets: field === "sets" ? Number(value) : nextDraft.sets,
                    weight:
                      field === "weight"
                        ? parseWeightDraft(String(value))
                        : parseWeightDraft(nextDraft.weight),
                  }
                : exercise,
            ),
          }
        : current,
    );

    if (editTimersRef.current[sessionExerciseId]) {
      clearTimeout(editTimersRef.current[sessionExerciseId]);
    }

    editTimersRef.current[sessionExerciseId] = setTimeout(() => {
      void persistSessionExerciseDraft(activeSession.id, sessionExerciseId, nextDraft);
    }, 450);
  }

  async function handleFinishWorkout() {
    if (isMutating) {
      return;
    }

    if (!activeSession) {
      setNotice({ kind: "info", text: copy.session.startFirst });
      return;
    }

    if (activeSessionExercises.length === 0) {
      setNotice({ kind: "info", text: copy.addExerciseBeforeLogging });
      return;
    }

    if (completedExerciseCount === 0) {
      setNotice({ kind: "info", text: copy.noExercisesCompleted });
      return;
    }

    setPendingMutation({ type: "finish-workout" });
    setNotice(null);
    clearSessionEditTimers();

    try {
      // Save what is still on screen before the session closes.
      if (!(await flushPendingDrafts(activeSession.id))) {
        return;
      }

      const workoutLog = await finishWorkoutSessionAction(activeSession.id);
      const completedExercises = workoutLog.exercises.filter((exercise) => exercise.completed).length;
      setLogs((currentLogs) => [workoutLog, ...currentLogs]);
      setActiveSession(null);
      setNotice({ kind: "success", text: copy.session.finished });
      trackEvent(analyticsEvents.workoutCompleted, {
        completed_exercises: completedExercises,
        total_exercises: workoutLog.exercises.length,
      });
    } catch (error) {
      captureClientError(error, {
        action: "finish_workout_session",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setPendingMutation(null);
    }
  }

  async function handleCancelWorkout() {
    if (isMutating) {
      return;
    }

    if (!activeSession) {
      setNotice({ kind: "info", text: copy.session.startFirst });
      return;
    }

    setPendingMutation({ type: "cancel-workout" });
    setNotice(null);
    clearSessionEditTimers();

    try {
      await cancelWorkoutSessionAction(activeSession.id);
      pendingDraftsRef.current = {};
      setActiveSession(null);
      setNotice({ kind: "success", text: copy.session.cancelled });
    } catch (error) {
      captureClientError(error, {
        action: "cancel_workout_session",
        module: "fitness",
        route: "/dashboard/fitness",
      });
      await flushPendingDrafts(activeSession.id);
      setNotice({
        kind: "error",
        text: getErrorMessage(error, copy.fallbackError),
      });
    } finally {
      setPendingMutation(null);
    }
  }

  return (
    <div
      className="momentum-scope fitness-execution-scope"
      data-momentum-state={fitnessMomentumState}
    >
      <h1 className="sr-only">{copy.badge}</h1>

      {notice ? (
        <StatusNotice aria-live="polite" className="mb-4" variant={notice.kind}>
          {notice.text}
        </StatusNotice>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-3">
          <form className="relative" onSubmit={handleSearch} role="search">
            <Input
              aria-label={copy.catalog.searchAria}
              className="pr-14"
              disabled={catalogState === "loading"}
              enterKeyHint="search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.catalog.searchPlaceholder}
              value={query}
            />
            <button
              aria-label={copy.catalog.searchButton}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-2xl text-[var(--landing-text-muted)] hover:text-[var(--landing-text)]"
              disabled={catalogState === "loading"}
              type="submit"
            >
              {catalogState === "loading" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Search className="size-4" />
              )}
            </button>
          </form>

          {results.length === 0 ? (
            <p className="flex items-center gap-2 px-3 py-4 text-sm text-[var(--landing-text-muted)]">
              {catalogState === "loading" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {copy.catalog.loading}
                </>
              ) : (
                copy.catalog.noResults
              )}
            </p>
          ) : (
            <>
              <p className="px-3 text-sm text-[var(--landing-text-muted)]">
                {copy.catalog.showing(visibleResults.length, results.length)}
              </p>
              <ul className="space-y-1">
                {visibleResults.map((exercise) => (
                  <li key={exercise.id}>
                    <ExerciseResultRow
                      active={selectedExercise?.id === exercise.id}
                      commonCopy={commonCopy}
                      exercise={exercise}
                      loading={loadingExerciseId === exercise.id}
                      onSelect={handleSelectExercise}
                    />
                  </li>
                ))}
              </ul>
              {hasMoreResults ? (
                <Button
                  className="w-full"
                  onClick={() =>
                    setVisibleResultsCount((current) =>
                      Math.min(current + CATALOG_VISIBLE_BATCH_SIZE, results.length),
                    )
                  }
                  type="button"
                  variant="ghost"
                >
                  {copy.catalog.showMore}
                </Button>
              ) : null}
            </>
          )}

          <p className="px-3 text-xs text-[var(--landing-text-muted)]">
            {copy.catalog.credit}{" "}
            <a
              className="underline"
              href="https://github.com/laurentwu/open-exercises-dataset"
              rel="noreferrer"
              target="_blank"
            >
              Open Exercises Dataset
            </a>{" "}
            (
            <a
              className="underline"
              href="https://creativecommons.org/licenses/by/4.0/"
              rel="noreferrer"
              target="_blank"
            >
              CC BY 4.0
            </a>
            )
          </p>
        </div>

        {isWide ? (
          <div className="min-w-0 self-start overflow-y-auto rounded-[1.5rem] bg-[var(--landing-surface)] lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)]">
            {selectedExercise ? (
              <>
                <div className="space-y-4 p-5">
                  <h2 className="sr-only">{selectedExercise.name}</h2>
                  <ExerciseDetailBody
                    commonCopy={commonCopy}
                    config={exerciseConfig}
                    copy={copy}
                    exercise={selectedExercise}
                    onConfigChange={setExerciseConfig}
                    showName
                  />
                </div>
                <div className="sticky bottom-0 bg-[var(--landing-surface)] px-5 py-4">
                  <AddExerciseButton
                    copy={copy}
                    disabled={!activePlan || !selectedExercise.internalId || isMutating}
                    hint={activePlan ? null : copy.createPlanFirst}
                    onClick={handleAddExercise}
                    saving={pendingMutation?.type === "add-exercise"}
                  />
                </div>
              </>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 p-8 text-center">
                {detailState === "loading" ? (
                  <Loader2 className="size-6 animate-spin text-[var(--landing-text-muted)]" />
                ) : (
                  <Dumbbell className="size-8 text-[var(--landing-text-muted)]" />
                )}
                <p className="text-sm text-[var(--landing-text-muted)]">
                  {detailState === "loading"
                    ? copy.inspector.loadingDetails
                    : copy.inspector.emptyTitle}
                </p>
              </div>
            )}
          </div>
        ) : selectedExercise ? (
          <Modal
            footer={
              <div className="w-full space-y-3">
              {notice ? (
                <StatusNotice aria-live="polite" variant={notice.kind}>
                  {notice.text}
                </StatusNotice>
              ) : null}
              <AddExerciseButton
                copy={copy}
                disabled={!activePlan || !selectedExercise.internalId || isMutating}
                hint={activePlan ? null : copy.createPlanFirst}
                onClick={handleAddExercise}
                saving={pendingMutation?.type === "add-exercise"}
              />
              </div>
            }
            onOpenChange={setDetailSheetOpen}
            open={detailSheetOpen}
            title={selectedExercise.name}
          >
            <div
              className={cn(
                "space-y-5 overflow-y-auto",
                notice ? "max-h-[calc(100dvh-25rem)]" : "max-h-[calc(100dvh-19rem)]",
              )}
            >
              <ExerciseDetailBody
                commonCopy={commonCopy}
                config={exerciseConfig}
                copy={copy}
                exercise={selectedExercise}
                onConfigChange={setExerciseConfig}
              />
            </div>
          </Modal>
        ) : null}

        <div
          className={cn(
            "min-w-0 lg:col-span-2 xl:col-span-1",
            activeSession && "order-first lg:order-none",
          )}
        >
          <WorkoutBuilder
            createPlanError={notice?.kind === "error" ? notice.text : null}
          activePlan={activePlan}
          activeSession={activeSession}
          activeSessionExercises={activeSessionExercises}
          completedExerciseCount={completedExerciseCount}
          commonCopy={commonCopy}
          copy={copy}
          logs={logs}
          planDescription={planDescription}
          planName={planName}
          cancellingWorkout={pendingMutation?.type === "cancel-workout"}
          creatingPlan={pendingMutation?.type === "create-plan"}
          createPlanSheetOpen={createPlanSheetOpen}
          finishingWorkout={pendingMutation?.type === "finish-workout"}
          mutationPending={isMutating}
          pendingRemovalId={
            pendingMutation?.type === "remove-exercise"
              ? pendingMutation.exerciseId
              : null
          }
          plans={plans}
          sessionExerciseDrafts={sessionExerciseDrafts}
          savingSessionExerciseIds={savingSessionExerciseIds}
          sortedPlanExercises={sortedPlanExercises}
          startingWorkout={pendingMutation?.type === "start-workout"}
          workoutSessionPlanId={activeSession?.workoutPlanId ?? null}
          onCreatePlan={handleCreatePlan}
          onCreatePlanSheetOpenChange={(open) => {
              setNotice(null);
              setCreatePlanSheetOpen(open);
            }}
          onCancelWorkout={handleCancelWorkout}
          onFinishWorkout={handleFinishWorkout}
          onPlanDescriptionChange={setPlanDescription}
          onPlanNameChange={setPlanName}
          onSessionExerciseFieldChange={handleSessionExerciseFieldChange}
          onToggleExerciseCompletion={handleExerciseCompletionToggle}
          onRemoveExercise={handleRemoveExercise}
          onSelectPlan={setActivePlan}
          onStartWorkout={handleStartWorkout}
          remainingExerciseCount={remainingExerciseCount}
          />
        </div>
      </section>
    </div>
  );
}

function ExerciseResultRow({
  active,
  commonCopy,
  exercise,
  loading,
  onSelect,
}: {
  active: boolean;
  commonCopy: CommonCopy;
  exercise: ExerciseSummary;
  loading: boolean;
  onSelect: (exercise: ExerciseSummary) => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors hover:bg-[var(--landing-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-strong)]",
        active && "bg-[var(--landing-surface-strong)] hover:bg-[var(--landing-surface-strong)]",
      )}
      onClick={() => onSelect(exercise)}
      type="button"
    >
      <ExerciseMedia className="size-14 shrink-0 rounded-xl" exercise={exercise} />
      <span className="min-w-0 flex-1 break-words">
        <span className="block text-sm font-medium">{exercise.name}</span>
        <span className="mt-0.5 block text-sm text-[var(--landing-text-muted)]">
          {getMetaValue(exercise.bodyPart, commonCopy.notSpecified)},{" "}
          {getMetaValue(exercise.equipment, commonCopy.notSpecified).toLowerCase()}
        </span>
      </span>
      {loading ? <Loader2 className="size-4 shrink-0 animate-spin" /> : null}
    </button>
  );
}

function ExerciseDetailBody({
  commonCopy,
  config,
  copy,
  exercise,
  onConfigChange,
  showName = false,
}: {
  commonCopy: CommonCopy;
  config: ExerciseConfig;
  copy: FitnessCopy;
  exercise: ExerciseDetail;
  onConfigChange: (config: ExerciseConfig) => void;
  showName?: boolean;
}) {
  const target = getMetaValue(exercise.target, commonCopy.notSpecified);
  const secondary = exercise.secondaryMuscles.map((muscle) => muscle.trim()).filter(Boolean);

  return (
    <>
      <ExerciseMedia
        className="aspect-[16/9] w-full rounded-2xl border-0 bg-white lg:aspect-auto lg:h-56"
        exercise={exercise}
        large
        mode="detail"
      />
      <div className="break-words">
        {showName ? (
          <p aria-hidden="true" className="text-2xl font-semibold tracking-tight">
            {exercise.name}
          </p>
        ) : null}
        <p className="mt-1 text-sm leading-6 text-[var(--landing-text-muted)]">
          {target}.
          {secondary.length > 0
            ? ` ${copy.inspector.alsoUses(secondary.join(", ").toLowerCase())}`
            : ""}
        </p>
      </div>

      {exercise.instructions.length > 0 ? <InstructionList exercise={exercise} /> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stepper
          copy={copy}
          label={copy.inspector.sets}
          min={1}
          onChange={(sets) => onConfigChange({ ...config, sets })}
          value={config.sets}
        />
        <Stepper
          copy={copy}
          label={copy.inspector.reps}
          min={1}
          onChange={(reps) => onConfigChange({ ...config, reps })}
          value={config.reps}
        />
        <Stepper
          className="col-span-2 sm:col-span-1"
          copy={copy}
          label={copy.inspector.restSeconds}
          min={0}
          onChange={(restSeconds) => onConfigChange({ ...config, restSeconds })}
          step={15}
          value={config.restSeconds}
        />
      </div>

      <Disclosure summary={copy.inspector.notes}>
        <textarea
          aria-label={copy.inspector.notes}
          className="min-h-20 w-full resize-none rounded-2xl border border-[var(--landing-border)] bg-[var(--landing-bg-elevated)] px-4 py-3 text-sm outline-none placeholder:text-[var(--landing-text-faint)] focus:border-[var(--landing-accent-strong)]"
          onChange={(event) => onConfigChange({ ...config, notes: event.target.value })}
          placeholder={copy.inspector.notesPlaceholder}
          value={config.notes}
        />
      </Disclosure>
    </>
  );
}

function Stepper({
  className,
  copy,
  label,
  min,
  onChange,
  step = 1,
  value,
}: {
  className?: string;
  copy: FitnessCopy;
  label: string;
  min: number;
  onChange: (value: number) => void;
  step?: number;
  value: number;
}) {
  const buttonClass =
    "flex size-11 shrink-0 items-center justify-center rounded-xl text-[var(--landing-text-muted)] hover:text-[var(--landing-text)] disabled:opacity-40";

  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <p className="text-sm text-[var(--landing-text-muted)]">{label}</p>
      <div className="flex items-center rounded-2xl bg-[var(--landing-surface-strong)]">
        <button
          aria-label={copy.inspector.decrease(label)}
          className={buttonClass}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
          type="button"
        >
          <Minus className="size-4" />
        </button>
        <NumberInput
          aria-label={label}
          className="min-w-0 flex-1 border-0 bg-transparent px-0 text-center text-lg font-semibold shadow-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          min={min}
          onValueChange={onChange}
          value={value}
        />
        <button
          aria-label={copy.inspector.increase(label)}
          className={buttonClass}
          onClick={() => onChange(value + step)}
          type="button"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

function AddExerciseButton({
  copy,
  disabled,
  hint,
  onClick,
  saving,
}: {
  copy: FitnessCopy;
  disabled: boolean;
  hint: string | null;
  onClick: () => void;
  saving: boolean;
}) {
  return (
    <div className="w-full space-y-2">
      {hint ? <p className="text-center text-sm text-[var(--landing-text-muted)]">{hint}</p> : null}
      <Button className="w-full" disabled={disabled} onClick={onClick} size="lg" type="button">
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
        {copy.inspector.addToWorkout}
      </Button>
    </div>
  );
}

function WorkoutBuilder({
  activePlan,
  activeSession,
  activeSessionExercises,
  completedExerciseCount,
  cancellingWorkout,
  commonCopy,
  copy,
  createPlanError,
  createPlanSheetOpen,
  creatingPlan,
  finishingWorkout,
  logs,
  mutationPending,
  onCreatePlan,
  onCreatePlanSheetOpenChange,
  onCancelWorkout,
  onFinishWorkout,
  onPlanDescriptionChange,
  onPlanNameChange,
  onSessionExerciseFieldChange,
  onToggleExerciseCompletion,
  onRemoveExercise,
  onSelectPlan,
  onStartWorkout,
  pendingRemovalId,
  planDescription,
  planName,
  plans,
  remainingExerciseCount,
  sessionExerciseDrafts,
  savingSessionExerciseIds,
  sortedPlanExercises,
  startingWorkout,
  workoutSessionPlanId,
}: {
  activePlan: WorkoutPlan | null;
  activeSession: WorkoutSession | null;
  activeSessionExercises: WorkoutSession["exercises"];
  completedExerciseCount: number;
  cancellingWorkout: boolean;
  commonCopy: CommonCopy;
  copy: FitnessCopy;
  createPlanError: string | null;
  createPlanSheetOpen: boolean;
  creatingPlan: boolean;
  finishingWorkout: boolean;
  logs: WorkoutLog[];
  mutationPending: boolean;
  onCreatePlan: (event: FormEvent<HTMLFormElement>) => void;
  onCreatePlanSheetOpenChange: (open: boolean) => void;
  onCancelWorkout: () => void;
  onFinishWorkout: () => void;
  onPlanDescriptionChange: (value: string) => void;
  onPlanNameChange: (value: string) => void;
  onSessionExerciseFieldChange: (
    exerciseId: string,
    field: keyof SessionExerciseDraft,
    value: number | string,
  ) => void;
  onToggleExerciseCompletion: (exerciseId: string) => void;
  onRemoveExercise: (exerciseId: string) => void;
  onSelectPlan: (plan: WorkoutPlan) => void;
  onStartWorkout: () => void;
  pendingRemovalId: string | null;
  planDescription: string;
  planName: string;
  plans: WorkoutPlan[];
  remainingExerciseCount: number;
  sessionExerciseDrafts: Record<string, SessionExerciseDraft>;
  savingSessionExerciseIds: string[];
  sortedPlanExercises: WorkoutPlan["exercises"];
  startingWorkout: boolean;
  workoutSessionPlanId: string | null;
}) {
  return (
    <aside className="space-y-6">
      <Modal
        onOpenChange={onCreatePlanSheetOpenChange}
        open={createPlanSheetOpen}
        title={copy.plan.newPlan}
      >
        {createPlanError ? (
          <StatusNotice aria-live="polite" className="mb-4" variant="error">
            {createPlanError}
          </StatusNotice>
        ) : null}
        <WorkoutPlanForm
          copy={copy}
          creatingPlan={creatingPlan}
          mutationPending={mutationPending}
          planDescription={planDescription}
          planName={planName}
          onCreatePlan={onCreatePlan}
          onPlanDescriptionChange={onPlanDescriptionChange}
          onPlanNameChange={onPlanNameChange}
        />
      </Modal>

      <div className="space-y-4">
        <div className="break-words">
          <h2 className="text-2xl font-semibold tracking-tight">
            {activePlan?.name ?? copy.builder.noWorkout}
          </h2>
          <p className="mt-1 text-sm text-[var(--landing-text-muted)]">
            {activeSession
              ? copy.session.startedAt(new Date(activeSession.startedAt).toLocaleString())
              : copy.plan.count(sortedPlanExercises.length)}
          </p>
        </div>

        {activeSession ? (
          <div className="space-y-3">
              <div className={cn(
                "rounded-[1.25rem] border border-[var(--landing-border)] bg-[var(--landing-bg-elevated)] px-4 py-3 sm:rounded-[1.5rem]",
                activeSession && "operational-active",
              )}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--landing-text)]">
                    {copy.builder.progressCompleted(
                      completedExerciseCount,
                      activeSessionExercises.length || sortedPlanExercises.length,
                    )}
                  </p>
                  {activeSession ? (
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--landing-text-muted)]">
                      <span className="operational-dot" data-live="true" />
                      {copy.session.liveLabel}
                    </span>
                  ) : null}
                </div>
                <div className="operational-track mt-3 h-2">
                  <div
                    className="operational-fill"
                    data-state={completedExerciseCount > 0 && remainingExerciseCount === 0 ? "resolved" : undefined}
                    style={{
                      width: `${Math.max(
                        (((activeSessionExercises.length || sortedPlanExercises.length) === 0
                          ? 0
                          : completedExerciseCount /
                            (activeSessionExercises.length || sortedPlanExercises.length)) *
                          100),
                        0,
                      )}%`,
                    }}
                  />
                </div>
                <p className="mt-3 text-sm text-[var(--landing-text-muted)]">
                  {copy.builder.progressRemaining(remainingExerciseCount)}
                </p>
              </div>
                <div className="flex flex-col gap-2">
                  <Button
                    disabled={
                      mutationPending ||
                      activeSessionExercises.length === 0 ||
                      savingSessionExerciseIds.length > 0
                    }
                    onClick={onFinishWorkout}
                    type="button"
                  >
                    {finishingWorkout ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                    {copy.session.finishAction}
                  </Button>
                  <Button
                    disabled={mutationPending || savingSessionExerciseIds.length > 0}
                    onClick={onCancelWorkout}
                    type="button"
                    variant="ghost"
                  >
                    {cancellingWorkout ? <Loader2 className="size-4 animate-spin" /> : <Circle className="size-4" />}
                    {copy.session.cancelAction}
                  </Button>
                </div>
              {activeSessionExercises.map((item) => {
                    const completed = item.completed;

                    return (
                      <div
                      className={cn(
                        "rounded-[1.25rem] border bg-[var(--landing-surface)] p-4 transition-[border-color,background-color,box-shadow] duration-200 sm:rounded-[24px]",
                        completed
                          ? "operational-active border-[var(--landing-accent-strong)] bg-[color-mix(in_srgb,var(--landing-accent-soft)_40%,white_20%)] shadow-[var(--landing-chip-inset-shadow)]"
                          : "border-[var(--landing-border)]",
                      )}
                      key={item.id}
                    >
                        <div className="flex items-start gap-3">
                          <ExerciseMedia
                            className="h-20 w-20 shrink-0 rounded-[1rem]"
                            exercise={item}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="space-y-3">
                              <div>
                                <h3 className="mt-1 font-semibold tracking-tight">
                                  {item.name}
                                </h3>
                                <p className="mt-1 text-sm text-[var(--landing-text-muted)]">
                                  {Array.from(new Set([
                                    getMetaValue(
                                      item.bodyPart,
                                      commonCopy.notSpecified,
                                    ),
                                    getMetaValue(
                                      item.target,
                                      commonCopy.notSpecified,
                                    ),
                                  ])).join(commonCopy.slashSeparator)}
                                </p>
                              </div>
                              <button
                                aria-pressed={completed}
                                className={cn(
                                  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-3 text-sm font-medium transition",
                                  completed
                                    ? "border-[var(--landing-accent-strong)] bg-[var(--landing-accent-soft)] text-[var(--landing-accent)]"
                                    : "border-[var(--landing-border)] bg-[var(--landing-bg-elevated)] text-[var(--landing-text-muted)]",
                                )}
                                disabled={
                                  mutationPending ||
                                  savingSessionExerciseIds.includes(item.id)
                                }
                                onClick={() => onToggleExerciseCompletion(item.id)}
                                type="button"
                              >
                                {savingSessionExerciseIds.includes(item.id) ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : completed ? (
                                  <CheckCircle2 className="size-4" />
                                ) : (
                                  <Circle className="size-4" />
                                )}
                                {completed
                                  ? copy.builder.markComplete
                                  : copy.builder.markPending}
                              </button>
                            </div>
                          </div>
                        </div>
                        <fieldset
                          className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2"
                          disabled={mutationPending}
                        >
                          <NumberField
                            label={copy.builder.sets}
                            min={1}
                            onChange={(value) =>
                              onSessionExerciseFieldChange(item.id, "sets", value)
                            }
                            value={sessionExerciseDrafts[item.id]?.sets ?? item.sets ?? 1}
                          />
                          <NumberField
                            label={copy.builder.reps}
                            min={1}
                            onChange={(value) =>
                              onSessionExerciseFieldChange(item.id, "reps", value)
                            }
                            value={sessionExerciseDrafts[item.id]?.reps ?? item.reps ?? 1}
                          />
                          <NumberField
                            label={copy.builder.rest}
                            min={0}
                            onChange={(value) =>
                              onSessionExerciseFieldChange(item.id, "restSeconds", value)
                            }
                            value={
                              sessionExerciseDrafts[item.id]?.restSeconds ??
                              item.restSeconds ??
                              0
                            }
                          />
                          <WeightField
                            label={copy.builder.weight}
                            onChange={(value) =>
                              onSessionExerciseFieldChange(item.id, "weight", value)
                            }
                            value={
                              sessionExerciseDrafts[item.id]?.weight ??
                              formatWeightDraft(item.weight)
                            }
                          />
                        </fieldset>
                        {savingSessionExerciseIds.includes(item.id) ? (
                          <p className="mt-3 text-xs font-medium text-[var(--landing-text-muted)]">
                            {copy.session.savingExercise}
                          </p>
                        ) : null}
                        {item.notes ? (
                          <>
                            <Disclosure className="mt-3 sm:hidden" summary={copy.builder.notes}>
                              <p className="text-sm leading-6 text-[var(--landing-text-muted)]">
                                {item.notes}
                              </p>
                            </Disclosure>
                            <p className="mt-3 hidden text-sm leading-6 text-[var(--landing-text-muted)] sm:block">
                              {item.notes}
                            </p>
                          </>
                        ) : null}
                      </div>
                    );
                  })}
          </div>
        ) : null}

        {!activeSession && sortedPlanExercises.length > 0 ? (
          <>
            <ul className="space-y-3">
              {sortedPlanExercises.map((item) => (
                <li className="flex items-center gap-3" key={item.id}>
                  <ExerciseMedia className="size-14 shrink-0 rounded-xl" exercise={item.exercise} />
                  <div className="min-w-0 flex-1 break-words">
                    <p className="text-sm font-medium">{item.exercise.name}</p>
                    <p className="text-sm text-[var(--landing-text-muted)]">
                      {copy.plan.setsOfReps(item.sets ?? 1, item.reps ?? 1)}
                      {item.restSeconds ? ` · ${item.restSeconds} s` : ""}
                    </p>
                    {item.notes ? (
                      <p className="text-xs text-[var(--landing-text-muted)]">{item.notes}</p>
                    ) : null}
                  </div>
                  <button
                    aria-label={copy.plan.remove(item.exercise.name)}
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl text-[var(--landing-text-muted)] hover:bg-[var(--landing-surface)] hover:text-[var(--landing-text)] disabled:opacity-40"
                    disabled={mutationPending}
                    onClick={() => onRemoveExercise(item.id)}
                    type="button"
                  >
                    {pendingRemovalId === item.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <Button
              className="w-full"
              disabled={mutationPending || !activePlan}
              onClick={onStartWorkout}
              size="lg"
              type="button"
            >
              {startingWorkout ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
              {copy.session.startAction}
            </Button>
          </>
        ) : null}

        {!activeSession && sortedPlanExercises.length === 0 ? (
          <p className="text-sm leading-6 text-[var(--landing-text-muted)]">
            {activePlan ? copy.builder.emptyPlan : copy.builder.noWorkoutDescription}
          </p>
        ) : null}

        {plans.length > 1 ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {plans.map((plan) => (
              <button
                aria-pressed={activePlan?.id === plan.id}
                className={cn(
                  "min-h-11 max-w-[16rem] shrink-0 truncate rounded-full px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60",
                  activePlan?.id === plan.id
                    ? "bg-[var(--landing-surface-strong)] text-[var(--landing-text)]"
                    : "text-[var(--landing-text-muted)] hover:bg-[var(--landing-surface)]",
                )}
                disabled={
                  mutationPending ||
                  (workoutSessionPlanId !== null && workoutSessionPlanId !== plan.id)
                }
                key={plan.id}
                onClick={() => onSelectPlan(plan)}
                type="button"
              >
                {plan.name}
              </button>
            ))}
          </div>
        ) : null}

        <Button
          className="w-full"
          onClick={() => onCreatePlanSheetOpenChange(true)}
          type="button"
          variant="ghost"
        >
          <Plus className="size-4" />
          {copy.plan.newPlan}
        </Button>
      </div>

      {logs.length > 0 ? (
      <Card className={cn("operational-panel overflow-hidden", logs.length > 0 && !activeSession && "operational-surface-quiet")}>
        <CardHeader className="border-b border-[var(--landing-border)] bg-[var(--landing-surface)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>{copy.logs.title}</CardTitle>
            </div>
            <Badge variant="muted">{logs.length}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          {
            logs.slice(0, 5).map((log) => (
              <Link
                className="block min-w-0 break-words rounded-[20px] border border-[var(--landing-border)] bg-[var(--landing-surface)] p-4 text-sm transition hover:border-[var(--landing-border-strong)] hover:bg-[var(--landing-bg-elevated)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--landing-border-strong)]"
                href={`/dashboard/fitness/history/${log.id}`}
                key={log.id}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[var(--landing-text)]">
                      {log.workoutName ?? copy.builder.noWorkout}
                    </p>
                    <p className="mt-1 text-[var(--landing-text-muted)]">
                      {copy.logs.completedAt(
                        new Date(log.completedAt).toLocaleString(),
                      )}
                    </p>
                  </div>
                  <Badge variant="muted">{copy.logs.detailCta}</Badge>
                </div>
                <p className="mt-3 text-[var(--landing-text)]">
                  {copy.logs.progress(
                    log.exercises.filter((exercise) => exercise.completed).length,
                    log.exercises.length,
                  )}
                </p>
                <p className="mt-1 text-[var(--landing-text-muted)]">
                  {copy.logs.skippedCount(
                    log.exercises.filter((exercise) => !exercise.completed).length,
                  )}
                </p>
                <p className="mt-1 text-[var(--landing-text-muted)]">
                  {copy.logs.exerciseCount(log.exercises.length)}
                </p>
                {log.durationMinutes !== null ? (
                  <p className="mt-1 text-[var(--landing-text-muted)]">
                    {copy.detail.duration(log.durationMinutes)}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {log.exercises.slice(0, 3).map((exercise, index) => (
                    <Badge key={`${log.id}-${exercise.name}-${index}`} variant="muted">
                      {exercise.name}
                    </Badge>
                  ))}
                </div>
                {log.exercises.length > 0 ? (
                  <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--landing-text-faint)]">
                    {copy.logs.summaryLabel}
                  </p>
                ) : null}
                <div className="mt-2 space-y-2">
                  {log.exercises.slice(0, 2).map((exercise) => (
                    <div
                      className="rounded-2xl border border-[var(--landing-border)] bg-[var(--landing-bg-elevated)] px-3 py-3"
                      key={`${log.id}-${exercise.name}-${exercise.sortOrder ?? 0}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-[var(--landing-text)]">
                            {exercise.name}
                          </p>
                          <p className="mt-1 text-xs text-[var(--landing-text-muted)]">
                            {[
                              `${copy.builder.sets}: ${exercise.setsCompleted ?? "-"}`,
                              `${copy.builder.reps}: ${exercise.repsCompleted ?? "-"}`,
                              `${copy.builder.rest}: ${
                                exercise.restSeconds ? `${exercise.restSeconds}s` : "-"
                              }`,
                            ].join(" • ")}
                          </p>
                        </div>
                        <Badge variant={exercise.completed ? "success" : "muted"}>
                          {exercise.completed
                            ? copy.logs.completedStatus
                            : copy.logs.skippedStatus}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Link>
            ))
          }
        </CardContent>
      </Card>
      ) : null}
    </aside>
  );
}

function ExerciseMedia({
  className,
  exercise,
  large = false,
  mode = "thumbnail",
}: {
  className?: string;
  exercise: {
    gifUrl?: string | null;
    imageUrl?: string | null;
    name: string;
    resolvedMedia?: ExerciseResolvedMedia | null;
    videoUrl?: string | null;
  };
  large?: boolean;
  mode?: "detail" | "thumbnail";
}) {
  const media =
    mode === "detail"
      ? resolveExerciseDetailMedia(exercise)
      : resolveExerciseThumbnailMedia(exercise);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[24px] border border-[var(--landing-border)] bg-[var(--landing-surface-alt)]",
        className,
      )}
    >
      {media?.type === "image" || media?.type === "gif" ? (
        <Image
          alt={exercise.name}
          className="bg-white object-contain"
          fill
          sizes="(max-width: 768px) 100vw, 420px"
          src={media.url}
          unoptimized
        />
      ) : media?.type === "video" ? (
        <video
          autoPlay={mode === "detail"}
          className="h-full w-full object-cover"
          controls={large}
          loop
          muted
          playsInline
          poster={exercise.imageUrl ?? undefined}
          preload={mode === "detail" ? "metadata" : "none"}
          src={media.url}
        />
      ) : exercise.gifUrl || exercise.videoUrl ? (
        <div className="flex h-full min-h-44 items-center justify-center text-[var(--landing-accent)]">
          <Play className="size-6" />
        </div>
      ) : (
        <div className="flex h-full min-h-44 items-center justify-center text-[var(--landing-text-muted)]">
          <Dumbbell className="size-8" />
        </div>
      )}
    </div>
  );
}

function resolveExerciseThumbnailMedia(exercise: {
  imageUrl?: string | null;
}): ExerciseResolvedMedia | null {
  return exercise.imageUrl ? { type: "image", url: exercise.imageUrl } : null;
}

function resolveExerciseDetailMedia(exercise: {
  gifUrl?: string | null;
  imageUrl?: string | null;
  resolvedMedia?: ExerciseResolvedMedia | null;
  videoUrl?: string | null;
}): ExerciseResolvedMedia | null {
  if (exercise.resolvedMedia?.url) {
    return exercise.resolvedMedia;
  }

  if (exercise.videoUrl && exercise.gifUrl) {
    return { type: "video", url: exercise.videoUrl };
  }
  if (exercise.gifUrl) {
    return { type: "gif", url: exercise.gifUrl };
  }
  if (exercise.videoUrl) {
    return { type: "video", url: exercise.videoUrl };
  }
  if (exercise.imageUrl) {
    return { type: "image", url: exercise.imageUrl };
  }

  return null;
}

function NumberField({
  label,
  min,
  onChange,
  value,
}: {
  label: string;
  min: number;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <NumberInput min={min} onValueChange={onChange} value={value} />
    </label>
  );
}

function WeightField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <Input
        inputMode="decimal"
        onChange={(event) => {
          // Digits with one optional decimal separator, so "12kg" never looks saved.
          if (/^\d*([.,]\d*)?$/.test(event.target.value)) {
            onChange(event.target.value);
          }
        }}
        placeholder="0"
        type="text"
        value={value}
      />
    </label>
  );
}

function InstructionList({ exercise }: { exercise: ExerciseDetail }) {
  return (
    <ol className="space-y-2 text-sm leading-6 text-[var(--landing-text-muted)]">
      {exercise.instructions.map((instruction, index) => (
        <li className="flex gap-3" key={`${exercise.id}-instruction-${index}`}>
          <span className="font-semibold text-[var(--landing-accent)]">
            {index + 1}
          </span>
          <span>{instruction}</span>
        </li>
      ))}
    </ol>
  );
}

function WorkoutPlanForm({
  copy,
  creatingPlan,
  mutationPending,
  onCreatePlan,
  onPlanDescriptionChange,
  onPlanNameChange,
  planDescription,
  planName,
}: {
  copy: FitnessCopy;
  creatingPlan: boolean;
  mutationPending: boolean;
  onCreatePlan: (event: FormEvent<HTMLFormElement>) => void;
  onPlanDescriptionChange: (value: string) => void;
  onPlanNameChange: (value: string) => void;
  planDescription: string;
  planName: string;
}) {
  return (
    <form className="space-y-4" onSubmit={onCreatePlan}>
      <div className="space-y-4">
        <label className="block space-y-2 text-sm font-medium">
          <span>{copy.builder.planName}</span>
          <Input
            disabled={creatingPlan}
            onChange={(event) => onPlanNameChange(event.target.value)}
            placeholder={copy.defaults.planName}
            required
            value={planName}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>{copy.builder.planDescription}</span>
          <Input
            disabled={creatingPlan}
            onChange={(event) => onPlanDescriptionChange(event.target.value)}
            value={planDescription}
          />
        </label>
      </div>
      <Button className="w-full" disabled={mutationPending} type="submit">
        {creatingPlan ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Plus className="size-4" />
        )}
        {copy.builder.savePlan}
      </Button>
    </form>
  );
}
