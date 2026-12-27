"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { useReducedMotion } from "@/features/landing/hooks/use-reduced-motion";
import { container, heading, lead } from "./shared";

const PERIOD = 25 * 60;
const START = 16 * 60 + 24;
/** The example is fast on purpose: the rest of the block passes in about 3 seconds. */
const STEP = 82;
const QUEUE_MINUTES = [25, 50, 25];

export function FocusSection({ copy }: { copy: LandingCopy }) {
  const [remaining, setRemaining] = useState(START);
  const [running, setRunning] = useState(false);
  const reduced = useReducedMotion();
  const finished = remaining === 0;
  const active = running && !finished;

  useEffect(() => {
    if (!active) {
      return;
    }

    const id = window.setInterval(() => setRemaining((value) => Math.max(0, value - STEP)), 250);
    return () => window.clearInterval(id);
  }, [active]);

  function press() {
    if (reduced) {
      setRemaining(finished ? START : 0);
    } else if (finished) {
      setRemaining(START);
      setRunning(true);
    } else {
      setRunning(!running);
    }
  }

  const clock = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <section className="scroll-mt-16 overflow-hidden bg-(--landing-surface)" id="focus">
      <div className={`${container} grid items-center gap-x-20 gap-y-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,31rem)]`}>
        <div className="lg:col-start-2 lg:self-end">
          <h2 className={heading}>{copy.focus.title}</h2>
          <p className={`${lead} mt-5`}>{copy.focus.body}</p>
        </div>

        <div className="mx-auto w-full max-w-[27rem] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-[40rem]">
          <FocusOrbit
            className="habit-orbit grid aspect-square place-items-center"
            cycles={4}
            done={finished ? 2 : 1}
            fadeDone
            progress={finished ? 0 : 100 - (remaining / PERIOD) * 100}
            strokeWidth={6}
          >
            <p aria-live="polite" className="text-sm text-(--landing-text-muted)">
              {finished ? copy.focus.breakTime : copy.focus.cycle}
            </p>
            <p className="my-2 text-[4.5rem] leading-none tracking-[-0.05em] tabular-nums sm:text-[6.5rem]" role="timer">
              {clock}
            </p>
            <button
              className="mt-2 min-h-12 cursor-pointer rounded-full bg-(--landing-surface-strong) px-6 font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--landing-accent)"
              onClick={press}
              type="button"
            >
              {finished ? copy.focus.again : active ? copy.focus.pause : copy.focus.start}
            </button>
          </FocusOrbit>
        </div>

        <ul className="lg:col-start-2 lg:self-start">
          {copy.focus.queue.map((title, index) => {
            const struck = finished && index === 0;
            const current = index === (finished ? 1 : 0);

            return (
              <li className="flex items-center gap-4 py-4 shadow-[inset_0_1px_0_var(--landing-border-strong)]" key={title}>
                <span
                  aria-hidden="true"
                  className={`grid size-5 shrink-0 place-items-center rounded-full transition-all ${
                    struck
                      ? "bg-(--area-done) text-(--area-done-text)"
                      : current
                        ? "shadow-[inset_0_0_0_6px_var(--landing-accent)]"
                        : "shadow-[inset_0_0_0_2px_var(--landing-text-faint)]"
                  }`}
                >
                  {struck ? <Check className="size-3.5" /> : null}
                </span>
                {struck ? <s className="text-(--landing-text-muted)">{title}</s> : <span>{title}</span>}
                <span className="ml-auto whitespace-nowrap text-sm text-(--landing-text-muted)">{QUEUE_MINUTES[index]} min</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
