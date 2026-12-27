"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { useReducedMotion } from "@/features/landing/hooks/use-reduced-motion";
import { container, lead, markButton, primaryButton } from "./shared";

const GOAL = 5;

/** The opening tour: habit, focus, training. It plays once and ends back on the habit. */
const FRAMES = [
  { scene: 0, ms: 1600, marked: false },
  { scene: 0, ms: 2200, marked: true },
  { scene: 1, ms: 500, progress: 67, left: 500 },
  { scene: 1, ms: 450, progress: 72, left: 415 },
  { scene: 1, ms: 450, progress: 78, left: 335 },
  { scene: 1, ms: 450, progress: 83, left: 250 },
  { scene: 1, ms: 450, progress: 89, left: 165 },
  { scene: 1, ms: 450, progress: 94, left: 85 },
  { scene: 1, ms: 600, progress: 100, left: 0 },
  { scene: 1, ms: 1500, progress: 0, left: 300, rest: true },
  { scene: 2, ms: 1300, sets: 2 },
  { scene: 2, ms: 1500, sets: 3 },
  { scene: 2, ms: 2200, sets: 4 },
];
const LAST = FRAMES.length - 1;
const STARTS = [0, 1, 2].map((scene) => FRAMES.findIndex((frame) => frame.scene === scene));

export function HeroSection({ copy, signedIn }: { copy: LandingCopy; signedIn: boolean }) {
  // `full` is the whole tour, which goes back to the habit; a chosen scene stays where it ends.
  const [{ at, until, playing, full }, setTour] = useState({ at: 0, until: LAST, playing: false, full: true });
  const demoRef = useRef<HTMLDivElement>(null);
  // Once the visitor has chosen something, the tour never starts by itself.
  const startedRef = useRef(false);
  const reduced = useReducedMotion();
  const running = playing && !reduced;
  const frame = FRAMES[at];
  const marked = Boolean(frame.marked);
  const done = marked ? GOAL : GOAL - 1;
  const textLink = "min-h-12 items-center font-medium underline decoration-(--landing-text-faint) underline-offset-6";
  const control =
    "min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--landing-accent)";

  useEffect(() => {
    if (!running) {
      return;
    }

    const id = window.setTimeout(
      () =>
        setTour(
          at < until
            ? { at: at + 1, until, playing: true, full }
            : { at: full ? 0 : at, until: LAST, playing: false, full },
        ),
      FRAMES[at].ms,
    );
    return () => window.clearTimeout(id);
  }, [at, until, full, running]);

  // On a phone the orbit starts below the fold: the tour waits until it can be seen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();

          if (!startedRef.current) {
            startedRef.current = true;
            setTour((tour) => ({ ...tour, playing: true }));
          }
        }
      },
      { threshold: 0.6 },
    );

    if (demoRef.current) {
      observer.observe(demoRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Nothing moves unseen: a hidden tab stops the tour.
  useEffect(() => {
    const stop = () => {
      if (document.hidden) {
        setTour((tour) => ({ ...tour, playing: false }));
      }
    };
    document.addEventListener("visibilitychange", stop);
    return () => document.removeEventListener("visibilitychange", stop);
  }, []);

  // Reaching for the orbit ends the tour, so that the scene does not change under the hand.
  function stop() {
    startedRef.current = true;
    setTour((tour) => (tour.playing ? { ...tour, playing: false } : tour));
  }

  function show(scene: number) {
    const start = STARTS[scene];
    const end = (STARTS[scene + 1] ?? FRAMES.length) - 1;
    startedRef.current = true;

    if (scene === 0) {
      setTour({ at: start, until: LAST, playing: false, full: false });
    } else {
      setTour({ at: reduced ? end : start, until: end, playing: true, full: false });
    }
  }

  const title = [copy.hero.habit, copy.hero.focusTitle, copy.training.exercise][frame.scene];
  const status =
    frame.scene === 0
      ? weekText(copy, done, GOAL)
      : frame.scene === 1
        ? frame.rest
          ? copy.focus.breakTime
          : copy.hero.focusTask
        : copy.hero.sets.replace("{done}", String(frame.sets));
  const value =
    frame.scene === 1
      ? `${String(Math.floor((frame.left ?? 0) / 60)).padStart(2, "0")}:${String((frame.left ?? 0) % 60).padStart(2, "0")}`
      : copy.hero.load;
  const live = running ? "off" : "polite";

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
        <h2 className="mb-1 text-xl font-medium min-[400px]:hidden">{title}</h2>
        <div onFocus={stop} onPointerDown={stop} onPointerEnter={(event) => event.pointerType === "mouse" && stop()} ref={demoRef}>
          <FocusOrbit
            className="habit-orbit draw-in grid aspect-square place-items-center"
            cycles={frame.scene === 0 ? GOAL : 4}
            done={frame.scene === 0 ? done : frame.scene === 1 ? (frame.rest ? 2 : 1) : (frame.sets ?? 0)}
            fadeDone={frame.scene === 1}
            key={frame.scene}
            progress={frame.scene === 1 ? frame.progress : undefined}
            savedDone={frame.scene === 0 ? done : frame.scene === 2 ? frame.sets : undefined}
            strokeWidth={7.5}
          >
            <h2 className="text-lg font-medium max-[400px]:hidden sm:text-2xl">{title}</h2>
            {frame.scene === 0 ? (
              <button
                aria-label={copy.hero.mark}
                aria-pressed={marked}
                className={`${markButton} mx-auto my-3 w-20 sm:w-28`}
                onClick={() => {
                  startedRef.current = true;
                  setTour({ at: marked ? 0 : 1, until: LAST, playing: false, full: false });
                }}
                type="button"
              >
                <Check className="size-9 sm:size-11" />
              </button>
            ) : (
              <p className="my-3 flex h-20 items-center justify-center whitespace-nowrap text-5xl tracking-[-0.04em] tabular-nums sm:h-28 sm:text-7xl">
                {value}
              </p>
            )}
            <p aria-live={live} className="mx-auto max-w-[10em] text-sm text-(--landing-text-muted) max-[400px]:hidden sm:max-w-none sm:text-base">
              {status}
            </p>
          </FocusOrbit>
        </div>
        <p aria-live={live} className="mt-1 font-medium min-[400px]:hidden">{status}</p>

        <div className="mt-2 flex items-center justify-center gap-1">
          <div aria-label={copy.hero.examples} className="flex gap-1" role="group">
            {copy.hero.tabs.map((label, scene) => (
              <button
                aria-pressed={frame.scene === scene}
                className={`${control} text-(--landing-text-muted) aria-pressed:bg-(--landing-surface-strong) aria-pressed:text-(--landing-text)`}
                key={scene}
                onClick={() => show(scene)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          {reduced ? null : (
            <button
              aria-label={playing ? copy.hero.pause : copy.hero.play}
              className={`${control} grid w-11 place-items-center px-0 text-(--landing-text-muted)`}
              onClick={() => {
                startedRef.current = true;
                setTour((tour) =>
                  tour.playing
                    ? { ...tour, playing: false }
                    : { at: tour.at === LAST ? 0 : tour.at, until: LAST, playing: true, full: true },
                );
              }}
              type="button"
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
          )}
        </div>
        <p className="mt-2 text-sm text-(--landing-text-muted) max-[360px]:min-h-10">{copy.hero.hints[frame.scene]}</p>
      </div>
    </section>
  );
}

export function weekText(copy: LandingCopy, done: number, goal: number) {
  return done >= goal
    ? copy.habits.complete
    : copy.habits.progress.replace("{done}", String(done)).replace("{goal}", String(goal));
}
