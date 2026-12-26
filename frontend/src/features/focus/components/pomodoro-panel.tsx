import { useState } from "react";
import { Pause, Play, RotateCcw, TimerReset } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NumberInput } from "@/components/ui/number-input";
import type { FocusCopy } from "@/features/focus/content/focus-copy";
import { formatTimer, pomodoroSettingLimits, usePomodoro } from "@/features/focus/hooks/use-pomodoro";
import type {
  PomodoroSettings,
  StudySession,
} from "@/features/focus/types/focus-types";
import { cn } from "@/lib/utils";

const settingKeys: Array<keyof PomodoroSettings> = [
  "focusMinutes",
  "shortBreakMinutes",
  "longBreakMinutes",
  "cycles",
];

type PomodoroPanelProps = {
  copy: FocusCopy;
  onClearSession: () => void;
  onCompleteSession: (id: string) => Promise<void> | void;
  onLogFocusRun: (
    studySessionId: string | null,
    focusSeconds: number,
    cyclesCompleted: number,
  ) => Promise<void> | void;
  onStartSession: (id: string) => Promise<StudySession | null> | StudySession | null;
  selectedSession: StudySession | null;
  sessions: StudySession[];
  standaloneFocusSeconds: number;
  userId: string;
};

export function PomodoroPanel({
  copy,
  onClearSession,
  onCompleteSession,
  onLogFocusRun,
  onStartSession,
  selectedSession,
  sessions,
  standaloneFocusSeconds,
  userId,
}: PomodoroPanelProps) {
  const timer = usePomodoro(`coreflow-pomodoro:${userId}`);
  const [isSavingFocusRun, setIsSavingFocusRun] = useState(false);
  const [isStartingSession, setIsStartingSession] = useState(false);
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

  return (
    <Card className={timer.isRunning || selectedSession?.status === "in_progress" ? "operational-panel operational-active" : timerHasProgress ? "operational-panel operational-surface-quiet" : "operational-panel"}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>{copy.pomodoro.title}</CardTitle>
            <CardDescription>{copy.pomodoro.description}</CardDescription>
          </div>
          <span className="flex size-10 items-center justify-center rounded-full border border-[var(--landing-border)] bg-[var(--landing-surface)] text-[var(--landing-accent)] shadow-[var(--landing-chip-inset-shadow)]">
            <TimerReset className="size-5" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className={cn(
          "rounded-[1.5rem] border border-[var(--landing-border)] bg-[var(--landing-bg-elevated)] p-4",
          selectedSession?.status === "in_progress" && "operational-active",
        )}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--landing-text-faint)]">
            {selectedSession ? copy.pomodoro.selected : copy.pomodoro.noSession}
          </p>
          {selectedSession ? (
            <div className="mt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--landing-accent)]">
                {selectedSession.status === "in_progress" ? copy.pomodoro.active : copy.pomodoro.selected}
              </p>
              <h3 className="mt-2 font-semibold tracking-[-0.025em] text-[var(--landing-text)]">
                {selectedSession.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--landing-text-muted)]">
                {selectedSession.subject}
              </p>
              <p className="mt-2 text-sm text-[var(--landing-text-muted)]">
                {copy.pomodoro.currentState}: {copy.status[selectedSession.status]}
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--landing-text)]">
                {copy.pomodoro.savedSessionTotal(selectedSession.completedFocusSeconds)}
              </p>
              <p className="mt-1 text-sm text-[var(--landing-text-muted)]">
                {copy.pomodoro.cyclesSaved(selectedSession.totalCyclesCompleted)}
              </p>
              {selectedSession.status === "in_progress" ? (
                <div className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--landing-text-faint)]">
                  <span className="operational-dot" data-live={timer.isRunning || selectedSession.status === "in_progress"} />
                  {copy.pomodoro.readyToResume}
                </div>
              ) : null}
              <Button className="mt-3" onClick={onClearSession} size="sm" variant="secondary">
                {copy.actions.useStandalone}
              </Button>
            </div>
          ) : (
            <div className="mt-2 space-y-1">
              <p className="text-sm text-[var(--landing-text-muted)]">
                {copy.pomodoro.noSessionDescription}
              </p>
              <p className="text-sm font-medium text-[var(--landing-text)]">
                {copy.pomodoro.standaloneTotal(standaloneFocusSeconds)}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-[1.3rem] border border-[var(--landing-border)] bg-[var(--landing-bg-elevated)] p-2 shadow-[var(--landing-chip-inset-shadow)]">
          <MomentumStat
            label={copy.pomodoro.phase[timer.phase]}
            value={copy.pomodoro.currentRun(timer.focusSecondsLogged)}
          />
          <MomentumStat
            label={copy.pomodoro.status}
            value={copy.list.cyclesLogged(currentCyclesCompleted)}
          />
          <MomentumStat
            label={selectedSession ? copy.pomodoro.selected : copy.pomodoro.noSession}
            value={selectedSession ? copy.status[selectedSession.status] : copy.pomodoro.standaloneTotal(standaloneFocusSeconds)}
          />
        </div>

        <div className={cn(
          "focus-immersive rounded-[1.5rem] border border-[var(--landing-border)] bg-[var(--landing-surface)] p-6 text-center shadow-[var(--landing-chip-inset-shadow)] sm:rounded-[2rem] sm:p-12",
          timer.isRunning ? "operational-active" : timerHasProgress ? "operational-surface-quiet" : "",
        )}
        data-focus-state={timer.isRunning ? "live" : timerHasProgress ? "settled" : "idle"}>
          <div className="flex items-center justify-center gap-2">
            {timer.isRunning ? <span className="operational-dot" data-live="true" /> : null}
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--landing-accent)]">
            {copy.pomodoro.phase[timer.phase]}
            </p>
          </div>
          <p className="operational-number mt-3 text-5xl font-semibold tracking-[-0.08em] text-[var(--landing-text)] sm:text-7xl">
            {formatTimer(timer.remainingSeconds)}
          </p>
          <p className="mt-3 text-sm text-[var(--landing-text-muted)]">
            {copy.pomodoro.cycle(timer.cycle, timer.settings.cycles)}
          </p>
          <p className="mt-2 text-xs font-medium text-[var(--landing-text-faint)]">
            {copy.pomodoro.currentRun(timer.focusSecondsLogged)}
          </p>
          <p className="mt-1 text-xs font-medium text-[var(--landing-text-faint)]">
            {copy.list.cyclesLogged(currentCyclesCompleted)}
          </p>
          <div className="operational-track mt-5 h-2">
            <div
              className="operational-fill"
              data-state={timer.progress >= 100 ? "resolved" : undefined}
              style={{ width: `${timer.progress}%` }}
            />
          </div>
        </div>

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

        {runBelongsElsewhere ? (
          <p className="text-sm text-[var(--landing-text-muted)]" role="status">
            {copy.pomodoro.runBelongsTo(runSessionId ? (runSession?.title ?? null) : null)}
          </p>
        ) : null}

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Button className="w-full sm:w-auto" disabled={(!timer.isRunning && (!canRun || runBelongsElsewhere)) || controlsBusy} onClick={handlePrimaryAction}>
            {timer.isRunning ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
            {isStartingSession ? copy.actions.saving : primaryLabel}
          </Button>
          <Button className="w-full sm:w-auto" disabled={controlsBusy} onClick={timer.reset} variant="secondary">
            <RotateCcw className="size-4" />
            {copy.actions.reset}
          </Button>
          <Button
            className="w-full sm:w-auto"
            disabled={!hasFocusTimeToSave || controlsBusy}
            onClick={saveFocusTime}
            variant="secondary"
          >
            {isSavingFocusRun ? copy.actions.savingFocus : copy.actions.saveFocus}
          </Button>
          <Button
            className="w-full sm:w-auto"
            disabled={
              !selectedSession ||
              !selectedSessionCanRun ||
              selectedSession.status === "completed" ||
              selectedSession.status === "canceled" ||
              selectedSession.status === "archived" ||
              controlsBusy
            }
            onClick={handleComplete}
            variant="ghost"
          >
            {copy.actions.complete}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function MomentumStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-[1rem] border border-[var(--landing-border)] bg-[var(--landing-surface)] px-3 py-2">
      <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--landing-text-faint)]">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-medium text-[var(--landing-text)]">
        {value}
      </p>
    </div>
  );
}
