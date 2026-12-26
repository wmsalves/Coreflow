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
  "--orbit-1": "#b08be8",
  "--orbit-2": "#4a6be0",
  "--orbit-3": "#4fbdb8",
  "--area-done": "#86d3cf",
  "--area-train": "#b08ae8",
  "--area-done-text": "#0f1015",
};

/** Light palette of the signed-in app: the cool grey pair of the graphite. */
const paper = {
  "--landing-accent": "#4653d2",
  "--landing-accent-soft": "rgba(70,83,210,0.11)",
  "--landing-accent-strong": "rgba(70,83,210,0.26)",
  "--landing-accent-warm": "rgba(125,79,196,0.1)",
  "--landing-accent-warm-soft": "rgba(125,79,196,0.07)",
  "--landing-accent-warm-strong": "rgba(125,79,196,0.16)",
  "--landing-accent-ember": "rgba(125,79,196,0.08)",
  "--landing-bg": "#eff1f6",
  "--landing-bg-elevated": "#ffffff",
  "--landing-border": "#d3d8e4",
  "--landing-border-strong": "#bfc5d4",
  "--landing-brand-text": "#14161d",
  "--landing-button-primary": "#14161d",
  "--landing-button-primary-text": "#ffffff",
  "--landing-button-secondary": "#dfe3ed",
  "--landing-button-secondary-hover": "#d3d8e4",
  "--landing-button-shadow": "0 6px 16px rgba(20,22,29,0.08)",
  "--landing-button-shadow-hover": "0 10px 22px rgba(20,22,29,0.12)",
  "--landing-logo-frame": "#ffffff",
  "--landing-panel": "#ffffff",
  "--landing-panel-muted": "#ffffff",
  "--landing-shadow": "0 24px 60px rgba(20,22,29,0.12)",
  "--landing-shadow-soft": "0 12px 30px rgba(20,22,29,0.07)",
  "--landing-hover-shadow-soft": "0 16px 40px rgba(20,22,29,0.08)",
  "--landing-surface": "#ffffff",
  "--landing-surface-alt": "#e7eaf2",
  "--landing-surface-strong": "#dfe3ed",
  "--landing-progress-end": "#4653d2",
  "--landing-progress-start": "#14161d",
  "--landing-text": "#14161d",
  "--landing-text-faint": "#5d6374",
  "--landing-text-muted": "#525869",
  "--landing-text-soft": "#2d313d",
  "--status-done-bg": "#d9f0ec",
  "--status-done-text": "#0a7770",
  "--status-next-bg": "#dfe3ed",
  "--status-next-text": "#525869",
  "--track-bg": "#d3d8e4",
  "--orbit-1": "#8d5bd6",
  "--orbit-2": "#3f57d8",
  "--orbit-3": "#1d9a92",
  "--area-done": "#0a7770",
  "--area-train": "#7d4fc4",
  "--area-done-text": "#ffffff",
};

export function DashboardExperience({ children, dayPhase, userEmail }: DashboardExperienceProps) {
  const { theme } = useLandingPreferences();

  return (
    <div
      className="dashboard-experience relative min-h-screen overflow-x-hidden bg-[var(--landing-bg)] text-[var(--landing-text)]"
      data-day-phase={dayPhase}
      data-theme={theme}
      style={{ ...landingThemeStyles[theme], ...(theme === "dark" ? graphite : paper) } as CSSProperties}
    >
      <DashboardHeader userEmail={userEmail} />
      {children}
    </div>
  );
}
