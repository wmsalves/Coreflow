"use client";

import { useEffect, useRef, useState } from "react";

/** The outline of the next set. It slides there when a set is marked. */
export function SetMarker({ index }: { index: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ height: number; width: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const grid = ref.current?.parentElement;
    const target = grid?.children[index] as HTMLElement | undefined;

    if (!grid || !target) {
      return;
    }

    // Also called once on observe, which places the marker.
    const observer = new ResizeObserver(() =>
      setBox({ height: target.offsetHeight, width: target.offsetWidth, x: target.offsetLeft, y: target.offsetTop }),
    );
    observer.observe(grid);
    observer.observe(target);

    return () => observer.disconnect();
  }, [index]);

  return (
    <span
      aria-hidden="true"
      className="set-marker pointer-events-none absolute left-0 top-0 rounded-2xl shadow-[inset_0_0_0_2px_var(--landing-accent)]"
      ref={ref}
      style={box ? { height: box.height, translate: `${box.x}px ${box.y}px`, width: box.width } : { opacity: 0 }}
    />
  );
}
