"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Minus, Pause, Play, Plus } from "lucide-react";
import { SetMarker } from "@/features/fitness/components/set-marker";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { useReducedMotion } from "@/features/landing/hooks/use-reduced-motion";
import { container, heading, lead } from "./shared";

const CATALOG = ["barbell-back-squat", "barbell-bench-press", "lat-pulldown", "push-up", "pull-up"];

const SETS = 4;
const REST_SECONDS = 90;

/** An example of the workout screen: finishing a set works, nothing is saved. */
export function TrainingSection({ copy }: { copy: LandingCopy }) {
  const text = copy.training;
  const set = "flex h-13 flex-1 items-center justify-center gap-1 rounded-2xl";
  const link = "underline underline-offset-3";
  const [done, setDone] = useState(2);
  const [rest, setRest] = useState(0);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const lastPress = useRef(0);
  const wasShown = useRef(false);
  const reduced = useReducedMotion();
  const resting = rest > 0;
  const animated = (chosen ?? !reduced) && !resting;

  useEffect(() => {
    if (!resting) {
      return;
    }

    const id = window.setInterval(() => setRest((value) => Math.max(0, value - 1)), 1000);
    return () => {
      window.clearInterval(id);
      // The finish button comes back where Skip was: a late tap on Skip must not mark a set.
      lastPress.current = performance.now();
    };
  }, [resting]);

  function press(time: number) {
    // The same button finishes and skips: a double tap must do only one of them.
    if (time - lastPress.current < 500) {
      return;
    }

    lastPress.current = time;

    if (resting) {
      setRest(0);
    } else if (done === SETS) {
      setDone(2);
    } else {
      setDone(done + 1);
      setRest(done + 1 < SETS ? REST_SECONDS : 0);
    }
  }

  return (
    <section className={`${container} scroll-mt-24 py-20 sm:py-28`} id="training">
      <div className="grid items-center gap-10 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-20">
        <div>
          <h2 className={heading}>{text.title}</h2>
          <p className={`${lead} mt-5`}>{text.body}</p>
        </div>

        <div className="grid overflow-hidden rounded-[1.75rem] bg-(--landing-surface) md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <div className="relative h-58 bg-white md:h-auto">
            <picture className="flex h-full items-center justify-center md:absolute md:inset-0">
              {chosen === null && !resting ? <source media="(prefers-reduced-motion: reduce)" srcSet="/exercises/leg-press.still.webp" /> : null}
              <img alt={text.alt} className="h-full w-full object-contain" loading="lazy" src={`/exercises/leg-press${chosen === false || resting ? ".still" : ""}.webp`} />
            </picture>
            {resting ? null : (
              <button
                aria-label={animated ? text.pauseImage : text.playImage}
                className="absolute bottom-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-black/60 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--landing-accent)"
                onClick={() => setChosen(!animated)}
                type="button"
              >
                {animated ? <Pause className="size-4" /> : <Play className="size-4" />}
              </button>
            )}
          </div>
          <div className="p-5 sm:p-8">
            <h3 className="text-2xl font-medium">{text.exercise}</h3>
            <p className="mt-1 text-sm text-(--landing-text-muted)">{text.last}</p>
            <div aria-hidden="true" className="relative my-6 flex gap-2">
              {Array.from({ length: SETS }, (_, index) => (
                <span
                  className={`${set} transition-colors duration-300 ${index < done ? "bg-[color-mix(in_srgb,var(--area-done)_18%,transparent)] text-(--area-done)" : index === done ? "bg-(--landing-surface-strong)" : "bg-(--landing-surface-strong) text-(--landing-text-muted)"}`}
                  key={index}
                >
                  {index < done ? <Check className="size-4" /> : null}
                  {index + 1}
                </span>
              ))}
              {done < SETS ? <SetMarker index={done} /> : null}
            </div>
            <p aria-live="polite" className="sr-only">
              {text.setsDone.replace("{done}", String(done))}
            </p>
            <div aria-hidden="true">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  [text.load, "130 kg"],
                  [text.reps, "10"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span className="text-sm text-(--landing-text-muted)">{label}</span>
                    <div className="mt-1.5 flex h-14 items-center justify-between rounded-2xl bg-(--landing-surface-strong) px-3 text-(--landing-text-muted)">
                      <Minus className="size-4 shrink-0" />
                      <b className="whitespace-nowrap text-lg font-medium text-(--landing-text)">{value}</b>
                      <Plus className="size-4 shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-5 flex min-h-13 items-center gap-4">
              {resting ? (
                <p className="rest-in flex flex-1 items-baseline gap-3">
                  <span className={`text-3xl tabular-nums ${rest <= 10 ? "text-(--area-done)" : ""}`} role="timer">
                    {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}
                  </span>
                  <span className="font-medium">{text.rest}</span>
                </p>
              ) : null}
              <button
                className={`min-h-13 cursor-pointer rounded-full px-6 font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--landing-accent) ${resting ? "bg-(--landing-surface-strong)" : "flex-1 bg-(--landing-button-primary) text-(--landing-button-primary-text)"}`}
                onClick={(event) => press(event.timeStamp)}
                type="button"
              >
                {resting ? text.skip : done === SETS ? text.restart : text.finish.replace("{set}", String(done + 1))}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-5 sm:mt-18 sm:grid-cols-5">
        {CATALOG.map((id, index) => (
          <li className="last:hidden sm:last:block" key={id}>
            {/* One exercise moves at a time, and its animation is only loaded then. */}
            <button
              aria-pressed={shown === id}
              className="block w-full cursor-pointer text-left focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--landing-accent)"
              onBlur={() => setShown(null)}
              onClick={(event) => setShown((value) => ((event.detail === 0 ? value === id : wasShown.current) ? null : id))}
              onPointerDown={() => (wasShown.current = shown === id)}
              onPointerEnter={(event) => event.pointerType === "mouse" && !reduced && setShown(id)}
              onPointerLeave={(event) => event.pointerType === "mouse" && setShown(null)}
              type="button"
            >
              <span className="block aspect-[1.15] overflow-hidden rounded-2xl bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" className="h-full w-full object-contain" loading="lazy" src={`/exercises/${id}${shown === id ? "" : ".still"}.webp`} />
              </span>
              <span className="mt-2.5 block text-sm">{text.catalog[index]}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm leading-6 text-(--landing-text-muted)">
        {text.credit}{" "}
        <a className={link} href="https://github.com/laurentwu/open-exercises-dataset">
          Open Exercises Dataset
        </a>
        , {text.author},{" "}
        <a className={link} href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </a>
        . {text.examples}
      </p>
    </section>
  );
}
