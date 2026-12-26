import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { LandingCopy } from "@/features/landing/content/landing-copy";

type LandingFooterProps = {
  copy: LandingCopy["footer"];
};

export function LandingFooter({ copy }: LandingFooterProps) {
  return (
    <footer className="relative mt-4 border-t border-(--landing-border) py-8 sm:mt-12 sm:py-16 lg:py-18">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--landing-accent-ember),transparent)] opacity-70" />

      <div className="grid gap-8 lg:gap-16">
        <nav aria-label="Footer" className="grid gap-2 sm:hidden">
          {copy.groups.map((group) => (
            <FooterLinkAccordion key={group.title} group={group} />
          ))}
        </nav>

        <nav
          aria-label="Footer"
          className="hidden gap-8 sm:grid sm:grid-cols-2 lg:gap-10"
        >
          {copy.groups.map((group) => (
            <div key={group.title} className="space-y-4">
              <h2 className="text-sm font-medium text-(--landing-text)">
                {group.title}
              </h2>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.label}`}>
                    <Link
                      className="group inline-flex items-center gap-1.5 text-sm text-(--landing-text-muted) transition hover:text-(--landing-text)"
                      href={link.href}
                    >
                      {link.label}
                      <span className="h-px w-0 bg-(--landing-accent) transition-all duration-200 group-hover:w-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <p className="mt-6 border-t border-(--landing-border) pt-5 text-sm text-(--landing-text-muted) sm:mt-14">
        {copy.copyright}
      </p>
    </footer>
  );
}

function FooterLinkAccordion({
  group,
}: {
  group: LandingCopy["footer"]["groups"][number];
}) {
  return (
    <details className="group rounded-[1rem] border border-(--landing-border) bg-(--landing-surface) px-4 py-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-(--landing-text) [&::-webkit-details-marker]:hidden">
        <span>{group.title}</span>
        <ChevronDown className="size-4 text-(--landing-text-faint) transition group-open:rotate-180" />
      </summary>
      <ul className="space-y-3 pb-3 pt-2">
        {group.links.map((link) => (
          <li key={`${group.title}-${link.label}`}>
            <Link
              className="text-sm text-(--landing-text-muted) transition hover:text-(--landing-text)"
              href={link.href}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
