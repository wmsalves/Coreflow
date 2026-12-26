"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Formats timestamps with the viewer's time zone and the app language.
 * The server does not know either one reliably, so it (and the first client
 * render) shows a placeholder to keep hydration identical.
 */
export function useLocalDate(locale: string) {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (value: string, style: "date" | "dateTime" = "dateTime") => {
    if (!isClient) {
      return "…";
    }

    return new Intl.DateTimeFormat(locale, {
      dateStyle: "short",
      ...(style === "dateTime" ? { timeStyle: "short" } : {}),
    }).format(new Date(value));
  };
}
