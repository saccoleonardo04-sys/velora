import { useEffect, useRef, useState } from "react";

/** Counts from one value to the next in about half a second.
 *  When the user asks for less motion the new value appears at once. */
export function useAnimatedNumber(target: number, duration = 460): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  const frame = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = target;
      setValue(target);
      return;
    }
    const from = current.current;
    if (from === target || !Number.isFinite(target)) return;
    const start = performance.now();
    cancelAnimationFrame(frame.current);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (target - from) * eased;
      current.current = next;
      setValue(next);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
      else current.current = target;
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [target, duration]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return value;
}
