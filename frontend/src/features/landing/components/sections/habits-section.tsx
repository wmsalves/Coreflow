"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { weekText } from "./hero-section";
import { container, heading, lead, markButton } from "./shared";

/** Goal and days done before today, one per example habit. */
const EXAMPLES = [
  { goal: 5, done: 3, today: false },
  { goal: 7, done: 6, today: false },
  { goal: 3, done: 2, today: true },
  { goal: 4, done: 1, today: false },
  { goal: 6, done: 4, today: false },
];

export function HabitsSection({ copy }: { copy: LandingCopy }) {
  const [marked, setMarked] = useState(() => EXAMPLES.map((example) => example.today));

  return (
    <section className={`${container} scroll-mt-24 py-16 sm:py-28`} id="habits">
      <div className="grid items-end gap-5 lg:grid-cols-2 lg:gap-20">
        <h2 className={heading}>{copy.habits.title}</h2>
        <p className={lead}>{copy.habits.body}</p>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-16 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
        {EXAMPLES.map((example, index) => {
          const done = example.done + (marked[index] ? 1 : 0);
          const name = copy.habits.names[index];

          return (
            <li className="text-center last:hidden sm:last:block" key={index}>
              <FocusOrbit
                className="habit-orbit grid aspect-square place-items-center"
                contentClassName="relative grid w-full place-items-center"
                cycles={example.goal}
                done={done}
                savedDone={done}
                strokeWidth={11}
              >
                <button
                  aria-label={`${copy.habits.markPrefix} ${name}`}
                  aria-pressed={marked[index]}
                  className={`${markButton} w-[38%]`}
                  onClick={() => setMarked(marked.map((value, at) => (at === index ? !value : value)))}
                  type="button"
                >
                  <Check className="size-[44%]" />
                </button>
              </FocusOrbit>
              <h3 className="mb-1 mt-4 font-medium">{name}</h3>
              <p aria-live="polite" className="text-sm text-(--landing-text-muted)">
                {weekText(copy, done, example.goal)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
