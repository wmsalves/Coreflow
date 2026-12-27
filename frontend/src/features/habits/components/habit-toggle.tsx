"use client";

import { useActionState, type ReactNode } from "react";
import { StatusNotice } from "@/components/ui/status-notice";
import { toggleHabitCompletionAction, type HabitActionState } from "@/features/habits/actions";
import type { HabitOverviewItem } from "@/features/habits/queries";
import { cn } from "@/lib/utils";

const initialState: HabitActionState = { error: null, success: false };

/**
 * Marks or undoes today for one habit. `layout` places the button inside the form,
 * so an error shows below the whole block instead of on top of it. `onToggle` shows
 * the new state at once; React drops it again if the save fails.
 */
export function HabitToggle({
  children,
  className,
  formClassName,
  habit,
  label,
  layout = (button) => button,
  onToggle,
}: {
  children: ReactNode;
  className?: string;
  formClassName?: string;
  habit: HabitOverviewItem;
  /** Fixed name for an icon button; its pressed state says whether today is done. */
  label?: string;
  layout?: (button: ReactNode) => ReactNode;
  onToggle: (done: boolean) => void;
}) {
  const [state, formAction, pending] = useActionState(toggleHabitCompletionAction, initialState);

  function toggle(formData: FormData) {
    onToggle(!habit.completedToday);
    formAction(formData);
  }

  return (
    <form action={toggle} className={formClassName}>
      <input name="habitId" type="hidden" value={habit.id} />
      {layout(
        <ToggleButton
          className={className}
          label={label}
          pending={pending}
          pressed={label ? habit.completedToday : undefined}
        >
          {children}
        </ToggleButton>,
      )}
      {state.error ? (
        <StatusNotice className="mt-2 w-full break-words" variant="error">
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
  pending,
  pressed,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
  pending: boolean;
  pressed?: boolean;
}) {
  // aria-disabled instead of disabled, so keyboard focus stays on the button.
  return (
    <button
      aria-disabled={pending}
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--landing-bg)]",
        className,
      )}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
        }
      }}
      type="submit"
    >
      {children}
    </button>
  );
}
