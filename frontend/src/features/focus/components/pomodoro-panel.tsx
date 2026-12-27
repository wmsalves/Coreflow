import { useState, type ReactNode } from "react";
import { Check, Pause, Play, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { NumberInput } from "@/components/ui/number-input";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { FocusCopy } from "@/features/focus/content/focus-copy";
import { formatTimer, pomodoroSettingLimits, usePomodoro } from "@/features/focus/hooks/use-pomodoro";
import type {
  PomodoroSettings,
  StudySession,
} from "@/features/focus/types/focus-types";

const settingKeys: Array<keyof PomodoroSettings> = [
  "focusMinutes",
  "shortBreakMinutes",
  "longBreakMinutes",
  "cycles",
];

type PomodoroPanelProps = {
  copy: FocusCopy;
  notice: ReactNode;
  /** Sessions waiting to be done, shown beside the timer. */
  queue: ReactNode;
  totals: ReactNode;
  onCompleteSession: (id: string) => Promise<void> | void;
  onLogFocusRun: (
    studySessionId: string | null,
    focusSeconds: number,
    cyclesCompleted: number,
  ) => Promise<void> | void;
  onStartSession: (id: string) => Promise<StudySession | null> | StudySession | null;
  selectedSession: StudySession | null;
  sessions: StudySession[];
  userId: string;
};

export function PomodoroPanel({
  copy,
  notice,
  queue,
  totals,
  onCompleteSession,
  onLogFocusRun,
  onStartSession,
  selectedSession,
  sessions,
  userId,
}: PomodoroPanelProps) {
  const timer = usePomodoro(`coreflow-pomodoro:${userId}`);
  const [isSavingFocusRun, setIsSavingFocusRun] = useState(false);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const selectedSessionCanRun = Boolean(
    selectedSession &&
      selectedSession.status !== "completed" &&
      selectedSession.status !== "canceled" &&
      selectedSession.status !== "archived",
  );
  const canRun = !selectedSession || selectedSessionCanRun;
  const hasFocusTimeToSave = timer.focusSecondsLogged > 0;
  const controlsBusy = isSavingFocusRun || isStartingSession;
  const currentCyclesCompleted = timer.completedFocusCycles;
  const timerHasProgress = timer.focusSecondsLogged > 0 || currentCyclesCompleted > 0;
  // A run keeps the session it started with, even if another one is selected.
  const runBelongsElsewhere =
    timerHasProgress && timer.sessionId !== (selectedSession?.id ?? null);
  const runSession = sessions.find((session) => session.id === timer.sessionId);
  function activeSessionId(sessionId: string | null) {
    const session = sessions.find((item) => item.id === sessionId);
    return session &&
      session.status !== "completed" &&
      session.status !== "canceled" &&
      session.status !== "archived"
      ? session.id
      : null;
  }

  const runSessionId = activeSessionId(timer.sessionId);
  const primaryLabel = timer.isRunning
    ? copy.actions.pause
    : timer.remainingSeconds < timer.settings.focusMinutes * 60
      ? copy.actions.resume
      : copy.actions.start;

  async function handlePrimaryAction() {
    if (timer.isRunning) {
      timer.pause();
      return;
    }

    if (!canRun || runBelongsElsewhere) {
      return;
    }

    if (selectedSession) {
      setIsStartingSession(true);
      try {
        const startedSession = await onStartSession(selectedSession.id);
        if (!startedSession) {
          return;
        }
      } finally {
        setIsStartingSession(false);
      }
    }
    timer.start(selectedSession?.id ?? null);
  }

  /** Returns false when the save failed and the time was put back. */
  async function saveRun() {
    const run = timer.takeRun();

    if (!run) {
      return true;
    }

    try {
      await onLogFocusRun(
        activeSessionId(run.sessionId),
        run.focusSeconds,
        run.completedFocusCycles,
      );
      return true;
    } catch {
      // The workspace already shows the error message.
      timer.giveBack(run);
      return false;
    }
  }

  async function saveFocusTime() {
    if (!hasFocusTimeToSave) {
      return;
    }

    setIsSavingFocusRun(true);
    try {
      await saveRun();
    } finally {
      setIsSavingFocusRun(false);
    }
  }

  async function handleComplete() {
    if (!selectedSession || !selectedSessionCanRun) {
      return;
    }

    setIsSavingFocusRun(true);
    try {
      if (!runBelongsElsewhere && !(await saveRun())) {
        return;
      }
      await onCompleteSession(selectedSession.id);
      if (!hasFocusTimeToSave) {
        timer.reset();
      }
    } finally {
      setIsSavingFocusRun(false);
    }
  }

  const inFocus = timer.phase === "focus";
  const doneLoops = timer.phase === "complete" ? timer.settings.cycles : inFocus ? timer.cycle - 1 : timer.cycle;

  return (
    <div className="grid items-end gap-8 lg:grid-cols-[280px_minmax(0,1fr)_220px]">
      <section className="order-1 flex min-w-0 flex-col items-center gap-5 text-center lg:order-2">
        {notice}
        {/* A new orbit once the stored timer is read: loops done earlier do not draw again. */}
        <FocusOrbit
          cycles={timer.settings.cycles}
          done={doneLoops}
          emptying={inFocus || timer.phase === "complete" ? undefined : 100 - timer.progress}
          fadeDone
          key={timer.restored ? "live" : "restoring"}
          paused={!timer.isRunning && timer.phase !== "complete"}
          progress={inFocus ? timer.progress : 0}
          savedDone={doneLoops}
        >
          <p className="text-sm text-[var(--landing-text-muted)]">
            {inFocus ? copy.pomodoro.focusCycle(timer.cycle, timer.settings.cycles) : copy.pomodoro.phase[timer.phase]}
          </p>
          <p className="focus-clock" role="timer">{formatTimer(timer.remainingSeconds)}</p>
          <p className="line-clamp-1 text-sm text-[var(--landing-text-muted)]">
            {selectedSession ? selectedSession.subject : copy.list.freeFocus}
          </p>
        </FocusOrbit>

        <div className="max-w-full space-y-1">
          <h2 className="break-words text-2xl font-medium leading-tight tracking-[-0.01em] sm:text-[1.75rem]">
            {selectedSession ? selectedSession.title : copy.list.freeFocus}
          </h2>
          {selectedSession && selectedSession.completedFocusSeconds > 0 ? (
            <p className="text-sm text-[var(--landing-text-muted)]">
              {copy.pomodoro.savedSessionTotal(selectedSession.completedFocusSeconds)}
            </p>
          ) : null}
        </div>

        {runBelongsElsewhere ? (
          <p className="max-w-sm text-sm text-[var(--landing-text-muted)]" role="status">
            {copy.pomodoro.runBelongsTo(runSessionId ? (runSession?.title ?? null) : null)}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-center gap-2.5">
          <Button disabled={(!timer.isRunning && (!canRun || runBelongsElsewhere)) || controlsBusy} onClick={handlePrimaryAction} size="lg">
            {timer.isRunning ? <Pause className="size-4" /> : <Play className="size-4" />}
            {isStartingSession ? copy.actions.saving : primaryLabel}
          </Button>
          {selectedSessionCanRun ? (
            <Button disabled={controlsBusy} onClick={handleComplete} size="lg" variant="secondary">
              <Check className="size-4" />
              {copy.actions.complete}
            </Button>
          ) : null}
          {hasFocusTimeToSave || isSavingFocusRun ? (
            <Button disabled={controlsBusy} onClick={saveFocusTime} size="lg" variant="secondary">
              {isSavingFocusRun ? copy.actions.savingFocus : copy.actions.saveFocus}
            </Button>
          ) : null}
          <Button disabled={controlsBusy} onClick={timer.reset} size="lg" variant="ghost">
            {copy.actions.reset}
          </Button>
        </div>
        {hasFocusTimeToSave ? (
          <p className="text-sm text-[var(--landing-text-muted)]">
            {copy.pomodoro.currentRun(timer.focusSecondsLogged)}
          </p>
        ) : null}
      </section>

      <div className="order-2 min-w-0 lg:order-1">{queue}</div>

      <div className="order-3 flex flex-col items-center gap-4 text-center lg:items-end lg:text-right">
        {totals}
        <Button onClick={() => setSettingsOpen(true)} size="sm" variant="ghost">
          <SlidersHorizontal className="size-4" />
          {copy.pomodoro.rhythm(timer.settings.focusMinutes, timer.settings.shortBreakMinutes)}
        </Button>
      </div>

      <Modal onOpenChange={setSettingsOpen} open={settingsOpen} title={copy.pomodoro.title}>
        <div className="grid grid-cols-2 gap-3">
          {settingKeys.map((key) => (
            <label className="block space-y-2 text-sm font-medium" key={key}>
              <span>{copy.pomodoro.settings[key]}</span>
              <NumberInput
                disabled={timer.isRunning}
                max={pomodoroSettingLimits[key].max}
                min={pomodoroSettingLimits[key].min}
                onValueChange={(value) => timer.updateSettings({ [key]: value })}
                value={timer.settings[key]}
              />
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
