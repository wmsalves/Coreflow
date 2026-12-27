import { ChevronDown } from "lucide-react";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { container, heading } from "./shared";

export function FaqSection({ copy }: { copy: LandingCopy }) {
  return (
    <section className={`${container} grid scroll-mt-24 gap-8 pb-20 pt-4 sm:pb-32 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20`} id="questions">
      <h2 className={heading}>{copy.faq.title}</h2>
      <div className="faq">
        {copy.faq.items.map(([question, answer], index) => (
          <details className="group shadow-[inset_0_-1px_0_var(--landing-border-strong)]" key={index} open={index === 0}>
            <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="size-5 shrink-0 text-(--landing-text-muted) transition group-open:rotate-180" />
            </summary>
            <p className="max-w-[38em] pb-6 leading-7 text-(--landing-text-muted)">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
