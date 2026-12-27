"use client";

import type { ReactNode } from "react";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { useLandingPreferences } from "@/features/landing/hooks/use-landing-preferences";
import { appThemeStyle } from "@/features/landing/lib/app-theme";

type DashboardExperienceProps = {
  children: ReactNode;
  dayPhase: "evening" | "midday" | "morning";
  userEmail: string | null;
};

export function DashboardExperience({ children, dayPhase, userEmail }: DashboardExperienceProps) {
  const { theme } = useLandingPreferences();

  return (
    <div
      className="dashboard-experience relative min-h-screen overflow-x-hidden bg-[var(--landing-bg)] text-[var(--landing-text)]"
      data-day-phase={dayPhase}
      data-theme={theme}
      style={appThemeStyle(theme)}
    >
      <DashboardHeader userEmail={userEmail} />
      {children}
    </div>
  );
}
