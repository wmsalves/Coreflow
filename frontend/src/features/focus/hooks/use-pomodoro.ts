"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  advance,
  clampSetting,
  createInitialState,
  defaultSettings,
  giveBackRun,
  pomodoroSettingLimits,
  secondsForPhase,
  startTimer,
  type PomodoroState,
} from "@/features/focus/pomodoro-timer";
import type { PomodoroSettings } from "@/features/focus/types/focus-types";

export { pomodoroSettingLimits };

export function formatTimer(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const syncEvent = "coreflow-pomodoro-sync";

type StoredTimer = {
  settings: PomodoroSettings;
  state: PomodoroState;
};

function readStored(key: string): StoredTimer | null {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) ?? "null") as StoredTimer | null;

    return stored && typeof stored.state?.remainingSeconds === "number" && stored.settings
      ? stored
      : null;
  } catch {
    return null;
  }
}

export function usePomodoro(storageKey: string, initialSettings: PomodoroSettings = defaultSettings) {
  const [data, setData] = useState<StoredTimer>(() => ({
    settings: initialSettings,
    state: createInitialState(initialSettings),
  }));
  // False until the stored timer was read, so that the page can tell that apart from progress.
  const [restored, setRestored] = useState(false);
  const dataRef = useRef(data);
  const { settings, state: timerState } = data;

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Adopt what this browser stored: after a reload, from another tab, or from a
  // save that finished after this panel was opened again.
  useEffect(() => {
    function adopt() {
      setRestored(true);
      const stored = readStored(storageKey);

      if (stored) {
        const state = advance(stored.state, stored.settings, Date.now());
        dataRef.current = { settings: stored.settings, state };
        setData(dataRef.current);
      }
    }

    // Deferred until after hydration: the server does not know what is stored.
    const restore = window.setTimeout(adopt, 0);
    window.addEventListener("storage", adopt);
    window.addEventListener(syncEvent, adopt);

    return () => {
      window.clearTimeout(restore);
      window.removeEventListener("storage", adopt);
      window.removeEventListener(syncEvent, adopt);
    };
  }, [storageKey]);

  useEffect(() => {
    if (!timerState.isRunning) {
      return;
    }

    const update = () =>
      setData((current) => ({
        ...current,
        state: advance(current.state, current.settings, Date.now()),
      }));
    const timer = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [timerState.isRunning]);

  // Only user actions are stored, at once, even if the panel is already closed.
  // Elapsed time needs no writing: it is derived from the anchor.
  function commit(change: (current: StoredTimer, now: number) => StoredTimer) {
    const now = Date.now();
    const base = readStored(storageKey) ?? dataRef.current;
    const next = change(
      { settings: base.settings, state: advance(base.state, base.settings, now) },
      now,
    );

    dataRef.current = next;
    setData(next);

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(syncEvent));
    } catch {
      // Storage can be blocked; the timer still works until the page closes.
    }
  }

  const progress = useMemo(() => {
    if (timerState.phase === "complete") {
      return 100;
    }

    const total = secondsForPhase(timerState.phase, settings);
    return Math.round(((total - timerState.remainingSeconds) / total) * 100);
  }, [settings, timerState.phase, timerState.remainingSeconds]);

  function start(sessionId: string | null) {
    commit((current, now) => ({
      ...current,
      state: startTimer(current.state, current.settings, sessionId, now),
    }));
  }

  function pause() {
    commit((current) => ({ ...current, state: { ...current.state, isRunning: false } }));
  }

  function reset() {
    commit((current) => ({ ...current, state: createInitialState(current.settings) }));
  }

  /** Removes the run before it is saved, so that it cannot be saved twice. */
  function takeRun() {
    let taken: PomodoroState | null = null;

    commit((current) => {
      if (current.state.focusSeconds === 0) {
        return current;
      }

      taken = current.state;
      return { ...current, state: createInitialState(current.settings) };
    });

    return taken as PomodoroState | null;
  }

  function giveBack(run: PomodoroState) {
    commit((current) => ({ ...current, state: giveBackRun(current.state, run) }));
  }

  function updateSettings(nextSettings: Partial<PomodoroSettings>) {
    commit((current) => {
      const previous = current.settings;
      const updated = {
        cycles: clampSetting(nextSettings.cycles ?? previous.cycles, pomodoroSettingLimits.cycles.min, pomodoroSettingLimits.cycles.max),
        focusMinutes: clampSetting(nextSettings.focusMinutes ?? previous.focusMinutes, pomodoroSettingLimits.focusMinutes.min, pomodoroSettingLimits.focusMinutes.max),
        longBreakMinutes: clampSetting(nextSettings.longBreakMinutes ?? previous.longBreakMinutes, pomodoroSettingLimits.longBreakMinutes.min, pomodoroSettingLimits.longBreakMinutes.max),
        shortBreakMinutes: clampSetting(nextSettings.shortBreakMinutes ?? previous.shortBreakMinutes, pomodoroSettingLimits.shortBreakMinutes.min, pomodoroSettingLimits.shortBreakMinutes.max),
      };

      if (current.state.isRunning) {
        return { ...current, settings: updated };
      }

      const phase = current.state.phase === "complete" ? "focus" : current.state.phase;
      return {
        settings: updated,
        state: { ...current.state, phase, remainingSeconds: secondsForPhase(phase, updated) },
      };
    });
  }

  return {
    cycle: timerState.cycle,
    completedFocusCycles: timerState.completedFocusCycles,
    focusSecondsLogged: timerState.focusSeconds,
    isRunning: timerState.isRunning,
    phase: timerState.phase,
    progress,
    remainingSeconds: timerState.remainingSeconds,
    reset,
    restored,
    sessionId: timerState.sessionId,
    settings,
    start,
    pause,
    updateSettings,
    takeRun,
    giveBack,
  };
}
