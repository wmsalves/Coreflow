import type { PomodoroPhase, PomodoroSettings } from "./types/focus-types";

export const defaultSettings: PomodoroSettings = {
  cycles: 4,
  focusMinutes: 25,
  longBreakMinutes: 15,
  shortBreakMinutes: 5,
};

export const pomodoroSettingLimits = {
  cycles: { max: 8, min: 1 },
  focusMinutes: { max: 120, min: 5 },
  longBreakMinutes: { max: 45, min: 5 },
  shortBreakMinutes: { max: 30, min: 1 },
} satisfies Record<keyof PomodoroSettings, { max: number; min: number }>;

export type PomodoroState = {
  /** Wall-clock time (ms) up to which the state has been counted. */
  anchor: number;
  cycle: number;
  completedFocusCycles: number;
  focusSeconds: number;
  isRunning: boolean;
  phase: PomodoroPhase;
  remainingSeconds: number;
  /** Study session that receives the time of this run; null means free focus. */
  sessionId: string | null;
};

export function createInitialState(settings: PomodoroSettings): PomodoroState {
  return {
    anchor: 0,
    cycle: 1,
    completedFocusCycles: 0,
    focusSeconds: 0,
    isRunning: false,
    phase: "focus",
    remainingSeconds: settings.focusMinutes * 60,
    sessionId: null,
  };
}

export function clampSetting(value: number, min: number, max: number) {
  if (Number.isNaN(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function secondsForPhase(phase: PomodoroPhase, settings: PomodoroSettings) {
  if (phase === "short_break") {
    return settings.shortBreakMinutes * 60;
  }

  if (phase === "long_break") {
    return settings.longBreakMinutes * 60;
  }

  return settings.focusMinutes * 60;
}

function tick(current: PomodoroState, settings: PomodoroSettings): PomodoroState {
  if (!current.isRunning || current.phase === "complete") {
    return current;
  }

  const focusSeconds = current.phase === "focus" ? current.focusSeconds + 1 : current.focusSeconds;

  if (current.remainingSeconds > 1) {
    return {
      ...current,
      focusSeconds,
      remainingSeconds: current.remainingSeconds - 1,
    };
  }

  if (current.phase === "focus") {
    const nextPhase: PomodoroPhase = current.cycle >= settings.cycles ? "long_break" : "short_break";
    return {
      ...current,
      completedFocusCycles: current.completedFocusCycles + 1,
      focusSeconds,
      phase: nextPhase,
      remainingSeconds: secondsForPhase(nextPhase, settings),
    };
  }

  if (current.cycle >= settings.cycles) {
    return {
      ...current,
      focusSeconds,
      isRunning: false,
      phase: "complete",
      remainingSeconds: 0,
    };
  }

  return {
    ...current,
    cycle: current.cycle + 1,
    focusSeconds,
    phase: "focus",
    remainingSeconds: settings.focusMinutes * 60,
  };
}

/**
 * Counts the whole seconds elapsed since the anchor. Browsers slow down timers in
 * background tabs, so the clock, not the number of ticks, is the source of truth.
 */
export function advance(state: PomodoroState, settings: PomodoroSettings, now: number) {
  if (!state.isRunning) {
    return state;
  }

  const elapsed = Math.floor((now - state.anchor) / 1000);

  if (elapsed <= 0) {
    return state;
  }

  let next = state;

  for (let second = 0; second < elapsed && next.isRunning; second += 1) {
    next = tick(next, settings);
  }

  return { ...next, anchor: state.anchor + elapsed * 1000 };
}

export function startTimer(
  state: PomodoroState,
  settings: PomodoroSettings,
  sessionId: string | null,
  now: number,
): PomodoroState {
  const base = state.phase === "complete" ? createInitialState(settings) : state;
  const isNewRun = base.focusSeconds === 0 && base.completedFocusCycles === 0;

  return {
    ...base,
    anchor: now,
    isRunning: true,
    sessionId: isNewRun ? sessionId : base.sessionId,
  };
}

/** Puts back a run whose save failed, without dropping a run started meanwhile. */
export function giveBackRun(current: PomodoroState, taken: PomodoroState): PomodoroState {
  const isEmpty =
    !current.isRunning && current.focusSeconds === 0 && current.completedFocusCycles === 0;

  if (isEmpty) {
    return taken;
  }

  return {
    ...current,
    completedFocusCycles: current.completedFocusCycles + taken.completedFocusCycles,
    focusSeconds: current.focusSeconds + taken.focusSeconds,
  };
}
