"use client";

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let registered = false;

/** Registers plugins once and defines the house easing curves. */
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  registered = true;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  CustomEase.create("mspeed.out", "0.16, 1, 0.3, 1");
  CustomEase.create("mspeed.inOut", "0.76, 0, 0.24, 1");
  gsap.defaults({ ease: "mspeed.out", duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

registerGsap();

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOTION_REDUCED = "(prefers-reduced-motion: reduce)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
