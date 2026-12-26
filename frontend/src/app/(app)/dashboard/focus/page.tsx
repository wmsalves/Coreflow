import { FocusWorkspace } from "@/features/focus/components/focus-workspace";
import { getFocusWorkspaceData } from "@/features/focus/queries";
import { requireUser } from "@/lib/auth";
import { toDateKey } from "@/lib/date";
import { getTimeZone } from "@/lib/time-zone";

export default async function FocusPage() {
  const user = await requireUser();
  const timeZone = await getTimeZone();
  const focusData = await getFocusWorkspaceData(user.id);

  return (
    <FocusWorkspace
      // Remount when the browser reports another zone, so totals are not stale.
      key={timeZone}
      today={toDateKey(new Date(), timeZone)}
      userId={user.id}
      initialActiveSession={focusData.activeSession}
      initialHistory={focusData.history}
      initialSessions={focusData.sessions}
      initialStandaloneFocusSeconds={focusData.standaloneFocusSeconds}
      initialTodayFocusSeconds={focusData.todayFocusSeconds}
      initialWeekFocusSeconds={focusData.weekFocusSeconds}
    />
  );
}
