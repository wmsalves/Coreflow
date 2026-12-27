"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { container, lead, markButton, primaryButton } from "./shared";

const GOAL = 5;

export function HeroSection({ copy, signedIn }: { copy: LandingCopy; signedIn: boolean }) {
  const [marked, setMarked] = useState(false);
  const done = marked ? GOAL : GOAL - 1;
  const textLink = "min-h-12 items-center font-medium underline decoration-(--landing-text-faint) underline-offset-6";

  return (
    <section className={`${container} grid items-center gap-8 pb-16 pt-8 lg:min-h-[46rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] lg:py-10`}>
      <div>
        <h1 className="text-balance text-[clamp(2.75rem,5.7vw,5.1rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          {copy.hero.title}
        </h1>
        <p className={`${lead} mb-8 mt-6`}>{copy.hero.body}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link className={`${primaryButton} flex-auto sm:flex-none`} href={signedIn ? "/dashboard" : "/signup"}>
            {signedIn ? copy.hero.account : copy.hero.primary}
          </Link>
          <a className={`${textLink} hidden sm:inline-flex`} href="#habits">
            {copy.hero.secondary}
          </a>
          {signedIn ? null : (
            <Link className={`${textLink} mx-auto inline-flex sm:hidden`} href="/login">
              {copy.hero.signIn}
            </Link>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[22rem] text-center sm:max-w-[30rem] lg:max-w-none">
        <h2 className="mb-1 text-xl font-medium min-[400px]:hidden">{copy.hero.habit}</h2>
        <FocusOrbit className="habit-orbit grid aspect-square place-items-center" cycles={GOAL} done={done} strokeWidth={7.5}>
          <h2 className="text-lg font-medium max-[399px]:hidden sm:text-2xl">{copy.hero.habit}</h2>
          <button
            aria-label={copy.hero.mark}
            aria-pressed={marked}
            className={`${markButton} mx-auto my-3 w-20 sm:w-28`}
            onClick={() => setMarked(!marked)}
            type="button"
          >
            <Check className="size-9 sm:size-11" />
          </button>
          <p aria-live="polite" className="mx-auto max-w-[10em] text-sm text-(--landing-text-muted) max-[399px]:hidden sm:max-w-none sm:text-base">
            {weekText(copy, done, GOAL)}
          </p>
        </FocusOrbit>
        <p aria-live="polite" className="mt-1 font-medium min-[400px]:hidden">{weekText(copy, done, GOAL)}</p>
        <p className="mt-2 text-sm text-(--landing-text-muted)">{copy.hero.hint}</p>
      </div>
    </section>
  );
}

export function weekText(copy: LandingCopy, done: number, goal: number) {
  return done >= goal
    ? copy.habits.complete
    : copy.habits.progress.replace("{done}", String(done)).replace("{goal}", String(goal));
}
