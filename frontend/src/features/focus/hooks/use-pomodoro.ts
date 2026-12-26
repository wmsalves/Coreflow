"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  advance,
  clampSetting,
  createInitialState,
  defaultSettings,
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

function readStored(key: string) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) ?? "null") as {
      settings: PomodoroSettings;
      state: PomodoroState;
    } | null;

    return stored && typeof stored.state?.remainingSeconds === "number" && stored.settings
      ? stored
      : null;
  } catch {
    return null;
  }
}

export function usePomodoro(storageKey: string, initialSettings: PomodoroSettings = defaultSettings) {
  const [settings, setSettings] = useState<PomodoroSettings>(initialSettings);
  const [timerState, setTimerState] = useState<PomodoroState>(() => createInitialState(initialSettings));

  const restored = useRef(false);

  // Restore after hydration: the server does not know what the browser stored.
  useEffect(() => {
    const restore = window.setTimeout(() => {
      const stored = readStored(storageKey);
      restored.current = true;

      if (stored) {
        setSettings(stored.settings);
        setTimerState(advance(stored.state, stored.settings, Date.now()));
      }
    }, 0);

    return () => window.clearTimeout(restore);
  }, [storageKey]);

  useEffect(() => {
    if (!restored.current) {
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ settings, state: timerState }));
    } catch {
      // Storage can be blocked; the timer still works until the page closes.
    }
  }, [settings, storageKey, timerState]);

  useEffect(() => {
    if (!timerState.isRunning) {
      return;
    }

    const update = () => setTimerState((current) => advance(current, settings, Date.now()));
    const timer = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [settings, timerState.isRunning]);

  const progress = useMemo(() => {
    if (timerState.phase === "complete") {
      return 100;
    }

    const total = secondsForPhase(timerState.phase, settings);
    return Math.round(((total - timerState.remainingSeconds) / total) * 100);
  }, [settings, timerState.phase, timerState.remainingSeconds]);

  function start(sessionId: string | null) {
    const now = Date.now();
    setTimerState((current) => startTimer(current, settings, sessionId, now));
  }

  function pause() {
    const now = Date.now();
    setTimerState((current) => ({ ...advance(current, settings, now), isRunning: false }));
  }

  function reset() {
    setTimerState(createInitialState(settings));
  }

  function updateSettings(nextSettings: Partial<PomodoroSettings>) {
    setSettings((current) => {
      const updated = {
        cycles: clampSetting(nextSettings.cycles ?? current.cycles, pomodoroSettingLimits.cycles.min, pomodoroSettingLimits.cycles.max),
        focusMinutes: clampSetting(nextSettings.focusMinutes ?? current.focusMinutes, pomodoroSettingLimits.focusMinutes.min, pomodoroSettingLimits.focusMinutes.max),
        longBreakMinutes: clampSetting(nextSettings.longBreakMinutes ?? current.longBreakMinutes, pomodoroSettingLimits.longBreakMinutes.min, pomodoroSettingLimits.longBreakMinutes.max),
        shortBreakMinutes: clampSetting(nextSettings.shortBreakMinutes ?? current.shortBreakMinutes, pomodoroSettingLimits.shortBreakMinutes.min, pomodoroSettingLimits.shortBreakMinutes.max),
      };

      setTimerState((timer) => {
        if (timer.isRunning) {
          return timer;
        }

        const phase = timer.phase === "complete" ? "focus" : timer.phase;
        return {
          ...timer,
          phase,
          remainingSeconds: secondsForPhase(phase, updated),
        };
      });

      return updated;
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
    sessionId: timerState.sessionId,
    settings,
    start,
    pause,
    updateSettings,
  };
}
