import type { StaticImageData } from "next/image";
import type { ServiceSlug } from "./services";

import detailSplitter from "@/assets/images/brand/studio-detail-splitter.jpg";
import lineupTall from "@/assets/images/brand/studio-lineup-tall.jpg";
import lineupWide from "@/assets/images/brand/studio-lineup-wide.jpg";
import grapheneProject from "@/assets/images/projects/instagram-12.jpg";
import coverageBumper from "@/assets/images/studio/coverage-bumper.jpg";
import coverageFinal from "@/assets/images/studio/coverage-final.jpg";
import coverageFullBody from "@/assets/images/studio/coverage-full-body.jpg";
import coverageFullFront from "@/assets/images/studio/coverage-full-front.jpg";
import coverageTop from "@/assets/images/studio/coverage-top.jpg";
import coverageTrack from "@/assets/images/studio/coverage-track.jpg";
import filmGloss from "@/assets/images/studio/film-clear-gloss.jpg";
import filmMatte from "@/assets/images/studio/film-clear-matte.jpg";
import finishGloss from "@/assets/images/studio/finish-gloss.jpg";
import finishMatte from "@/assets/images/studio/finish-matte.jpg";
import finishMetallic from "@/assets/images/studio/finish-metallic.jpg";
import finishPearl from "@/assets/images/studio/finish-pearl.jpg";
import finishSatin from "@/assets/images/studio/finish-satin.jpg";
import paintBlack from "@/assets/images/studio/paint-piano-black.jpg";
import paintRed from "@/assets/images/studio/paint-racing-red.jpg";
import paintSilver from "@/assets/images/studio/paint-liquid-silver.jpg";
import paintWhite from "@/assets/images/studio/paint-pearl-white.jpg";
import studioBay from "@/assets/images/studio/studio-bay.jpg";
import studioBayRear from "@/assets/images/studio/studio-bay-rear.jpg";
import studioProfile from "@/assets/images/studio/studio-profile.jpg";
import tint35 from "@/assets/images/studio/tint-35.jpg";
import tint5 from "@/assets/images/studio/tint-5.jpg";
import tintClear from "@/assets/images/studio/tint-clear.jpg";
import wrapContrast from "@/assets/images/studio/wrap-contrast.jpg";

/**
 * Every picture on the site, with where it came from.
 *
 * There are two kinds, and they are never mixed up in a caption:
 *  - photographs published by MSpeed on its own pages;
 *  - renders produced by this site's Design Studio (scripts/render-stills.mjs),
 *    which show a concept car, not a customer's vehicle.
 */
export interface Picture {
  src: StaticImageData;
  alt: string;
  /** Shown next to the picture. */
  credit: string;
  /** CSS object-position for cropped layouts. */
  focus?: string;
}

export const PHOTO_CREDIT = "Photograph: MSpeed";
export const RENDER_CREDIT = "Design Studio render";

const render = (src: StaticImageData, alt: string): Picture => ({ src, alt, credit: RENDER_CREDIT });

export const brandMedia = {
  hero: {
    src: lineupWide,
    alt: "Sports cars parked side by side inside the MSpeed studio",
    credit: PHOTO_CREDIT,
    focus: "60% 50%",
  },
  lineup: {
    src: lineupTall,
    alt: "A blue and an orange sports car inside the MSpeed studio",
    credit: PHOTO_CREDIT,
    focus: "50% 60%",
  },
  detail: {
    src: detailSplitter,
    alt: "Close view of a silver front bumper and lower grille",
    credit: PHOTO_CREDIT,
    focus: "40% 40%",
  },
} satisfies Record<string, Picture>;

export const studioMedia = {
  bay: render(studioBay, "Royal blue concept coupé in a virtual detailing bay with a hexagonal light ceiling"),
  bayRear: render(studioBayRear, "Rear three-quarter view of the royal blue concept coupé"),
  profile: render(studioProfile, "Side profile of the royal blue concept coupé"),
  finishGloss: render(finishGloss, "Hood of the concept car in gloss royal blue"),
  finishMetallic: render(finishMetallic, "Hood of the concept car in metallic royal blue"),
  finishPearl: render(finishPearl, "Hood of the concept car in pearlescent royal blue"),
  finishSatin: render(finishSatin, "Hood of the concept car in satin royal blue"),
  finishMatte: render(finishMatte, "Hood of the concept car in matte royal blue"),
  paintWhite: render(paintWhite, "Concept car in pearl white"),
  paintSilver: render(paintSilver, "Concept car in liquid silver"),
  paintBlack: render(paintBlack, "Concept car in piano black"),
  paintRed: render(paintRed, "Concept car in racing red"),
  coverageBumper: render(coverageBumper, "Coverage map: film on the front bumper and mirrors"),
  coverageFullFront: render(coverageFullFront, "Coverage map: film on the bumper, hood, fenders and mirrors"),
  coverageTrack: render(coverageTrack, "Coverage map: full front plus rocker panels and pillars"),
  coverageFullBody: render(coverageFullBody, "Coverage map: film on every painted panel"),
  coverageFinal: render(coverageFinal, "The same car as it looks with clear film fitted: the colour is unchanged"),
  coverageTop: render(coverageTop, "Coverage map seen from above"),
  filmGloss: render(filmGloss, "Black concept car under clear gloss film"),
  filmMatte: render(filmMatte, "The same black car under clear matte film, now satin"),
  tintClear: render(tintClear, "Side view of a white concept car with clear glass"),
  tint35: render(tint35, "The same car with a 35 percent tint"),
  tint5: render(tint5, "The same car with a 5 percent tint"),
  wrap: render(wrapContrast, "White concept car with a carbon-fibre roof and twin blue stripes"),
} satisfies Record<string, Picture>;

/** One picture per service, for index pages and page heroes. */
export const serviceMedia: Record<ServiceSlug, Picture> = {
  "paint-protection-film": studioMedia.coverageFullFront,
  "nano-ceramic-coating": brandMedia.lineup,
  "graphene-coating": {
    src: grapheneProject,
    alt: "Silver Toyota Land Cruiser Prado in the MSpeed bay",
    credit: "Photograph: MSpeed, graphene coating project",
    focus: "55% 45%",
  },
  "professional-detailing": brandMedia.detail,
  "premium-car-wash": brandMedia.hero,
  "ceramic-window-tint": studioMedia.tint35,
};
