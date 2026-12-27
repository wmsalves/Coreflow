import Link from "next/link";
import type { LandingCopy } from "@/features/landing/content/landing-copy";
import { container } from "@/features/landing/components/sections/shared";

export function LandingFooter({ copy, signedIn }: { copy: LandingCopy; signedIn: boolean }) {
  const link = "inline-flex min-h-11 items-center text-(--landing-text-muted) transition hover:text-(--landing-text)";

  return (
    <footer className={`${container} flex flex-wrap items-center gap-x-8 gap-y-2 py-8 text-sm`}>
      <p className="text-(--landing-text-muted)">{copy.footer.copyright}</p>
      <nav aria-label={copy.footer.label} className="flex flex-wrap gap-x-6 sm:ml-auto">
        <Link className={link} href="/credits">
          {copy.footer.credits}
        </Link>
        {signedIn ? (
          <Link className={link} href="/dashboard">
            {copy.hero.account}
          </Link>
        ) : (
          <>
            <Link className={link} href="/login">
              {copy.header.signIn}
            </Link>
            <Link className={link} href="/signup">
              {copy.header.cta}
            </Link>
          </>
        )}
      </nav>
    </footer>
  );
}
