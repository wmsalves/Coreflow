"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { WorkoutLog } from "@/features/fitness/types";
import { useReducedMotion } from "@/features/landing/hooks/use-reduced-motion";

type FitnessCopy = (typeof dashboardCopy)["en"]["fitness"];

const COUNT_MS = 2000;
// A session left open for longer than this says nothing about the workout.
const MAX_MINUTES = 240;

/** Shown once, after the workout is saved. */
export function WorkoutSummary({
  copy,
  locale,
  log,
  minutes,
  onClose,
  title,
}: {
  copy: FitnessCopy;
  locale: string;
  log: WorkoutLog;
  minutes: number;
  onClose: () => void;
  title: string;
}) {
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const share = reduced ? 1 : elapsed;

  useEffect(() => {
    // Not the button: a held Enter on "Finish" would close this at once.
    headingRef.current?.focus({ preventScroll: true });

    let frame = 0;
    let start: number | null = null;
    const step = (time: number) => {
      start ??= time;
      const next = Math.min(1, (time - start) / COUNT_MS);
      setElapsed(next);

      if (next < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, []);

  const total = log.exercises.length;
  const completed = log.exercises.filter((exercise) => exercise.completed).length;
  const sets = log.exercises.reduce((sum, exercise) => sum + (exercise.setsCompleted ?? 0), 0);
  const load = log.exercises.reduce(
    (sum, exercise) =>
      sum + (exercise.setsCompleted ?? 0) * (exercise.repsCompleted ?? 0) * (exercise.weight ?? 0),
    0,
  );
  const loops = Math.max(1, Math.min(total, 8));
  // With more than 8 exercises, one done exercise must still light a loop.
  const closed = completed && Math.max(1, Math.floor((completed / total) * loops));
  // One loop after the other, the last one before the numbers stop.
  const drawn = Math.min(closed, Math.floor(share * (closed + 1)));
  const eased = 1 - (1 - share) ** 3;

  const totals = [
    { label: copy.summary.sets(sets), value: sets },
    { label: copy.summary.load, value: Math.round(load) },
    { label: copy.summary.minutes(minutes), value: minutes <= MAX_MINUTES ? minutes : 0 },
  ].filter((item) => item.value > 0);

  return (
    <section className="rest-in mx-auto w-full max-w-md space-y-6 text-center">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight outline-none" ref={headingRef} tabIndex={-1}>
          {copy.summary.title}
        </h2>
        <p className="mt-1 break-words text-sm text-[var(--landing-text-muted)]">{title}</p>
      </div>

      <div className="mx-auto w-56 max-w-full [&_.focus-orbit]:w-full">
        <FocusOrbit cycles={loops} done={drawn} savedDone={drawn}>
          <p className="text-4xl font-semibold tabular-nums">
            {completed}/{total}
          </p>
          <p className="mt-1 text-sm text-[var(--landing-text-muted)]">{copy.summary.exercises}</p>
        </FocusOrbit>
      </div>

      <dl className="flex justify-center gap-2">
        {totals.map((item) => (
          <div
            className="flex min-w-0 flex-1 flex-col-reverse rounded-2xl bg-[var(--landing-surface-strong)] px-2 py-4"
            key={item.label}
          >
            <dt className="mt-1 text-sm text-[var(--landing-text-muted)]">{item.label}</dt>
            <dd className="text-2xl font-semibold tabular-nums max-[360px]:text-xl">
              <span aria-hidden="true">{Math.round(item.value * eased).toLocaleString(locale)}</span>
              <span className="sr-only">{item.value.toLocaleString(locale)}</span>
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-sm text-[var(--landing-text-muted)]">{copy.session.finished}</p>
      <Button className="w-full" onClick={onClose} size="lg" type="button">
        {copy.summary.close}
      </Button>
    </section>
  );
}
