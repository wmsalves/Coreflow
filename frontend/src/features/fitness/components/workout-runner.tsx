"use client";

import { Check, Loader2, Minus, Plus } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { NumberInput } from "@/components/ui/number-input";
import type { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import { getExerciseDetailAction } from "@/features/fitness/actions";
import type { WorkoutLog, WorkoutSession } from "@/features/fitness/types";
import { cn } from "@/lib/utils";

type FitnessCopy = (typeof dashboardCopy)["en"]["fitness"];
type SessionExercise = WorkoutSession["exercises"][number];
export type SessionExerciseDraft = {
  reps: number;
  restSeconds: number;
  sets: number;
  weight: string;
};

// Which sets are done is kept on this device until the workout ends.
type Progress = {
  done: Record<string, number>;
  restEndsAt: number | null;
  restSeconds: number;
};

const EMPTY_PROGRESS: Progress = { done: {}, restEndsAt: null, restSeconds: 0 };
const PROGRESS_EVENT = "coreflow:workout-progress";
// Used when the browser blocks storage, so marking sets still works.
const memory = new Map<string, string>();

export function workoutProgressKey(sessionId: string) {
  return `coreflow:workout:${sessionId}`;
}

function readRaw(key: string) {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeProgress(key: string, progress: Progress | null) {
  const raw = progress ? JSON.stringify(progress) : null;

  if (raw) {
    memory.set(key, raw);
  } else {
    memory.delete(key);
  }

  try {
    if (raw) {
      window.localStorage.setItem(key, raw);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Storage is full or blocked: the in-memory copy is enough for this visit.
  }

  window.dispatchEvent(new Event(PROGRESS_EVENT));
}

export function clearWorkoutProgress(sessionId: string) {
  writeProgress(workoutProgressKey(sessionId), null);
}

function subscribe(onChange: () => void) {
  window.addEventListener(PROGRESS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parseProgress(raw: string | null): Progress {
  try {
    return raw ? { ...EMPTY_PROGRESS, ...(JSON.parse(raw) as Partial<Progress>) } : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}

const currentTime = () => Date.now();

function formatRest(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function WorkoutRunner({
  cancelling,
  copy,
  drafts,
  exercises,
  finishing,
  logs,
  media,
  mutationPending,
  notice,
  onCancel,
  onFieldChange,
  onFinish,
  onToggleCompletion,
  savingIds,
  sessionId,
  title,
}: {
  cancelling: boolean;
  copy: FitnessCopy;
  drafts: Record<string, SessionExerciseDraft>;
  exercises: SessionExercise[];
  finishing: boolean;
  logs: WorkoutLog[];
  media: (exercise: SessionExercise, large: boolean, still?: boolean) => ReactNode;
  mutationPending: boolean;
  notice: ReactNode;
  onCancel: () => void;
  onFieldChange: (exerciseId: string, field: keyof SessionExerciseDraft, value: number | string) => void;
  onFinish: (setsDone: Record<string, number>) => void;
  onToggleCompletion: (exerciseId: string) => void;
  savingIds: string[];
  sessionId: string;
  title: string;
}) {
  const storageKey = workoutProgressKey(sessionId);
  const raw = useSyncExternalStore(subscribe, () => readRaw(storageKey), () => null);
  const progress = useMemo(() => parseProgress(raw), [raw]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<{ id: string; steps: string[] } | null>(null);
  const [now, setNow] = useState(0);

  const setsOf = (exercise: SessionExercise) =>
    Math.max(1, drafts[exercise.id]?.sets ?? exercise.sets ?? 1);
  // What was marked on this device wins; the saved flag only covers a workout marked elsewhere.
  const doneOf = (exercise: SessionExercise) =>
    Math.min(progress.done[exercise.id] ?? (exercise.completed ? setsOf(exercise) : 0), setsOf(exercise));
  const isDone = (exercise: SessionExercise) => doneOf(exercise) >= setsOf(exercise);
  const lastMarkRef = useRef(0);
  // The finish button and the rest share one place; focus follows the swap.
  const actionRef = useRef<HTMLDivElement>(null);
  const moveFocusRef = useRef(false);
  const [restOver, setRestOver] = useState(false);

  function keepFocus() {
    moveFocusRef.current = actionRef.current?.contains(document.activeElement) ?? false;
  }

  const current =
    exercises.find((exercise) => exercise.id === selectedId) ??
    exercises.find((exercise) => !isDone(exercise)) ??
    exercises[exercises.length - 1];
  const externalId = current?.externalId ?? null;
  const completedCount = exercises.filter(isDone).length;

  useEffect(() => {
    if (!externalId) {
      return;
    }

    let ignore = false;
    getExerciseDetailAction(externalId)
      .then((detail) => {
        if (!ignore) {
          setInstructions({ id: externalId, steps: detail.instructions });
        }
      })
      .catch(() => {
        // The steps are a help, not part of the workout.
      });

    return () => {
      ignore = true;
    };
  }, [externalId]);

  const restEndsAt = progress.restEndsAt;

  useEffect(() => {
    if (!restEndsAt) {
      return;
    }

    const tick = () => {
      const time = Date.now();
      setNow(time);

      if (time >= restEndsAt) {
        // Only buzz when the rest ends while the person is here.
        keepFocus();
        if (time - restEndsAt < 2000) {
          // The finish button comes back where Skip was: a late tap on Skip must not mark a set.
          lastMarkRef.current = currentTime();
          navigator.vibrate?.(300);
          setRestOver(true);
        }
        writeProgress(storageKey, { ...parseProgress(readRaw(storageKey)), restEndsAt: null });
      }
    };
    const first = setTimeout(tick, 0);
    const interval = setInterval(tick, 250);

    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [restEndsAt, storageKey]);

  useLayoutEffect(() => {
    if (moveFocusRef.current) {
      moveFocusRef.current = false;
      actionRef.current?.querySelector<HTMLButtonElement>("[data-swap-focus]")?.focus();
    }
  }, [restEndsAt]);

  const lastTime = useMemo(() => {
    for (const log of logs) {
      const match = log.exercises.find(
        (exercise) => exercise.name === current?.name && exercise.setsCompleted,
      );

      if (match) {
        return match;
      }
    }

    return null;
  }, [logs, current?.name]);

  if (!current) {
    return null;
  }

  const sets = setsOf(current);
  const done = doneOf(current);
  const draft = drafts[current.id];
  const reps = draft?.reps ?? current.reps ?? 1;
  const restSeconds = draft?.restSeconds ?? current.restSeconds ?? 0;
  const weightText = draft?.weight ?? (current.weight === null ? "" : String(current.weight));
  const weight = Number(weightText.replace(",", ".")) || 0;
  const saving = savingIds.includes(current.id);
  const currentDone = isDone(current);
  const remaining = restEndsAt && now ? Math.max(0, Math.ceil((restEndsAt - now) / 1000)) : 0;
  const resting = remaining > 0;
  const formatWeight = (value: number) => String(value).replace(".", copy.runner.decimal);

  function markSets(next: number) {
    // A double tap must not mark two sets.
    if (currentTime() - lastMarkRef.current < 500) {
      return;
    }

    lastMarkRef.current = currentTime();
    const exercise = current;
    const pendingWork = exercises.some((item) =>
      item.id === exercise.id ? next < sets : !isDone(item),
    );
    const startsRest = next > done && restSeconds > 0 && pendingWork;

    setRestOver(false);
    if (startsRest) {
      keepFocus();
    }
    setNow(currentTime());
    writeProgress(storageKey, {
      done: { ...progress.done, [exercise.id]: next },
      restEndsAt: startsRest ? currentTime() + restSeconds * 1000 : null,
      restSeconds: startsRest ? restSeconds : 0,
    });

    if (next >= sets !== exercise.completed) {
      onToggleCompletion(exercise.id);
    }

    // Stay on this exercise unless its last set was just marked.
    const following =
      next >= sets
        ? exercises.find((item) => item.id !== exercise.id && !isDone(item))
        : undefined;
    setSelectedId(following?.id ?? exercise.id);
  }

  const rest = resting ? (
    <div className="rest-in flex flex-wrap items-center justify-center gap-x-4 gap-y-1" role="timer">
      <div className="w-24 shrink-0 sm:w-32 [&_.focus-orbit]:w-full">
        <FocusOrbit
          cycles={Math.min(sets, 8)}
          done={Math.min(done, 8)}
          progress={100 - (remaining / Math.max(progress.restSeconds, 1)) * 100}
        >
          <p
            className={cn(
              "text-2xl font-semibold tabular-nums transition-colors sm:text-3xl",
              remaining <= 10 && "text-[var(--area-done)]",
            )}
          >
            {formatRest(remaining)}
          </p>
        </FocusOrbit>
      </div>
      <p className="flex-1 text-sm font-medium">{copy.runner.rest}</p>
      <div className="flex gap-1">
        <Button
          onClick={() =>
            writeProgress(storageKey, {
              ...progress,
              restEndsAt: (progress.restEndsAt ?? currentTime()) + 15_000,
              restSeconds: progress.restSeconds + 15,
            })
          }
          type="button"
          variant="ghost"
        >
          +15 s
        </Button>
        <Button
          data-swap-focus
          onClick={() => {
            // Skip sits where the finish button was: a double tap must not skip.
            if (currentTime() - lastMarkRef.current < 500) {
              return;
            }

            // The finish button comes back here: the second tap must not mark a set.
            lastMarkRef.current = currentTime();
            keepFocus();
            writeProgress(storageKey, { ...progress, restEndsAt: null });
          }}
          type="button"
          variant="ghost"
        >
          {copy.runner.skip}
        </Button>
      </div>
    </div>
  ) : null;

  function changeSets(value: number) {
    // Keep what was really done, so raising the number does not mark the new sets.
    writeProgress(storageKey, { ...progress, done: { ...progress.done, [current.id]: progress.done[current.id] ?? done } });
    // Typing "12" passes through "1": stay here until the number is complete.
    setSelectedId(current.id);
    onFieldChange(current.id, "sets", value);
  }

  const steps = instructions && instructions.id === externalId ? instructions.steps : [];

  return (
    <section className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_280px]">
      <div className="order-2 min-w-0 space-y-4 lg:order-1">
        <div className="hidden break-words lg:block">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-[var(--landing-text-muted)]">
            {copy.runner.exercisesDone(completedCount, exercises.length)}
          </p>
        </div>
        <ul className="space-y-1">
          {exercises.map((item) => (
            <li key={item.id}>
              <button
                aria-current={item.id === current.id}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors hover:bg-[var(--landing-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--landing-accent-strong)]",
                  item.id === current.id && "bg-[var(--landing-surface-strong)] hover:bg-[var(--landing-surface-strong)]",
                )}
                onClick={() => {
                  setSelectedId(item.id);

                  // On phones the list sits below the exercise it opens.
                  if (window.innerWidth < 1024) {
                    window.scrollTo({ top: 0 });
                  }
                }}
                type="button"
              >
                {media(item, false)}
                <span className="min-w-0 flex-1 break-words">
                  <span className="block text-sm font-medium">{item.name}</span>
                  <span className="mt-0.5 block text-sm text-[var(--landing-text-muted)]">
                    {isDone(item)
                      ? copy.runner.completed
                      : copy.runner.setsProgress(doneOf(item), setsOf(item))}
                  </span>
                </span>
                {isDone(item) ? (
                  <Check aria-hidden="true" className="size-5 shrink-0 text-[var(--landing-accent)]" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
        <Button
          className="w-full"
          disabled={mutationPending || savingIds.length > 0}
          onClick={() =>
            onFinish(Object.fromEntries(exercises.map((item) => [item.id, doneOf(item)])))
          }
          type="button"
          variant="secondary"
        >
          {finishing ? <Loader2 className="size-4 animate-spin" /> : null}
          {copy.session.finishAction}
        </Button>
        <Button
          className="w-full"
          disabled={mutationPending || savingIds.length > 0}
          onClick={onCancel}
          type="button"
          variant="ghost"
        >
          {cancelling ? <Loader2 className="size-4 animate-spin" /> : null}
          {copy.session.cancelAction}
        </Button>
      </div>

      <div className="order-1 min-w-0 space-y-4 lg:order-2">
        <p className="flex justify-between gap-3 text-sm text-[var(--landing-text-muted)] lg:hidden">
          <span className="min-w-0 break-words">{title}</span>
          <span className="shrink-0">
            {copy.runner.position(exercises.indexOf(current) + 1, exercises.length)}
          </span>
        </p>
        {media(current, true, resting)}
        <div className="flex flex-wrap items-end justify-between gap-2 break-words">
          <h3 className="min-w-0 text-2xl font-semibold tracking-tight">{current.name}</h3>
          {lastTime ? (
            <p className="text-sm text-[var(--landing-text-muted)]">
              {copy.runner.lastTime(
                lastTime.setsCompleted ?? 0,
                lastTime.repsCompleted ?? 0,
                lastTime.weight,
              )}
            </p>
          ) : null}
        </div>

        <div className="relative grid grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-2">
          {Array.from({ length: sets }, (_, index) => (
            <button
              aria-label={copy.runner.set(index + 1)}
              aria-pressed={index < done}
              className={cn(
                "relative flex min-h-12 items-center justify-center overflow-hidden rounded-2xl bg-[var(--landing-surface-strong)] text-sm font-semibold transition-colors disabled:opacity-60",
                index < done && "text-[var(--landing-accent)]",
              )}
              disabled={mutationPending}
              key={index}
              // Tapping the last marked set undoes it.
              onClick={() => markSets(index + 1 === done ? index : index + 1)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 origin-left bg-[var(--landing-accent-soft)] transition-[scale] duration-300 motion-reduce:transition-none",
                  index < done ? "scale-x-100" : "scale-x-0",
                )}
              />
              <span className="relative flex items-center gap-1.5">
                {index < done ? <Check aria-hidden="true" className="size-4" /> : null}
                {index + 1}
              </span>
            </button>
          ))}
          {done < sets ? <SetMarker index={done} key={current.id} /> : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Adjuster
            copy={copy}
            disabled={mutationPending}
            label={copy.builder.weight}
            onDecrease={() => onFieldChange(current.id, "weight", formatWeight(Math.max(0, weight - 2.5)))}
            onIncrease={() => onFieldChange(current.id, "weight", formatWeight(weight + 2.5))}
          >
            <input
              aria-label={copy.builder.weight}
              className="w-full min-w-0 bg-transparent text-center text-lg font-semibold outline-none"
              disabled={mutationPending}
              inputMode="decimal"
              key={current.id}
              onChange={(event) => {
                if (/^\d*([.,]\d*)?$/.test(event.target.value)) {
                  onFieldChange(current.id, "weight", event.target.value);
                }
              }}
              placeholder="0"
              value={weightText}
            />
          </Adjuster>
          <Adjuster
            copy={copy}
            disabled={mutationPending}
            label={copy.builder.reps}
            onDecrease={() => onFieldChange(current.id, "reps", Math.max(1, reps - 1))}
            onIncrease={() => onFieldChange(current.id, "reps", reps + 1)}
          >
            <NumberInput
              aria-label={copy.builder.reps}
              className="min-w-0 border-0 bg-transparent px-0 text-center text-lg font-semibold shadow-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              disabled={mutationPending}
              key={current.id}
              min={1}
              onValueChange={(value) => onFieldChange(current.id, "reps", value)}
              value={reps}
            />
          </Adjuster>
        </div>

        <div ref={actionRef}>
          {rest ?? (
            <Button
              className={cn("w-full", restOver && "rest-call")}
              data-swap-focus
              disabled={mutationPending || currentDone}
              onClick={() => markSets(Math.min(done + 1, sets))}
              size="lg"
              type="button"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              {currentDone ? copy.runner.completed : copy.runner.finishSet(Math.min(done + 1, sets))}
            </Button>
          )}
        </div>
        {notice}
        {saving ? (
          <p className="text-xs text-[var(--landing-text-muted)]">{copy.session.savingExercise}</p>
        ) : null}

        <Disclosure summary={copy.runner.adjust}>
          <fieldset className="grid min-w-0 grid-cols-2 gap-3" disabled={mutationPending}>
            <label className="block space-y-2 text-sm font-medium">
              <span>{copy.builder.sets}</span>
              <NumberInput
                key={current.id}
                max={100}
                min={1}
                onValueChange={changeSets}
                value={sets}
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              <span>{copy.builder.rest}</span>
              <NumberInput
                key={current.id}
                max={86400}
                min={0}
                onValueChange={(value) => onFieldChange(current.id, "restSeconds", value)}
                value={restSeconds}
              />
            </label>
          </fieldset>
        </Disclosure>
        {current.notes ? (
          <p className="break-words text-sm leading-6 text-[var(--landing-text-muted)]">{current.notes}</p>
        ) : null}
      </div>

      <div className="order-3 min-w-0 space-y-5 lg:col-span-2 xl:col-span-1">
        {steps.length > 0 ? (
          <Disclosure key={current.id} summary={copy.runner.howTo}>
            <ol className="space-y-2 text-sm leading-6 text-[var(--landing-text-muted)]">
              {steps.map((step, index) => (
                <li className="flex gap-3" key={index}>
                  <span className="font-semibold text-[var(--landing-accent)]">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Disclosure>
        ) : null}
        <p className="text-xs text-[var(--landing-text-muted)]">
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
    </section>
  );
}

/** The outline of the next set. It slides there when a set is marked. */
function SetMarker({ index }: { index: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ height: number; width: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const grid = ref.current?.parentElement;
    const target = grid?.children[index] as HTMLElement | undefined;

    if (!grid || !target) {
      return;
    }

    // Also called once on observe, which places the marker.
    const observer = new ResizeObserver(() =>
      setBox({ height: target.offsetHeight, width: target.offsetWidth, x: target.offsetLeft, y: target.offsetTop }),
    );
    observer.observe(grid);
    observer.observe(target);

    return () => observer.disconnect();
  }, [index]);

  return (
    <span
      aria-hidden="true"
      className="set-marker pointer-events-none absolute left-0 top-0 rounded-2xl shadow-[inset_0_0_0_2px_var(--landing-accent)]"
      ref={ref}
      style={box ? { height: box.height, translate: `${box.x}px ${box.y}px`, width: box.width } : { opacity: 0 }}
    />
  );
}

function Adjuster({
  children,
  copy,
  disabled,
  label,
  onDecrease,
  onIncrease,
}: {
  children: ReactNode;
  copy: FitnessCopy;
  disabled: boolean;
  label: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const buttonClass =
    "flex h-11 w-9 shrink-0 sm:w-11 items-center justify-center rounded-xl text-[var(--landing-text-muted)] hover:text-[var(--landing-text)] disabled:opacity-40";

  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm text-[var(--landing-text-muted)]">{label}</p>
      <div className="flex min-h-14 items-center rounded-2xl bg-[var(--landing-surface-strong)]">
        <button
          aria-label={copy.inspector.decrease(label)}
          className={buttonClass}
          disabled={disabled}
          onClick={onDecrease}
          type="button"
        >
          <Minus className="size-4" />
        </button>
        <div className="min-w-0 flex-1">{children}</div>
        <button
          aria-label={copy.inspector.increase(label)}
          className={buttonClass}
          disabled={disabled}
          onClick={onIncrease}
          type="button"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}
