"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusNotice } from "@/components/ui/status-notice";
import type { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import { createHabitAction, type HabitActionState } from "@/features/habits/actions";
import { trackEventOnce, trackOnboardingCompletion } from "@/lib/analytics/client";
import { analyticsEvents } from "@/lib/analytics/events";

const initialState: HabitActionState = { error: null, success: false };

export function NewHabit({
  copy,
  initialHabitCount,
  onClose,
}: {
  copy: (typeof dashboardCopy)["en" | "pt-BR"]["habits"];
  initialHabitCount: number;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(createHabitAction, initialState);
  const [goal, setGoal] = useState(7);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // The count before saving: the list already grows while the action finishes.
  const [countBefore] = useState(initialHabitCount);

  useEffect(() => {
    if (!state.success) {
      return;
    }

    if (countBefore === 0) {
      trackEventOnce("first_habit_created", analyticsEvents.firstHabitCreated, { module: "habits" });
      trackOnboardingCompletion("habits");
    }

    onClose();
  }, [countBefore, onClose, state]);

  return (
    <Modal onOpenChange={onClose} open title={copy.newHabit}>
      {/* Submitted by hand: a form action would reset the goal radios after an error. */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) {
            return;
          }
          const formData = new FormData(event.currentTarget);
          startTransition(() => formAction(formData));
        }}
        className="max-h-[calc(100dvh-13rem)] space-y-4 overflow-y-auto p-1">
        <div className="mx-auto w-32 sm:w-40">
          <FocusOrbit
            className="habit-orbit"
            contentClassName="absolute inset-0 grid place-content-center text-center"
            cycles={goal}
            done={0}
            strokeWidth={8}
          >
            <p className="text-2xl leading-tight">{copy.days(goal)}</p>
            <p className="text-sm text-[var(--landing-text-muted)]">{copy.form.perWeek}</p>
          </FocusOrbit>
        </div>

        <label className="block space-y-2 text-sm text-[var(--landing-text-muted)]">
          <span>{copy.form.name}</span>
          <Input
            data-modal-initial-focus
            maxLength={120}
            name="name"
            onChange={(event) => setName(event.target.value)}
            placeholder={copy.form.namePlaceholder}
            required
            value={name}
          />
        </label>

        <label className="block space-y-2 text-sm text-[var(--landing-text-muted)]">
          <span>{copy.form.descriptionLabel}</span>
          <Input
            maxLength={1000}
            name="description"
            onChange={(event) => setDescription(event.target.value)}
            placeholder={copy.form.descriptionPlaceholder}
            value={description}
          />
        </label>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm text-[var(--landing-text-muted)]">{copy.form.targetDays}</legend>
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((value) => (
              <label
                className="grid h-12 cursor-pointer place-items-center rounded-2xl bg-[var(--landing-surface-strong)] font-medium has-checked:bg-[var(--landing-button-primary)] has-checked:text-[var(--landing-button-primary-text)] has-focus-visible:ring-2 has-focus-visible:ring-[var(--focus-ring)]"
                key={value}
              >
                <input
                  checked={goal === value}
                  className="sr-only"
                  name="frequencyPerWeek"
                  onChange={() => setGoal(value)}
                  type="radio"
                  value={value}
                />
                {value}
              </label>
            ))}
          </div>
        </fieldset>

        {state.error ? <StatusNotice variant="error">{state.error}</StatusNotice> : null}

        <Button aria-disabled={pending} className="w-full aria-disabled:opacity-55" size="lg" type="submit">
          {pending ? copy.form.pending : copy.form.submit}
        </Button>
      </form>
    </Modal>
  );
}
