"use client";

import { startTransition, useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { Modal } from "@/components/ui/modal";
import { StatusNotice } from "@/components/ui/status-notice";
import type { dashboardCopy } from "@/features/dashboard/content/dashboard-copy";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import { deleteHabitAction, type HabitActionState } from "@/features/habits/actions";
import { HabitToggle } from "@/features/habits/components/habit-toggle";
import type { HabitOverviewItem } from "@/features/habits/queries";

const initialState: HabitActionState = { error: null, success: false };

type HabitsCopy = (typeof dashboardCopy)["en" | "pt-BR"]["habits"];

export function HabitDetail({
  copy,
  habit,
  onClose,
  onToggle,
  savedDone,
}: {
  copy: HabitsCopy;
  habit: HabitOverviewItem;
  onClose: () => void;
  onToggle: (done: boolean) => void;
  savedDone: number;
}) {
  const [confirming, setConfirming] = useState(false);
  const [state, deleteAction, deleting] = useActionState(deleteHabitAction, initialState);

  function remove() {
    const formData = new FormData();
    formData.set("habitId", habit.id);
    startTransition(() => deleteAction(formData));
  }

  if (confirming) {
    return (
      <ConfirmationModal
        cancelLabel={copy.cancel}
        confirmLabel={copy.remove}
        description={copy.removeDescription}
        loading={deleting}
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
        open
        title={copy.removeTitle(habit.name)}
        variant="danger"
      >
        {state.error ? <StatusNotice variant="error">{state.error}</StatusNotice> : null}
      </ConfirmationModal>
    );
  }

  return (
    <Modal onOpenChange={onClose} open title={habit.name}>
      <div className="max-h-[calc(100dvh-13rem)] space-y-5 overflow-y-auto">
        {habit.description ? (
          <p className="break-words text-sm leading-6 text-[var(--landing-text-muted)]">{habit.description}</p>
        ) : null}

        <div className="flex items-center gap-6">
          <div className="w-32 shrink-0 sm:w-40">
            <FocusOrbit
              className="habit-orbit"
              contentClassName="absolute inset-0 grid place-items-center"
              cycles={habit.frequencyPerWeek}
              done={Math.min(habit.completionsThisWeek, habit.frequencyPerWeek)}
              savedDone={savedDone}
              strokeWidth={9}
            >
              <p className="max-w-[60%] text-center text-lg leading-tight">
                {copy.doneOfTotal(habit.completionsThisWeek, habit.frequencyPerWeek)}
              </p>
            </FocusOrbit>
          </div>
          <dl className="space-y-3">
            <div className="flex flex-col-reverse">
              <dt className="text-sm text-[var(--landing-text-muted)]">{copy.currentStreak}</dt>
              <dd className="text-xl">{copy.days(habit.currentStreak)}</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-sm text-[var(--landing-text-muted)]">{copy.weeklyGoal}</dt>
              <dd className="text-xl">{copy.days(habit.frequencyPerWeek)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex items-start gap-2 pb-[env(safe-area-inset-bottom)]">
          <HabitToggle
            className="h-12 w-full rounded-full bg-[var(--landing-surface-strong)] text-sm font-medium"
            formClassName="min-w-0 flex-1"
            habit={habit}
            onToggle={onToggle}
          >
            {habit.completedToday ? copy.undoToday : copy.markTodayShort}
          </HabitToggle>
          <Button onClick={() => setConfirming(true)} size="lg" variant="ghost">
            <Trash2 className="size-4" />
            {copy.remove}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
