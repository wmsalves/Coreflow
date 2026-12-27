"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CoreflowLogo } from "@/components/brand/coreflow-logo";
import { LanguageSwitcher } from "@/features/landing/components/controls/language-switcher";
import { ThemeToggle } from "@/features/landing/components/controls/theme-toggle";
import { landingCopy } from "@/features/landing/content/landing-copy";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { appThemeStyle } from "@/features/landing/lib/app-theme";

export function CreditsPage() {
  const { locale, setLocale, setTheme, theme } = useLandingPreferences();
  const { controls, credits } = landingCopy[locale];
  const link = "underline underline-offset-3";
  const title = "text-xl font-medium";
  const text = "mt-3 leading-7 text-(--landing-text-muted)";

  return (
    <div className="app-theme min-h-screen bg-(--landing-bg) text-(--landing-text)" data-theme={theme} style={appThemeStyle(theme)}>
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
        <CoreflowLogo
          className="gap-2.5"
          frameClassName="border-(--landing-border) bg-(--landing-logo-frame)"
          href="/"
          nameClassName="max-sm:sr-only text-(--landing-text)"
          showTagline={false}
        />
        <div className="flex items-center gap-1">
          <LanguageSwitcher
            labels={controls.languages}
            locale={locale}
            localeLabel={controls.localeLabel}
            onLocaleChange={setLocale}
          />
          <ThemeToggle labels={controls.theme} onThemeChange={setTheme} theme={theme} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-5 py-12">
        <Link className="inline-flex min-h-11 items-center gap-2 text-sm text-(--landing-text-muted) hover:text-(--landing-text)" href="/">
          <ArrowLeft className="size-4" />
          {credits.back}
        </Link>
        <h1 className="mt-4 text-3xl font-medium tracking-[-0.03em]">{credits.title}</h1>

        <section className="mt-10">
          <h2 className={title}>{credits.exercisesTitle}</h2>
          <p className={text}>{credits.catalog}</p>
          <p className={text}>
            {credits.source}{" "}
            <a className={link} href="https://github.com/laurentwu/open-exercises-dataset">
              Open Exercises Dataset
            </a>
            , {credits.author},{" "}
            <a className={link} href="https://creativecommons.org/licenses/by/4.0/">
              CC BY 4.0
            </a>
            . {credits.changes}
          </p>
        </section>

        <section className="mt-10">
          <h2 className={title}>{credits.examplesTitle}</h2>
          <p className={text}>{credits.examples}</p>
        </section>
      </main>
    </div>
  );
}
