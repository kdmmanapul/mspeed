/**
 * Service catalogue.
 *
 * Product lines and facility names are quoted from MSpeed's own posts. General
 * explanations describe how each category of product works and deliberately
 * avoid durations, hardness ratings, prices and warranty terms: those must come
 * from MSpeed directly (see docs/CONTENT-SOURCES.md).
 */

export type ServiceSlug =
  | "paint-protection-film"
  | "nano-ceramic-coating"
  | "graphene-coating"
  | "professional-detailing"
  | "premium-car-wash"
  | "ceramic-window-tint";

export interface ServiceFact {
  label: string;
  value: string;
}

export interface ServiceStep {
  title: string;
  detail: string;
}

export interface ServiceQuestion {
  question: string;
  answer: string;
}

export interface Service {
  slug: ServiceSlug;
  index: string;
  name: string;
  shortName: string;
  /** One-line positioning used in lists and hero bands. */
  tagline: string;
  summary: string;
  body: string[];
  facts: ServiceFact[];
  steps: ServiceStep[];
  questions: ServiceQuestion[];
  /** Whether the 3D studio can preview this service. */
  studio?: { label: string; note: string };
  seo: { title: string; description: string };
}

export const services: Service[] = [
  {
    slug: "paint-protection-film",
    index: "01",
    name: "Paint Protection Film",
    shortName: "PPF",
    tagline: "The layer that takes the hit.",
    summary:
      "A clear, self-healing film fitted over the paint, so stone chips, scuffs and road rash land on the film instead of the finish.",
    body: [
      "Paint protection film is the most physical form of protection a car can wear. It sits on top of the paint as a sacrificial layer: optically clear, flexible, and able to recover from light marks.",
      "MSpeed installs Avery Dennison Xtreme, Ultima and Ultima Plus films alongside its own M Speed 8.5 mil and 10 mil Polycarbonate Hybrid PPF. Coverage is planned panel by panel, from the high-impact front end to the entire body.",
    ],
    facts: [
      { label: "Film lines", value: "Avery Dennison Xtreme, Ultima, Ultima Plus" },
      { label: "House film", value: "M Speed 8.5 mil and 10 mil Polycarbonate Hybrid PPF" },
      { label: "Installers", value: "Avery Dennison approved installers" },
      { label: "Coverage", value: "By panel, front end, or full body" },
    ],
    steps: [
      { title: "Assess", detail: "The paint is inspected under studio lighting and the coverage is agreed panel by panel." },
      { title: "Prepare", detail: "The surface is washed and decontaminated so nothing is trapped beneath the film." },
      { title: "Fit", detail: "Each piece is positioned, squeegeed and worked around edges, badges and body lines." },
      { title: "Inspect", detail: "Edges, corners and seams are checked under light before the car is released." },
    ],
    questions: [
      {
        question: "Will the film change how my paint looks?",
        answer:
          "Clear film is made to be optically transparent, so the colour underneath stays the colour you chose. Ask the studio to show you a finished panel in person before you decide.",
      },
      {
        question: "Which panels should I cover?",
        answer:
          "The front bumper, hood, fenders and mirrors meet the most debris, which is why front-end coverage is the usual starting point. Full-body coverage protects every painted panel.",
      },
      {
        question: "What is the warranty?",
        answer:
          "Warranty terms differ between film lines. MSpeed will confirm the terms for the film you choose when you request a quotation.",
      },
    ],
    studio: {
      label: "Preview coverage in 3D",
      note: "Select panels, compare front-end and full-body coverage, and send the result with your quotation request.",
    },
    seo: {
      title: "Paint Protection Film (PPF) in Pampanga",
      description:
        "Self-healing paint protection film in San Fernando and Angeles, Pampanga. Avery Dennison Xtreme, Ultima and Ultima Plus, plus M Speed Polycarbonate Hybrid PPF.",
    },
  },
  {
    slug: "nano-ceramic-coating",
    index: "02",
    name: "Premium Nano Ceramic Coating",
    shortName: "Ceramic Coating",
    tagline: "Depth you can see from across the lot.",
    summary:
      "A hard, hydrophobic layer bonded to corrected paint: deeper gloss, easier washing, and a surface that sheds water.",
    body: [
      "A ceramic coating is only as good as the paint beneath it, so the work starts long before the bottle is opened. The paint is decontaminated and corrected first; the coating then locks that finish in.",
      "MSpeed prepares and applies its premium nano ceramic coating in a dedicated dust-free coating room, under lighting that shows every pass.",
    ],
    facts: [
      { label: "Applied in", value: "Dust-free coating room" },
      { label: "Before coating", value: "Decontamination and paint correction" },
      { label: "Finish", value: "Deep gloss, hydrophobic surface" },
      { label: "Aftercare", value: "Ask the team for washing guidance" },
    ],
    steps: [
      { title: "Decontaminate", detail: "Bonded contamination is removed so the paint is clean down to the clear coat." },
      { title: "Correct", detail: "Swirls and haze are polished out. What the coating seals in is what you will see." },
      { title: "Coat", detail: "The coating is applied in controlled layers, panel by panel, in the coating room." },
      { title: "Cure", detail: "The car rests while the coating sets, then it is inspected under light before release." },
    ],
    questions: [
      {
        question: "Is a coating the same as PPF?",
        answer:
          "No. A coating adds gloss, chemical resistance and water repellency, but it is very thin. Film is what absorbs stone chips. Many owners combine the two.",
      },
      {
        question: "How long does it last?",
        answer:
          "Longevity depends on the product, how the car is used and how it is washed. MSpeed will tell you what to expect for your car and how to look after it.",
      },
      {
        question: "Does my car need paint correction first?",
        answer:
          "Almost always, including new cars. Correction is assessed in person because it depends on the condition of your paint.",
      },
    ],
    seo: {
      title: "Premium Nano Ceramic Coating in Pampanga",
      description:
        "Premium nano ceramic coating in San Fernando and Angeles, Pampanga: decontamination, paint correction and coating applied in a dust-free coating room.",
    },
  },
  {
    slug: "graphene-coating",
    index: "03",
    name: "Graphene Coating",
    shortName: "Graphene",
    tagline: "The next chemistry in gloss.",
    summary:
      "A graphene-infused coating for owners who want a slicker, glossier surface with strong water repellency and resistance to heat and UV.",
    body: [
      "Graphene coatings build on ceramic chemistry. The aim is the same, a hard, glossy, easy-to-clean layer over corrected paint, with added emphasis on slickness, water behaviour and resistance to heat and UV.",
      "MSpeed's graphene service uses Merck Durazane graphene coating, applied over properly prepared paint.",
    ],
    facts: [
      { label: "Coating", value: "Merck Durazane graphene coating" },
      { label: "Surface", value: "High gloss, strong water repellency" },
      { label: "Resists", value: "Heat and UV exposure" },
      { label: "Preparation", value: "Decontamination and paint correction" },
    ],
    steps: [
      { title: "Decontaminate", detail: "The paint is stripped of bonded contamination and old protection." },
      { title: "Correct", detail: "Defects are polished out so the coating sits on a clean, level surface." },
      { title: "Coat", detail: "The graphene coating is applied and levelled panel by panel." },
      { title: "Cure", detail: "The coating is left to set before the car is inspected and released." },
    ],
    questions: [
      {
        question: "Ceramic or graphene?",
        answer:
          "Both protect corrected paint with a hard, hydrophobic layer. The right choice depends on how the car is used and the finish you prefer. MSpeed can walk you through the difference in person.",
      },
      {
        question: "Can graphene go over PPF?",
        answer:
          "Coatings are commonly applied over film to make it easier to clean. Confirm compatibility for your chosen film with the studio.",
      },
    ],
    seo: {
      title: "Graphene Coating in Pampanga",
      description:
        "Graphene coating in San Fernando and Angeles, Pampanga, using Merck Durazane graphene coating over decontaminated and corrected paint.",
    },
  },
  {
    slug: "professional-detailing",
    index: "04",
    name: "Professional Detailing",
    shortName: "Detailing",
    tagline: "Reset the car, inside and out.",
    summary:
      "Exterior, interior or complete detailing for cars that need more than a wash: the reset before protection, or simply a return to form.",
    body: [
      "Detailing is the patient work: the paint brought back to clarity, the cabin cleaned into its corners, the parts of a car a wash never reaches.",
      "It is scoped to what your car needs. Exterior, interior, or both, assessed in person so you only pay for the work that makes a difference.",
    ],
    facts: [
      { label: "Scope", value: "Exterior, interior or complete" },
      { label: "Assessed", value: "In person, before work begins" },
      { label: "Pairs with", value: "Coatings and paint protection film" },
      { label: "Carried out by", value: "MSpeed professional detailers" },
    ],
    steps: [
      { title: "Inspect", detail: "The car is checked with you so the scope is clear before anything starts." },
      { title: "Clean", detail: "Exterior and interior surfaces are cleaned with products suited to each material." },
      { title: "Refine", detail: "Paint, glass and trim are brought back to a clean, even finish." },
      { title: "Present", detail: "A final inspection under light, then the handover." },
    ],
    questions: [
      {
        question: "How is detailing different from a car wash?",
        answer:
          "A wash removes loose dirt. Detailing restores: it deals with what has bonded to, dulled or worked its way into the surfaces of the car.",
      },
      {
        question: "How long will you need my car?",
        answer:
          "It depends on the scope and the condition of the car. MSpeed will give you a timeframe when it is assessed.",
      },
    ],
    seo: {
      title: "Professional Car Detailing in Pampanga",
      description:
        "Professional exterior, interior and complete car detailing in San Fernando and Angeles, Pampanga.",
    },
  },
  {
    slug: "premium-car-wash",
    index: "05",
    name: "Premium Car Wash",
    shortName: "Car Wash",
    tagline: "The foundation of every finish.",
    summary:
      "The regular care that keeps a protected car looking the way it left the bay.",
    body: [
      "Most paint damage happens during washing. A careful wash is the simplest protection there is, and the best way to keep film and coatings performing.",
      "MSpeed's premium car wash is the everyday way into the studio: a properly clean car, from the people who look after the finish.",
    ],
    facts: [
      { label: "Best for", value: "Regular upkeep" },
      { label: "Suited to", value: "Coated and film-protected cars" },
      { label: "Where", value: "Confirm availability with your branch" },
      { label: "Booking", value: "Message or call the branch" },
    ],
    steps: [
      { title: "Rinse", detail: "Loose dirt is removed before anything touches the paint." },
      { title: "Wash", detail: "The body, wheels and arches are cleaned." },
      { title: "Dry", detail: "The car is dried to avoid water spotting." },
      { title: "Finish", detail: "Glass, tyres and interior touch points are tidied." },
    ],
    questions: [
      {
        question: "Is it safe for ceramic coatings and PPF?",
        answer:
          "Yes. Regular washing is part of looking after both. Tell the team what protection your car has when you arrive.",
      },
    ],
    seo: {
      title: "Premium Car Wash in Pampanga",
      description: "Premium car wash in San Fernando and Angeles, Pampanga, from the detailing team at MSpeed.",
    },
  },
  {
    slug: "ceramic-window-tint",
    index: "06",
    name: "Ceramic Window Tint",
    shortName: "Ceramic Tint",
    tagline: "A cooler cabin, a cleaner line.",
    summary:
      "Ceramic window film that cuts heat and glare while keeping the view out clear.",
    body: [
      "Ceramic tint uses non-metallic ceramic particles to block infrared heat and ultraviolet light. Because there is no metal in the film, it does not interfere with phone, GPS or toll-tag signals.",
      "Shade is a choice of comfort, privacy and style. The studio will help you choose a combination that suits how you drive.",
    ],
    facts: [
      { label: "Film type", value: "Ceramic, non-metallic" },
      { label: "Reduces", value: "Heat, glare and UV exposure" },
      { label: "Signals", value: "No interference with phone or GPS" },
      { label: "Shades", value: "Chosen per window" },
    ],
    steps: [
      { title: "Choose", detail: "Shades are selected for the windshield, front, rear and back glass." },
      { title: "Prepare", detail: "The glass is cleaned thoroughly, inside and out." },
      { title: "Install", detail: "Film is cut to each window, fitted and squeegeed out." },
      { title: "Cure", detail: "The film needs time to dry fully. You will be told when the windows can be lowered." },
    ],
    questions: [
      {
        question: "How dark should I go?",
        answer:
          "Darker film gives more privacy, lighter film keeps night visibility. With ceramic film you do not need a dark shade to reject heat. Try the shades on a car in the Design Studio.",
      },
      {
        question: "Which brand of film do you use?",
        answer: "Ask the studio for the film line, shade options and warranty currently offered.",
      },
    ],
    studio: {
      label: "Try tint shades in 3D",
      note: "Compare shades on the windshield, front and rear glass before you visit.",
    },
    seo: {
      title: "Ceramic Window Tint in Pampanga",
      description:
        "Ceramic window tint in San Fernando and Angeles, Pampanga: heat and glare reduction without signal interference.",
    },
  },
];

export const getService = (slug: string) => services.find((service) => service.slug === slug);
