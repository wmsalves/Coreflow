import { Check, Minus, Plus } from "lucide-react";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { container, heading, lead } from "./shared";

const CATALOG = ["barbell-back-squat", "barbell-bench-press", "lat-pulldown", "push-up", "pull-up"];

/** The set card is a picture of the workout screen: nothing in it is a control. */
export function TrainingSection({ copy }: { copy: LandingCopy }) {
  const text = copy.training;
  const set = "flex h-13 flex-1 items-center justify-center gap-1 rounded-2xl";
  const link = "underline underline-offset-3";

  return (
    <section className={`${container} scroll-mt-24 py-20 sm:py-28`} id="training">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h2 className={heading}>{text.title}</h2>
          <p className={`${lead} mt-5`}>{text.body}</p>
        </div>

        <div className="grid overflow-hidden rounded-[1.75rem] bg-(--landing-surface) md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <picture className="flex h-58 items-center justify-center bg-white md:h-auto">
            <source media="(prefers-reduced-motion: reduce)" srcSet="/exercises/leg-press.still.webp" />
            <img alt={text.alt} className="h-full w-full object-contain" loading="lazy" src="/exercises/leg-press.webp" />
          </picture>
          <div className="p-5 sm:p-8">
            <h3 className="text-2xl font-medium">{text.exercise}</h3>
            <p className="mt-1 text-sm text-(--landing-text-muted)">{text.last}</p>
            <div aria-hidden="true">
              <div className="my-6 flex gap-2">
                {[1, 2].map((number) => (
                  <span className={`${set} bg-[color-mix(in_srgb,var(--area-done)_18%,transparent)] text-(--area-done)`} key={number}>
                    <Check className="size-4" />
                    {number}
                  </span>
                ))}
                <span className={`${set} bg-(--landing-surface-strong) shadow-[inset_0_0_0_2px_var(--landing-accent)]`}>3</span>
                <span className={`${set} bg-(--landing-surface-strong) text-(--landing-text-muted)`}>4</span>
              </div>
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
              <div className="mt-5 flex min-h-13 items-center justify-center rounded-full bg-(--landing-button-primary) font-medium text-(--landing-button-primary-text)">
                {text.finish}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-5 sm:mt-18 sm:grid-cols-5">
        {CATALOG.map((id, index) => (
          <li className="last:hidden sm:last:block" key={id}>
            <div className="aspect-[1.15] overflow-hidden rounded-2xl bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-full w-full object-contain" loading="lazy" src={`/exercises/${id}.still.webp`} />
            </div>
            <p className="mt-2.5 text-sm">{text.catalog[index]}</p>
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
