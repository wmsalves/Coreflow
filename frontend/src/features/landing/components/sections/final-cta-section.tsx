import Link from "next/link";
import { FocusOrbit } from "@/features/focus/components/focus-orbit";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { container, primaryButton } from "./shared";

export function FinalCtaSection({ copy, signedIn }: { copy: LandingCopy; signedIn: boolean }) {
  return (
    <section className="overflow-hidden bg-(--landing-surface)">
      <div className={`${container} grid items-center pt-16 lg:grid-cols-[minmax(0,1fr)_32rem] lg:pt-0`}>
        <div>
          <h2 className="mb-8 text-balance text-[clamp(2.25rem,4.6vw,4.1rem)] font-medium leading-[1.1] tracking-[-0.03em]">
            {copy.final.title}
          </h2>
          <Link className={primaryButton} href={signedIn ? "/dashboard" : "/signup"}>
            {signedIn ? copy.hero.account : copy.hero.primary}
          </Link>
        </div>
        <div aria-hidden="true" className="mx-auto -mb-48 mt-4 w-full max-w-[28rem] lg:-my-14 lg:w-[38rem] lg:max-w-none">
          <FocusOrbit className="habit-orbit grid aspect-square place-items-center" cycles={3} done={1} strokeWidth={6}>
            {null}
          </FocusOrbit>
        </div>
      </div>
    </section>
  );
}
