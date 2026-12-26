import { AppShell } from "@/features/dashboard/components/app-shell";
import { TimeZoneSync } from "@/features/dashboard/components/time-zone-sync";
import { requireUser } from "@/lib/auth";
import { getTimeZone } from "@/lib/time-zone";

function getDayPhase(now: Date, timeZone: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      hour12: false,
      timeZone,
    }).format(now),
  );

  if (hour >= 5 && hour < 12) {
    return "morning" as const;
  }

  if (hour >= 12 && hour < 18) {
    return "midday" as const;
  }

  return "evening" as const;
}

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();
  const timeZone = await getTimeZone();
  const dayPhase = getDayPhase(new Date(), timeZone);

  return (
    <AppShell dayPhase={dayPhase} userEmail={user.email ?? null}>
      <TimeZoneSync serverTimeZone={timeZone} />
      {children}
    </AppShell>
  );
}
