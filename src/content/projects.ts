import type { StaticImageData } from "next/image";
import type { ServiceSlug } from "./services";

import p01 from "@/assets/images/projects/instagram-01.jpg";
import p02 from "@/assets/images/projects/instagram-02.jpg";
import p03 from "@/assets/images/projects/instagram-03.jpg";
import p04 from "@/assets/images/projects/instagram-04.jpg";
import p05 from "@/assets/images/projects/instagram-05.jpg";
import p06 from "@/assets/images/projects/instagram-06.jpg";
import p07 from "@/assets/images/projects/instagram-07.jpg";
import p08 from "@/assets/images/projects/instagram-08.jpg";
import p09 from "@/assets/images/projects/instagram-09.jpg";
import p10 from "@/assets/images/projects/instagram-10.jpg";
import p11 from "@/assets/images/projects/instagram-11.jpg";
import p12 from "@/assets/images/projects/instagram-12.jpg";

/**
 * Project log.
 *
 * Every entry is a post published by MSpeed on Instagram (@mspeedph). Vehicle
 * and product names follow the captions. Images are the public post previews
 * (640 px); replace them with the original photographs when the studio
 * supplies them. Add `before`/`after` to an entry to enable the comparison
 * slider: it only renders when both are present.
 */
export interface Project {
  id: string;
  vehicle: string;
  service: ServiceSlug;
  /** Product named in the caption. */
  product: string;
  /** ISO date of the post. */
  date: string;
  image: StaticImageData;
  /** Focal point for cropped layouts, as CSS object-position. */
  focus: string;
  sourceUrl: string;
  note?: string;
  before?: StaticImageData;
  after?: StaticImageData;
}

export const projects: Project[] = [
  {
    id: "tesla-model-y-l-xtreme",
    vehicle: "Tesla Model Y L",
    service: "paint-protection-film",
    product: "Avery Dennison Xtreme PPF",
    date: "2026-12-16",
    image: p01,
    focus: "50% 40%",
    sourceUrl: "https://www.instagram.com/mspeedph/reel/DhB7fDPPSNg/",
  },
  {
    id: "tesla-model-y-xtreme",
    vehicle: "Tesla Model Y",
    service: "paint-protection-film",
    product: "Avery Dennison Xtreme PPF",
    date: "2026-12-15",
    image: p02,
    focus: "50% 50%",
    sourceUrl: "https://www.instagram.com/mspeedph/reel/DhABj1LvgAx/",
  },
  {
    id: "toyota-veloz-hybrid-ppf",
    vehicle: "Toyota Veloz",
    service: "paint-protection-film",
    product: "M Speed 8.5 mil Polycarbonate Hybrid PPF",
    date: "2026-12-14",
    image: p03,
    focus: "50% 35%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/Dg7IoYaEX3l/",
  },
  {
    id: "gwm-haval-h9-hybrid-ppf",
    vehicle: "GWM Haval H9",
    service: "paint-protection-film",
    product: "M Speed 10 mil Polycarbonate Hybrid PPF",
    date: "2026-12-11",
    image: p04,
    focus: "50% 50%",
    sourceUrl: "https://www.instagram.com/mspeedph/reel/Dgzy3lbxilR/",
  },
  {
    id: "three-teslas-xtreme",
    vehicle: "Three Teslas",
    service: "paint-protection-film",
    product: "Avery Dennison Xtreme PPF",
    date: "2026-12-09",
    image: p05,
    focus: "40% 45%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/DgwCjt7iPoD/",
    note: "Three cars, one level of protection.",
  },
  {
    id: "changan-nevo-hunter-k50",
    vehicle: "Changan Nevo Hunter K50",
    service: "paint-protection-film",
    product: "10 mil Polycarbonate Hybrid PPF",
    date: "2026-12-08",
    image: p06,
    focus: "45% 50%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/DgtnzqGlthv/",
  },
  {
    id: "toyota-hilux-hybrid-ppf",
    vehicle: "Toyota Hilux",
    service: "paint-protection-film",
    product: "M Speed 10 mil PPF",
    date: "2026-12-07",
    image: p07,
    focus: "50% 50%",
    sourceUrl: "https://www.instagram.com/mspeedph/reel/Dgo90iohr_0/",
  },
  {
    id: "deepal-s05-ultima",
    vehicle: "Deepal S05",
    service: "paint-protection-film",
    product: "Avery Dennison Ultima PPF",
    date: "2026-11-30",
    image: p08,
    focus: "45% 45%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/DgXTFwaj1t1/",
  },
  {
    id: "byd-sealion-7-ultima-plus",
    vehicle: "BYD Sealion 7",
    service: "paint-protection-film",
    product: "Avery Dennison Ultima Plus PPF",
    date: "2026-11-24",
    image: p09,
    focus: "50% 30%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/DgJtvB9DzgV/",
  },
  {
    id: "suzuki-jimny-hybrid-ppf",
    vehicle: "Suzuki Jimny",
    service: "paint-protection-film",
    product: "M Speed 8.5 mil Polycarbonate Hybrid PPF",
    date: "2026-11-23",
    image: p10,
    focus: "50% 50%",
    sourceUrl: "https://www.instagram.com/mspeedph/reel/DgHOstSPXy4/",
  },
  {
    id: "toyota-land-cruiser-hybrid-ppf",
    vehicle: "Toyota Land Cruiser",
    service: "paint-protection-film",
    product: "M Speed 8.5 mil Polycarbonate Hybrid PPF",
    date: "2026-11-23",
    image: p11,
    focus: "50% 50%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/DgG_jSxD_I9/",
  },
  {
    // The caption names the coating but not the car; the model is read from the plate surround in the photograph.
    id: "graphene-coating-durazane",
    vehicle: "Toyota Land Cruiser Prado",
    service: "graphene-coating",
    product: "Merck Durazane graphene coating",
    date: "2026-11-22",
    image: p12,
    focus: "55% 45%",
    sourceUrl: "https://www.instagram.com/mspeedph/p/DgEQNeDFq3j/",
  },
];

export const featuredProjects = ["three-teslas-xtreme", "changan-nevo-hunter-k50", "byd-sealion-7-ultima-plus", "deepal-s05-ultima", "toyota-veloz-hybrid-ppf", "graphene-coating-durazane"]
  .map((id) => projects.find((project) => project.id === id))
  .filter((project): project is Project => Boolean(project));
