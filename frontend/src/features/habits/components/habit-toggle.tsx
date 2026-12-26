"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { StatusNotice } from "@/components/ui/status-notice";
import { toggleHabitCompletionAction, type HabitActionState } from "@/features/habits/actions";
import type { HabitOverviewItem } from "@/features/habits/queries";
import { cn } from "@/lib/utils";

const initialState: HabitActionState = { error: null, success: false };

/** Marks or undoes today for one habit. */
export function HabitToggle({
  children,
  className,
  formClassName,
  habit,
  label,
}: {
  children: ReactNode;
  className?: string;
  formClassName?: string;
  habit: HabitOverviewItem;
  label: string;
}) {
  const [state, formAction] = useActionState(toggleHabitCompletionAction, initialState);

  return (
    <form action={formAction} className={formClassName}>
      <input name="habitId" type="hidden" value={habit.id} />
      <ToggleButton className={className} label={label} pressed={habit.completedToday}>
        {children}
      </ToggleButton>
      {state.error ? (
        <StatusNotice className="absolute inset-x-0 bottom-0 z-10" variant="error">
          {state.error}
        </StatusNotice>
      ) : null}
    </form>
  );
}

function ToggleButton({
  children,
  className,
  label,
  pressed,
}: {
  children: ReactNode;
  className?: string;
  label: string;
  pressed: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--landing-bg)] disabled:opacity-55",
        className,
      )}
      disabled={pending}
      type="submit"
    >
      {children}
    </button>
  );
}
