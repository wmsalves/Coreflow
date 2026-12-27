"use client";

import { LandingFooter } from "@/features/landing/components/landing-footer";
import { LandingHeader } from "@/features/landing/components/landing-header";
import { FaqSection } from "@/features/landing/components/sections/faq-section";
import { FinalCtaSection } from "@/features/landing/components/sections/final-cta-section";
import { FocusSection } from "@/features/landing/components/sections/focus-section";
import { HabitsSection } from "@/features/landing/components/sections/habits-section";
import { HeroSection } from "@/features/landing/components/sections/hero-section";
import { TrainingSection } from "@/features/landing/components/sections/training-section";
import { landingCopy } from "@/features/landing/content/landing-copy";
import { useLandingHeaderScroll } from "@/features/landing/hooks/use-landing-header-scroll";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { appThemeStyle } from "@/features/landing/lib/app-theme";

export function LandingPage({ userEmail }: { userEmail: string | null }) {
  const { locale, setLocale, setTheme, theme } = useLandingPreferences();
  const isScrolled = useLandingHeaderScroll();
  const copy = landingCopy[locale];
  const signedIn = Boolean(userEmail);

  return (
    <div
      className="app-theme min-h-screen overflow-x-clip bg-(--landing-bg) pt-20 text-(--landing-text) lg:pt-24"
      data-theme={theme}
      style={appThemeStyle(theme)}
    >
      <LandingHeader
        controls={copy.controls}
        copy={copy.header}
        locale={locale}
        onLocaleChange={setLocale}
        onThemeChange={setTheme}
        scrolled={isScrolled}
        theme={theme}
        userEmail={userEmail}
      />
      <main>
        <HeroSection copy={copy} signedIn={signedIn} />
        <HabitsSection copy={copy} />
        <FocusSection copy={copy} />
        <TrainingSection copy={copy} />
        <FaqSection copy={copy} />
        <FinalCtaSection copy={copy} signedIn={signedIn} />
      </main>
      <LandingFooter copy={copy} signedIn={signedIn} />
    </div>
  );
}
