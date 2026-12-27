import { useEffect, useId, useRef, type ReactNode } from "react";

/** The Coreflow mark as progress: one loop for each cycle or goal day. */
export function FocusOrbit({
  children,
  className = "focus-orbit",
  contentClassName = "relative px-6 text-center",
  cycles,
  done,
  progress,
  emptying,
  paused = false,
  fadeDone = false,
  savedDone,
  strokeWidth = 7,
}: {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  cycles: number;
  done: number;
  /** 0 to 100 of the period that fills the next loop. Give it to get a moving arc. */
  progress?: number;
  /** 0 to 100 left of a break, shown in green on the last done loop. */
  emptying?: number;
  paused?: boolean;
  /** Done loops fade in instead of drawing, because an arc has already filled them. */
  fadeDone?: boolean;
  /** Saved value of `done`. When given, the orbit turns once as the last loop is saved. */
  savedDone?: number;
  strokeWidth?: number;
}) {
  const id = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const previousSaved = useRef(savedDone);

  useEffect(() => {
    const before = previousSaved.current;
    previousSaved.current = savedDone;

    if (before === undefined || savedDone === undefined || before >= cycles || savedDone < cycles) {
      return;
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svgRef.current?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
        duration: 1300,
        easing: "cubic-bezier(.5,0,.1,1)",
      });
    }
  }, [cycles, savedDone]);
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
      <svg aria-hidden="true" data-fade={fadeDone || undefined} ref={svgRef} viewBox="0 0 400 400">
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
        {loops.map((loop, index) => (
          <ellipse key={index} {...loop} stroke="var(--orbit-track)" strokeWidth={strokeWidth} />
        ))}
        {/* Always in the page, so that a loop can draw itself when it is done. */}
        {loops.map((loop, index) => (
          <ellipse
            key={index}
            {...loop}
            className="orbit-loop"
            data-done={index < done}
            pathLength={100}
            stroke={`url(#${id}${index % 2 ? "b" : "a"})`}
            strokeWidth={strokeWidth}
          />
        ))}
        {progress === undefined ? null : (
          <g className="orbit-timer" data-paused={paused}>
            {loops.map((loop, index) => {
              const state = index < done ? "closed" : index === done && progress > 0 ? "active" : "idle";

              return (
                <ellipse
                  key={index}
                  {...loop}
                  className="orbit-arc"
                  data-state={state}
                  pathLength={100}
                  stroke="var(--landing-accent)"
                  strokeWidth={strokeWidth + 2.5}
                  style={{ strokeDasharray: `${state === "closed" ? 100 : state === "active" ? progress : 0} 100` }}
                />
              );
            })}
            {loops.map((loop, index) => {
              const active = index === done - 1 && emptying !== undefined;

              return (
                <ellipse
                  key={index}
                  {...loop}
                  className="orbit-break"
                  data-state={active ? "active" : "idle"}
                  pathLength={100}
                  stroke="var(--area-done)"
                  strokeWidth={strokeWidth + 2.5}
                  style={{ strokeDasharray: `${active ? emptying : 100} 100` }}
                />
              );
            })}
          </g>
        )}
      </svg>
      <div className={contentClassName}>{children}</div>
    </div>
  );
}
