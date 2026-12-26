import { useId, type ReactNode } from "react";

/** The Coreflow mark as progress: one loop for each cycle or goal day. */
export function FocusOrbit({
  children,
  className = "focus-orbit",
  contentClassName = "relative px-6 text-center",
  cycles,
  done,
  progress = 0,
  strokeWidth = 7,
}: {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  cycles: number;
  done: number;
  /** 0 to 100 of the running focus period; 0 when none is running. */
  progress?: number;
  strokeWidth?: number;
}) {
  const id = useId();
  const loops = Array.from({ length: cycles }, (_, index) => {
    const angle = -90 + (index * 360) / cycles;
    const radians = (angle * Math.PI) / 180;
    const cx = Number((200 + 24 * Math.cos(radians)).toFixed(2));
    const cy = Number((200 + 24 * Math.sin(radians)).toFixed(2));

    return {
      cx,
      cy,
      rx: 166,
      ry: 138,
      fill: "none",
      strokeLinecap: "round" as const,
      transform: `rotate(${angle + 45} ${cx} ${cy})`,
    };
  });

  return (
    <div className={className}>
      <svg aria-hidden="true" viewBox="0 0 400 400">
        <defs>
          <linearGradient id={`${id}a`}>
            <stop stopColor="var(--orbit-1)" />
            <stop offset=".5" stopColor="var(--orbit-2)" />
            <stop offset="1" stopColor="var(--orbit-3)" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="1" x2="0" y1="0" y2="1">
            <stop stopColor="var(--orbit-3)" />
            <stop offset=".55" stopColor="var(--orbit-2)" />
            <stop offset="1" stopColor="var(--orbit-1)" />
          </linearGradient>
        </defs>
        {loops.map((loop, index) =>
          index < done ? null : (
            <ellipse key={index} {...loop} stroke="var(--orbit-track)" strokeWidth={strokeWidth} />
          ),
        )}
        {loops.map((loop, index) =>
          index < done ? (
            <ellipse key={index} {...loop} stroke={`url(#${id}${index % 2 ? "b" : "a"})`} strokeWidth={strokeWidth} />
          ) : index === done && progress > 0 ? (
            <ellipse
              key={index}
              {...loop}
              pathLength={100}
              stroke="var(--landing-accent)"
              strokeDasharray={`${progress} 100`}
              strokeWidth={strokeWidth + 2.5}
            />
          ) : null,
        )}
      </svg>
      <div className={contentClassName}>{children}</div>
    </div>
  );
}
