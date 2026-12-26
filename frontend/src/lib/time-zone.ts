import { cookies } from "next/headers";

import { DEFAULT_TIME_ZONE, isTimeZone, TIME_ZONE_COOKIE } from "@/lib/date";

/** The visitor's time zone, as reported by the browser. */
export async function getTimeZone() {
  const value = (await cookies()).get(TIME_ZONE_COOKIE)?.value;
  return value && isTimeZone(value) ? value : DEFAULT_TIME_ZONE;
}
