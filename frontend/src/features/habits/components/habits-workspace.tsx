"use client";

import { useEffect, useOptimistic, useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import { HabitDetail } from "@/features/habits/components/habit-detail";
import { HabitToggle } from "@/features/habits/components/habit-toggle";
import { NewHabit } from "@/features/habits/components/new-habit";
import type { HabitOverviewItem, HabitsOverview } from "@/features/habits/queries";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";

/** Today set to `done` for one habit, ahead of the server. Safe to apply more than once. */
function withToday(habits: HabitOverviewItem[], { done, id }: { done: boolean; id: string }) {
  const step = done ? 1 : -1;

  return habits.map((habit) =>
    habit.id !== id || habit.completedToday === done
      ? habit
      : {
          ...habit,
          completedToday: done,
          completionsThisWeek: habit.completionsThisWeek + step,
          currentStreak: habit.currentStreak + step,
        },
  );
}

export function HabitsWorkspace({ overview }: { overview: HabitsOverview }) {
  const { locale } = useLandingPreferences();
  const copy = dashboardCopy[locale].habits;
  const [creating, setCreating] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [habits, setToday] = useOptimistic(overview.habits, withToday);
  const detail = habits.find((habit) => habit.id === detailId);
  const activeCount = habits.length;
  const completedTodayCount = habits.filter((habit) => habit.completedToday).length;
  const bestStreak = habits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0);
  const savedDone = (id: string) => {
    const saved = overview.habits.find((habit) => habit.id === id);
    return saved ? Math.min(saved.completionsThisWeek, saved.frequencyPerWeek) : 0;
  };

  const newHabitRef = useRef<HTMLButtonElement>(null);
  const detailRemoved = detailId !== null && !detail;

  // A deleted habit takes the focused element with it.
  useEffect(() => {
    if (detailRemoved) {
      newHabitRef.current?.focus();
    }
  }, [detailRemoved]);

  // A link to #create-habit opens the new habit window directly.
  useEffect(() => {
    if (window.location.hash !== "#create-habit") {
      return;
    }

    const timeoutId = window.setTimeout(() => setCreating(true), 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  function closeNewHabit() {
    setCreating(false);

    if (window.location.hash === "#create-habit") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  return (
    <div className="grid gap-6 lg:min-h-[calc(100dvh-13rem)] lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-center lg:gap-10">
      <section className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:block">
        <h1 className="text-[1.6rem] font-medium tracking-[-0.02em]">{copy.title}</h1>

        {activeCount > 0 ? (
          <>
            <p className="text-sm text-[var(--landing-text-muted)] lg:mt-7 lg:text-base">
              <span className="lg:block lg:text-[3.4rem] lg:font-normal lg:leading-[1.1] lg:tracking-[-0.03em] lg:text-[var(--landing-text)]">
                {copy.doneOfTotal(completedTodayCount, activeCount)}
              </span>{" "}
              {copy.doneToday}
            </p>
            <p className="hidden text-[var(--landing-text-muted)] lg:mt-6 lg:block">
              <span className="block text-2xl text-[var(--landing-text)]">{copy.days(bestStreak)}</span>
              {copy.bestStreak}
            </p>
          </>
        ) : (
          <p className="w-full text-sm leading-6 text-[var(--landing-text-muted)] lg:mt-4">{copy.emptyHint}</p>
        )}
      </section>

      <ul className="grid grid-cols-2 items-start justify-items-center gap-x-3 gap-y-6 sm:grid-cols-3">
        {habits.map((habit) => (
          <li className="w-full min-w-0 text-center" key={habit.id}>
            <HabitToggle
              className="grid aspect-square w-[38%] place-items-center rounded-full bg-[var(--landing-surface-strong)] text-[var(--landing-text-muted)] transition aria-pressed:bg-[var(--area-done)] aria-pressed:text-[var(--area-done-text)]"
              formClassName="flex flex-col items-center"
              habit={habit}
              label={copy.markToday(habit.name)}
              onToggle={(done) => setToday({ done, id: habit.id })}
              layout={(toggle) => (
                <>
                  <div className="w-full max-w-[9rem] lg:max-w-[13rem]">
                    <FocusOrbit
                      className="habit-orbit"
                      contentClassName="absolute inset-0 grid place-items-center"
                      cycles={habit.frequencyPerWeek}
                      done={Math.min(habit.completionsThisWeek, habit.frequencyPerWeek)}
                      savedDone={savedDone(habit.id)}
                      strokeWidth={9}
                    >
                      {toggle}
                    </FocusOrbit>
                  </div>
                  <button
                    className="mt-1 min-h-11 max-w-full break-words rounded-xl px-2 text-[15px] font-medium leading-snug hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] lg:text-[17px]"
                    onClick={() => setDetailId(habit.id)}
                    type="button"
                  >
                    {habit.name}
                  </button>
                  <p className="text-[13px] text-[var(--landing-text-muted)] lg:text-sm">
                    {copy.week(habit.completionsThisWeek, habit.frequencyPerWeek)}
                  </p>
                  <p className="text-[13px] text-[var(--landing-text-muted)] lg:text-sm">
                    {copy.streak(habit.currentStreak)}
                  </p>
                </>
              )}
            >
              <Check aria-hidden="true" className="size-[44%]" strokeWidth={2.4} />
            </HabitToggle>
          </li>
        ))}

        <li className="w-full max-w-[9rem] lg:max-w-[13rem]" id="create-habit">
          <button
            className="group flex w-full flex-col items-center rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            onClick={() => setCreating(true)}
            ref={newHabitRef}
            type="button"
          >
            <FocusOrbit
              className="habit-orbit"
              contentClassName="absolute inset-0 grid place-items-center"
              cycles={1}
              done={0}
              strokeWidth={9}
            >
              <Plus aria-hidden="true" className="size-7 transition group-hover:scale-110" />
            </FocusOrbit>
            <span className="mt-1 inline-flex min-h-11 items-center text-[15px] font-medium lg:text-[17px]">
              {copy.newHabit}
            </span>
          </button>
        </li>
      </ul>

      {creating ? (
        <NewHabit copy={copy} initialHabitCount={habits.length} onClose={closeNewHabit} />
      ) : null}
      {detail ? (
        <HabitDetail
          copy={copy}
          habit={detail}
          key={detail.id}
          onClose={() => setDetailId(null)}
          onToggle={(done) => setToday({ done, id: detail.id })}
          savedDone={savedDone(detail.id)}
        />
      ) : null}
    </div>
  );
}
