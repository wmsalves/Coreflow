"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { TIME_ZONE_COOKIE } from "@/lib/date";

/** Tells the server which time zone to use for "today". */
export function TimeZoneSync({ serverTimeZone }: { serverTimeZone: string }) {
  const router = useRouter();

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (!timeZone || timeZone === serverTimeZone) {
      return;
    }

    document.cookie = `${TIME_ZONE_COOKIE}=${timeZone}; path=/; max-age=31536000; samesite=lax`;

    // Without cookies the server would never change, so do not refresh.
    if (document.cookie.includes(`${TIME_ZONE_COOKIE}=${timeZone}`)) {
      router.refresh();
    }
  }, [router, serverTimeZone]);

  return null;
}
