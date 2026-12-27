"use client";

import { useActionState, type ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { StatusNotice } from "@/components/ui/status-notice";
import { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import { toggleHabitCompletionAction, type HabitActionState } from "@/features/habits/actions";
import type { HabitOverviewItem } from "@/features/habits/queries";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { cn } from "@/lib/utils";

type ToggleState = HabitActionState & { unreachable?: boolean };

const initialState: ToggleState = { error: null, success: false };

/** Without a connection the call itself fails. That must not take the whole page down. */
async function saveToggle(previous: ToggleState, formData: FormData): Promise<ToggleState> {
  try {
    return await toggleHabitCompletionAction(previous, formData);
  } catch (error) {
    // Redirects, such as an expired sign-in, stay with Next.
    unstable_rethrow(error);
    return { error: null, success: false, unreachable: true };
  }
}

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
  const [state, formAction, pending] = useActionState(saveToggle, initialState);
  const { locale } = useLandingPreferences();
  const error = state.unreachable ? dashboardCopy[locale].habits.saveFailed : state.error;

  function toggle(formData: FormData) {
    const done = !habit.completedToday;
    onToggle(done);
    formData.set("done", String(done));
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
      {error ? (
        <StatusNotice className="mt-2 w-full break-words" role="alert" variant="error">
          {error}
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
