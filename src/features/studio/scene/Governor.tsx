"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { useStudio, type Quality } from "../store/studio-store";

const STEP_DOWN: Record<Quality, Quality | null> = { high: "medium", medium: "low", low: null };

/**
 * Watches frame times while the scene is actually moving and steps the render
 * quality down if the device cannot keep up. It never steps back up, so the
 * picture does not flicker between settings.
 */
export function Governor() {
  const average = useRef(1 / 60);
  const slow = useRef(0);
  const cooldown = useRef(0);

  useFrame((_, delta) => {
    // Long gaps are idle time between on-demand frames, not slow frames.
    if (delta > 0.12) return;
    average.current += (delta - average.current) * 0.1;
    cooldown.current = Math.max(0, cooldown.current - delta);
    slow.current = average.current > 1 / 27 ? slow.current + 1 : 0;
    if (slow.current > 50 && cooldown.current === 0) {
      const next = STEP_DOWN[useStudio.getState().quality];
      if (next) useStudio.getState().setQuality(next);
      slow.current = 0;
      cooldown.current = 4;
      average.current = 1 / 60;
    }
  });

  return null;
}
