"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { StatusNotice } from "@/components/ui/status-notice";
import { toggleHabitCompletionAction, type HabitActionState } from "@/features/habits/actions";
import type { HabitOverviewItem } from "@/features/habits/queries";
import { cn } from "@/lib/utils";

const initialState: HabitActionState = { error: null, success: false };

/**
 * Marks or undoes today for one habit. `layout` places the button inside the form,
 * so an error shows below the whole block instead of on top of it.
 */
export function HabitToggle({
  children,
  className,
  formClassName,
  habit,
  label,
  layout = (button) => button,
}: {
  children: ReactNode;
  className?: string;
  formClassName?: string;
  habit: HabitOverviewItem;
  /** Fixed name for an icon button; its pressed state says whether today is done. */
  label?: string;
  layout?: (button: ReactNode) => ReactNode;
}) {
  const [state, formAction] = useActionState(toggleHabitCompletionAction, initialState);

  return (
    <form action={formAction} className={formClassName}>
      <input name="habitId" type="hidden" value={habit.id} />
      {layout(
        <ToggleButton className={className} label={label} pressed={label ? habit.completedToday : undefined}>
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
  pressed,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
  pressed?: boolean;
}) {
  const { pending } = useFormStatus();

  // aria-disabled instead of disabled, so keyboard focus stays on the button.
  return (
    <button
      aria-disabled={pending}
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--landing-bg)] aria-disabled:opacity-55",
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
