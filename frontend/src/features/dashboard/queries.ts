import "server-only";
import { getFitnessSnapshot } from "@/features/fitness/queries";
import { getFocusDashboardSnapshot } from "@/features/focus/queries";
import { getHabitsOverview } from "@/features/habits/queries";
import { toDateKey } from "@/lib/date";
import { getTimeZone } from "@/lib/time-zone";

export async function getDashboardSnapshot(userId: string) {
  const [habits, focus, fitness, timeZone] = await Promise.all([
    getHabitsOverview(userId),
    getFocusDashboardSnapshot(userId),
    getFitnessSnapshot(userId),
    getTimeZone(),
  ]);
  const today = toDateKey(new Date(), timeZone);
  const latest = fitness.latestWorkoutProgress;

  return {
    today,
    isFirstRun:
      habits.summary.activeCount === 0 &&
      focus.completedSessions === 0 &&
      focus.pendingSessions === 0 &&
      !focus.activeSession &&
      focus.weekFocusSeconds === 0 &&
      fitness.planCount === 0 &&
      fitness.logCount === 0 &&
      !fitness.activeWorkoutProgress,
    habits: {
      done: habits.summary.completedTodayCount,
      total: habits.summary.activeCount,
      pendingNames: habits.habits.filter((habit) => !habit.completedToday).map((habit) => habit.name),
    },
    focus: {
      done: focus.todayDone,
      total: focus.todayTotal,
      activeTitle: focus.activeSession?.title ?? null,
      nextTitle: focus.nextSession?.title ?? null,
      nextDueDate: focus.nextSession?.dueDate ?? null,
      todaySeconds: focus.todayFocusSeconds,
      weekSeconds: focus.weekFocusSeconds,
    },
    workout: {
      activeName: fitness.activeWorkoutName,
      active: fitness.activeWorkoutProgress
        ? { done: fitness.activeWorkoutProgress.completedCount, total: fitness.activeWorkoutProgress.totalCount }
        : null,
      latest: latest
        ? {
            name: latest.workoutName ?? null,
            done: latest.completedCount,
            total: latest.totalCount,
            isToday: toDateKey(new Date(latest.completedAt), timeZone) === today,
          }
        : null,
      planCount: fitness.planCount,
    },
  };
}

export type DashboardSnapshot = Awaited<ReturnType<typeof getDashboardSnapshot>>;
