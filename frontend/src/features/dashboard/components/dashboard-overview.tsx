"use client";

import Link from "next/link";
import { ChevronRight, Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import type { DashboardSnapshot } from "@/features/dashboard/queries";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";

type Copy = (typeof dashboardCopy)["en" | "pt-BR"]["dashboard"];

const hrefs = { habits: "/dashboard/habits", focus: "/dashboard/focus", workout: "/dashboard/fitness" } as const;
const colors = { habits: "var(--area-done)", focus: "var(--landing-accent)", workout: "var(--area-train)" } as const;

/** The single most useful thing to do now, shown in the middle of the orbit. */
function getNextAction(snapshot: DashboardSnapshot, copy: Copy) {
  const { habits, focus, workout } = snapshot;
  const createHabit = {
    action: copy.actions.createHabit,
    detail: null,
    eyebrow: copy.next.start,
    href: `${hrefs.habits}#create-habit`,
    icon: "plus",
    title: copy.next.firstHabit,
  } as const;

  if (snapshot.isFirstRun) {
    return createHabit;
  }

  if (focus.activeTitle) {
    return {
      action: copy.actions.resumeFocus,
      detail: copy.next.focused(focus.todaySeconds),
      eyebrow: copy.next.resume,
      href: hrefs.focus,
      icon: "play",
      title: focus.activeTitle,
    } as const;
  }

  if (workout.active) {
    return {
      action: copy.actions.resumeWorkout,
      detail: copy.next.exercises(workout.active.done, workout.active.total),
      eyebrow: copy.next.resume,
      href: hrefs.workout,
      icon: "play",
      title: workout.activeName ?? copy.workout.inProgress,
    } as const;
  }

  if (habits.pendingNames.length > 0) {
    return {
      action: copy.actions.openHabits,
      detail: copy.next.habitsLeft(habits.pendingNames.length),
      eyebrow: copy.next.check,
      href: hrefs.habits,
      icon: "play",
      title: habits.pendingNames[0],
    } as const;
  }

  const upNext = focus.nextTitle
    ? ({
        action: copy.actions.startFocus,
        detail: null,
        eyebrow: copy.next.upNext,
        href: hrefs.focus,
        icon: "play",
        title: focus.nextTitle,
      } as const)
    : null;

  // A session for a later day waits behind today's workout.
  if (upNext && (!focus.nextDueDate || focus.nextDueDate <= snapshot.today)) {
    return upNext;
  }

  if (workout.planCount > 0 && !workout.latest?.isToday) {
    return {
      action: copy.actions.openWorkout,
      detail: copy.next.plans(workout.planCount),
      eyebrow: copy.next.ready,
      href: hrefs.workout,
      icon: "play",
      title: copy.next.trainTitle,
    } as const;
  }

  if (upNext) {
    return upNext;
  }

  if (habits.total === 0 && focus.done === 0 && focus.todaySeconds === 0 && !workout.latest?.isToday) {
    return createHabit;
  }

  return {
    action: copy.actions.startFocus,
    detail: null,
    eyebrow: copy.next.allDone,
    href: hrefs.focus,
    icon: "play",
    title: copy.next.allDoneTitle,
  } as const;
}

/** How much of today each area has done, from 0 to 1. */
function getLoops({ habits, focus, workout }: DashboardSnapshot) {
  const ratio = (done: number, total: number) => (total > 0 ? Math.min(done / total, 1) : 0);

  return [
    { key: "habits", value: ratio(habits.done, habits.total) },
    // A free timer has no session to count, so any focus time closes the loop.
    { key: "focus", value: focus.total > 0 ? ratio(focus.done, focus.total) : focus.todaySeconds > 0 ? 1 : 0 },
    {
      key: "workout",
      value: workout.active
        ? ratio(workout.active.done, workout.active.total)
        : workout.latest?.isToday
          ? ratio(workout.latest.done, workout.latest.total)
          : 0,
    },
  ] as const;
}

export function DashboardOverview({ snapshot }: { snapshot: DashboardSnapshot }) {
  const { locale } = useLandingPreferences();
  const copy = dashboardCopy[locale].dashboard;
  const { habits, focus, workout } = snapshot;
  const next = getNextAction(snapshot, copy);
  const NextIcon = next.icon === "plus" ? Plus : Play;

  const formatDate = (dateKey: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${dateKey}T00:00:00Z`));
  const longDate = formatDate(snapshot.today, { weekday: "long", day: "numeric", month: "long" });
  const nextDueDate =
    focus.nextDueDate && focus.nextDueDate !== snapshot.today
      ? formatDate(focus.nextDueDate, { day: "numeric", month: "short" })
      : null;

  const habitsValue = habits.total > 0 ? copy.doneOfTotal(habits.done, habits.total) : null;
  const focusValue = focus.todaySeconds > 0 || focus.weekSeconds > 0 ? formatShort(focus.todaySeconds) : null;
  const sets = workout.active ?? workout.latest;
  const workoutValue = sets ? copy.doneOfTotal(sets.done, sets.total) : null;
  const workoutNote = workout.active
    ? copy.workout.active
    : workout.latest
      ? workout.latest.isToday
        ? copy.workout.today
        : copy.workout.latest
      : workout.planCount > 0
        ? copy.workout.ready
        : copy.workout.empty;

  const focusStatus = focus.activeTitle
    ? copy.focus.running(focus.activeTitle)
    : focus.nextTitle
      ? copy.focus.next(focus.nextTitle)
      : focus.done > 0
        ? copy.focus.doneSessions(focus.done)
        : focusValue
          ? copy.focus.none
          : copy.focus.empty;

  const rows = [
    {
      key: "habits",
      value: habitsValue,
      note:
        habits.total === 0
          ? copy.habits.empty
          : habits.pendingNames.length > 0
            ? copy.habits.left(habits.pendingNames.length)
            : copy.habits.complete,
    },
    {
      key: "focus",
      value: focusValue,
      note: focusStatus,
    },
    {
      key: "workout",
      value: workoutValue,
      note: workout.active
        ? (workout.activeName ?? copy.workout.inProgress)
        : workout.latest && !workout.latest.isToday
          ? copy.workout.last(workout.latest.name)
          : (workout.latest?.name ?? workoutNote),
    },
  ] as const;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:min-h-[calc(100dvh-13rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] lg:items-center">
      <h1 className="sr-only">{copy.today}</h1>

      <section className="flex min-w-0 flex-col items-center gap-3 lg:order-2 lg:gap-4">
        <div aria-hidden="true" className="flex w-full items-baseline justify-between lg:justify-center">
          <span className="text-[1.6rem] font-medium tracking-[-0.02em] lg:hidden">{copy.today}</span>
          <span className="text-sm text-[var(--landing-text-muted)] first-letter:uppercase lg:text-lg">
            {longDate}
          </span>
        </div>

        <div className="relative aspect-square w-[min(100%,21rem,38dvh)] min-w-[15rem] lg:w-[min(100%,31rem,58dvh)]">
          <OrbitLoops loops={getLoops(snapshot)} />
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-1.5 px-[23%] text-center">
            <p className="text-sm text-[var(--landing-text-muted)]">{next.eyebrow}</p>
            <p className="line-clamp-3 text-[1.35rem] font-medium leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] lg:text-[1.75rem]">
              {next.title}
            </p>
            {next.detail ? <p className="text-xs sm:text-sm text-[var(--landing-text-muted)]">{next.detail}</p> : null}
          </div>
        </div>

        <div className="flex w-full justify-center gap-3">
          <Button asChild className="w-full sm:w-auto" size="lg">
            <Link href={next.href}>
              <NextIcon aria-hidden="true" className="size-4" />
              {next.action}
            </Link>
          </Button>
          {next.href !== hrefs.focus && !snapshot.isFirstRun ? (
            <div className="hidden sm:block">
              <Button asChild size="lg" variant="secondary">
                <Link href={hrefs.focus}>{copy.actions.startFocus}</Link>
              </Button>
            </div>
          ) : null}
        </div>
      </section>

      {/* Phones and tablets: one row per area. */}
      <ul className="divide-y divide-[var(--landing-border)] lg:hidden">
        {rows.map((row) => (
          <li key={row.key}>
            <Link
              className="flex min-h-[3.75rem] items-center gap-4 rounded-xl py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              href={hrefs[row.key]}
            >
              <AreaRing area={row.key} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{copy.areas[row.key]}</span>
                <span className="block truncate text-sm text-[var(--landing-text-muted)]">{row.note}</span>
              </span>
              {row.value ? <span className="shrink-0 text-xl">{row.value}</span> : null}
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-[var(--landing-text-muted)]" />
            </Link>
          </li>
        ))}
      </ul>

      {/* Desktop: the areas sit around the orbit. */}
      <div className="hidden min-w-0 lg:order-1 lg:block">
        <AreaColumn area="habits" copy={copy} note={habitsValue ? copy.habits.doneToday : copy.habits.empty} value={habitsValue}>
          {habits.pendingNames.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm">
              {habits.pendingNames.slice(0, 3).map((name, index) => (
                <li className="truncate" key={`${index}-${name}`}>
                  {name}
                </li>
              ))}
              {habits.pendingNames.length > 3 ? (
                <li className="text-[var(--landing-text-muted)]">{copy.habits.more(habits.pendingNames.length - 3)}</li>
              ) : null}
            </ul>
          ) : null}
        </AreaColumn>
      </div>

      <div className="hidden min-w-0 space-y-10 lg:order-3 lg:block">
        <AreaColumn
          area="focus"
          copy={copy}
          note={focusValue ? copy.focus.today(focus.weekSeconds) : focus.activeTitle || focus.nextTitle ? null : focusStatus}
          value={focusValue}
        >
          {focus.activeTitle || focus.nextTitle ? (
            <div className="mt-3 text-sm">
              <p className="truncate">{focus.activeTitle ?? focus.nextTitle}</p>
              <p className="text-[var(--landing-text-muted)]">
                {focus.activeTitle ? copy.focus.inProgress : copy.focus.nextDue(nextDueDate)}
              </p>
            </div>
          ) : null}
        </AreaColumn>
        <AreaColumn area="workout" copy={copy} note={workoutNote} value={workoutValue}>
          {null}
        </AreaColumn>
      </div>
    </div>
  );
}

function AreaRing({ area }: { area: keyof typeof colors }) {
  return <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-4" style={{ borderColor: colors[area] }} />;
}

function AreaColumn({
  area,
  children,
  copy,
  note,
  value,
}: {
  area: keyof typeof colors;
  children: React.ReactNode;
  copy: Copy;
  note: string | null;
  value: string | null;
}) {
  return (
    <section>
      <h2 className="flex items-center gap-3 font-medium">
        <AreaRing area={area} />
        {copy.areas[area]}
      </h2>
      {value ? <p className="mt-2 text-[2.4rem] leading-[1.15] tracking-[-0.02em]">{value}</p> : null}
      {note ? <p className="mt-1 text-sm text-[var(--landing-text-muted)]">{note}</p> : null}
      {children}
      <Link
        className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-xl text-sm font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        href={hrefs[area]}
      >
        {copy.open[area]}
        <ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}

/** Three loops of the Coreflow mark, one per area. */
function OrbitLoops({ loops }: { loops: ReadonlyArray<{ key: keyof typeof colors; value: number }> }) {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 400 400">
      {loops.map((loop, index) => {
        const angle = -90 + index * 120;
        const radians = (angle * Math.PI) / 180;
        const cx = Number((200 + 24 * Math.cos(radians)).toFixed(2));
        const cy = Number((200 + 24 * Math.sin(radians)).toFixed(2));
        const shape = {
          cx,
          cy,
          rx: 166,
          ry: 138,
          fill: "none",
          strokeWidth: 10,
          transform: `rotate(${angle + 45} ${cx} ${cy})`,
        };

        return (
          <g key={loop.key}>
            <ellipse {...shape} stroke="color-mix(in srgb, var(--landing-text) 11%, transparent)" />
            {loop.value > 0 ? (
              <ellipse
                {...shape}
                pathLength={100}
                stroke={colors[loop.key]}
                strokeDasharray={`${loop.value * 100} 100`}
                strokeLinecap="round"
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function formatShort(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
