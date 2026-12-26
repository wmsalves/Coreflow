"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DEFAULT_TIME_ZONE, toDateKey } from "@/lib/date";
import type {
  FocusStatus,
  StudySession,
  StudySessionInput,
} from "@/features/focus/types/focus-types";
import {
  studySessionSelect,
  toStudySession,
} from "@/features/focus/session-storage";

const maxTitleLength = 160;
const maxDescriptionLength = 1000;
const maxSubjectLength = 120;
const maxFocusRunSeconds = 24 * 60 * 60;
const statuses: FocusStatus[] = ["pending", "in_progress", "completed", "canceled", "archived"];

type LogFocusRunInput = {
  cyclesCompleted?: number;
  durationSeconds: number;
  status?: "canceled" | "completed";
  studySessionId?: string | null;
};

type LogFocusRunResult = {
  standaloneFocusSeconds?: number;
  studySession?: StudySession;
};

export async function createStudySessionAction(input: StudySessionInput): Promise<StudySession> {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();
  const normalizedInput = normalizeStudySessionInput(input);

  const { data, error } = await supabase
    .from("study_sessions")
    .insert({
      difficulty: normalizedInput.difficulty,
      due_date: normalizedInput.dueDate,
      estimated_minutes: normalizedInput.estimatedMinutes,
      importance: normalizedInput.importance,
      notes: normalizedInput.description || null,
      started_at: new Date(`${normalizedInput.startDate}T00:00:00.000Z`).toISOString(),
      status: "pending",
      subject: normalizedInput.subject,
      title: normalizedInput.title,
      user_id: user.id,
    })
    .select(studySessionSelect)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/focus");
  revalidatePath("/dashboard");
  return {
    ...toStudySession(data, 0),
    totalCyclesCompleted: 0,
    totalFocusRuns: 0,
  };
}

export async function updateStudySessionAction(
  sessionId: string,
  input: StudySessionInput,
): Promise<StudySession> {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();
  const normalizedInput = normalizeStudySessionInput(input);

  const { data, error } = await supabase
    .from("study_sessions")
    .update({
      difficulty: normalizedInput.difficulty,
      due_date: normalizedInput.dueDate,
      estimated_minutes: normalizedInput.estimatedMinutes,
      importance: normalizedInput.importance,
      notes: normalizedInput.description || null,
      started_at: new Date(`${normalizedInput.startDate}T00:00:00.000Z`).toISOString(),
      subject: normalizedInput.subject,
      title: normalizedInput.title,
    })
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .select(studySessionSelect)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const stats = await getSessionFocusStats(supabase, user.id, sessionId);

  revalidatePath("/dashboard/focus");
  revalidatePath("/dashboard");
  return {
    ...toStudySession(data, stats.totalSeconds),
    totalCyclesCompleted: stats.totalCyclesCompleted,
    totalFocusRuns: stats.runCount,
  };
}

export async function updateStudySessionStatusAction(
  sessionId: string,
  status: FocusStatus,
): Promise<StudySession> {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();

  if (!statuses.includes(status)) {
    throw new Error("Invalid study session status.");
  }

  const { data: currentSession, error: currentSessionError } = await supabase
    .from("study_sessions")
    .select(studySessionSelect)
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .single();

  if (currentSessionError) {
    throw new Error(currentSessionError.message);
  }

  const endedAt =
    status === "completed"
      ? currentSession.ended_at ?? new Date().toISOString()
      : status === "archived"
        ? currentSession.ended_at
        : null;

  const { data, error } = await supabase
    .from("study_sessions")
    .update({
      ended_at: endedAt,
      status,
    })
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .select(studySessionSelect)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const stats = await getSessionFocusStats(supabase, user.id, sessionId);

  revalidatePath("/dashboard/focus");
  revalidatePath("/dashboard");
  return {
    ...toStudySession(data, stats.totalSeconds),
    totalCyclesCompleted: stats.totalCyclesCompleted,
    totalFocusRuns: stats.runCount,
  };
}

export async function logFocusRunAction(input: LogFocusRunInput): Promise<LogFocusRunResult> {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();
  const durationSeconds = clampInteger(input.durationSeconds, 1, maxFocusRunSeconds);
  const cyclesCompleted = clampInteger(input.cyclesCompleted ?? 0, 0, 24);
  const endedAt = new Date();
  const startedAt = new Date(endedAt.getTime() - durationSeconds * 1000);

  if (input.studySessionId) {
    const { data: session, error: sessionError } = await supabase
      .from("study_sessions")
      .select(studySessionSelect)
      .eq("id", input.studySessionId)
      .eq("user_id", user.id)
      .single();

    if (sessionError) {
      throw new Error(sessionError.message);
    }

    if (session.status === "completed" || session.status === "canceled" || session.status === "archived") {
      throw new Error("Cannot log focus time to an inactive study session.");
    }
  }

  const { error: insertError } = await supabase.from("focus_runs").insert({
    cycles_completed: cyclesCompleted,
    duration_seconds: durationSeconds,
    ended_at: endedAt.toISOString(),
    source: "pomodoro",
    started_at: startedAt.toISOString(),
    status: input.status ?? "completed",
    study_session_id: input.studySessionId ?? null,
    user_id: user.id,
  });

  if (insertError) {
    throw new Error(insertError.message);
  }

  revalidatePath("/dashboard/focus");
  revalidatePath("/dashboard");

  if (!input.studySessionId) {
    return {
      standaloneFocusSeconds: await getStandaloneFocusSeconds(supabase, user.id),
    };
  }

  return {
    studySession: await refreshSessionFocusSummary(supabase, user.id, input.studySessionId),
  };
}

export async function deleteStudySessionAction(sessionId: string): Promise<string> {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("study_sessions")
    .delete()
    .eq("id", sessionId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/focus");
  revalidatePath("/dashboard");
  return sessionId;
}

async function refreshSessionFocusSummary(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  sessionId: string,
) {
  const stats = await getSessionFocusStats(supabase, userId, sessionId);
  const { data, error } = await supabase
    .from("study_sessions")
    .update({
      duration_minutes: Math.ceil(stats.totalSeconds / 60),
      status: "in_progress",
    })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .neq("status", "completed")
    .select(studySessionSelect)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (data) {
    return {
      ...toStudySession(data, stats.totalSeconds),
      totalCyclesCompleted: stats.totalCyclesCompleted,
      totalFocusRuns: stats.runCount,
    };
  }

  const { data: currentSession, error: currentSessionError } = await supabase
    .from("study_sessions")
    .select(studySessionSelect)
    .eq("id", sessionId)
    .eq("user_id", userId)
    .single();

  if (currentSessionError) {
    throw new Error(currentSessionError.message);
  }

  return {
    ...toStudySession(currentSession, stats.totalSeconds),
    totalCyclesCompleted: stats.totalCyclesCompleted,
    totalFocusRuns: stats.runCount,
  };
}

async function getSessionFocusStats(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  sessionId: string,
) {
  const { data, error } = await supabase
    .from("focus_runs")
    .select("cycles_completed, duration_seconds")
    .eq("user_id", userId)
    .eq("study_session_id", sessionId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).reduce(
    (totals, run) => ({
      runCount: totals.runCount + 1,
      totalCyclesCompleted: totals.totalCyclesCompleted + run.cycles_completed,
      totalSeconds: totals.totalSeconds + run.duration_seconds,
    }),
    {
      runCount: 0,
      totalCyclesCompleted: 0,
      totalSeconds: 0,
    },
  );
}

async function getStandaloneFocusSeconds(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
) {
  const { data, error } = await supabase
    .from("focus_runs")
    .select("duration_seconds")
    .eq("user_id", userId)
    .is("study_session_id", null);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).reduce((total, run) => total + run.duration_seconds, 0);
}

function normalizeStudySessionInput(input: StudySessionInput): StudySessionInput {
  const startDate = normalizeDate(input.startDate);
  const dueDate = normalizeDate(input.dueDate);

  if (dueDate < startDate) {
    throw new Error("Due date cannot be earlier than start date.");
  }

  return {
    description: limit(input.description?.trim() ?? "", maxDescriptionLength),
    difficulty: input.difficulty,
    dueDate,
    estimatedMinutes: clampInteger(input.estimatedMinutes, 5, 600),
    importance: input.importance,
    startDate,
    subject: limit(input.subject?.trim() || "Focus", maxSubjectLength),
    title: limit(requireText(input.title, "Study session title"), maxTitleLength),
  };
}

function requireText(value: string, fieldName: string) {
  const normalized = value?.trim();
  if (!normalized) {
    throw new Error(`${fieldName} is required.`);
  }

  return normalized;
}

function limit(value: string, maxLength: number) {
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

function clampInteger(value: number, minimum: number, maximum: number) {
  if (!Number.isFinite(value)) {
    return minimum;
  }

  return Math.min(maximum, Math.max(minimum, Math.trunc(value)));
}

function normalizeDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return toDateKey(new Date(), DEFAULT_TIME_ZONE);
  }

  return value;
}
