import { useId, type ReactNode } from "react";

/** The Coreflow mark as a timer: one loop for each Pomodoro cycle. */
export function FocusOrbit({
  children,
  cycles,
  done,
  progress,
}: {
  children: ReactNode;
  cycles: number;
  done: number;
  /** 0 to 100 of the running focus period; 0 when none is running. */
  progress: number;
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
    <div className="focus-orbit">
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
            <ellipse key={index} {...loop} stroke="var(--orbit-track)" strokeWidth={7} />
          ),
        )}
        {loops.map((loop, index) =>
          index < done ? (
            <ellipse key={index} {...loop} stroke={`url(#${id}${index % 2 ? "b" : "a"})`} strokeWidth={7} />
          ) : index === done && progress > 0 ? (
            <ellipse
              key={index}
              {...loop}
              pathLength={100}
              stroke="var(--landing-accent)"
              strokeDasharray={`${progress} 100`}
              strokeWidth={9.5}
            />
          ) : null,
        )}
      </svg>
      <div className="relative px-6 text-center">{children}</div>
    </div>
  );
}
