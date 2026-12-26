"use client";

import type { CSSProperties, ReactNode } from "react";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { landingThemeStyles } from "@/features/landing/lib/theme-styles";

type DashboardExperienceProps = {
  children: ReactNode;
  dayPhase: "evening" | "midday" | "morning";
  userEmail: string | null;
};

/** Dark palette of the signed-in app, close to the graphite of the mark. */
const graphite = {
  "--landing-accent": "#8996ff",
  "--landing-bg": "#0f1015",
  "--landing-bg-elevated": "#14161d",
  "--landing-surface": "#181a22",
  "--landing-surface-strong": "#232631",
  "--landing-text": "#f5f7fb",
  "--landing-text-muted": "#a7acbd",
};

export function DashboardExperience({ children, dayPhase, userEmail }: DashboardExperienceProps) {
  const { theme } = useLandingPreferences();

  return (
    <div
      className="dashboard-experience relative min-h-screen overflow-x-hidden bg-[var(--landing-bg)] text-[var(--landing-text)]"
      data-day-phase={dayPhase}
      data-theme={theme}
      style={{ ...landingThemeStyles[theme], ...(theme === "dark" ? graphite : {}) } as CSSProperties}
    >
      <DashboardHeader userEmail={userEmail} />
      {children}
    </div>
  );
}
