import { site } from "./site";

export interface Branch {
  slug: string;
  name: string;
  city: string;
  /** Address lines exactly as far as the business publishes them. */
  address: string[];
  phone: { display: string; e164: string };
  facebook: string;
  messenger: string;
  /** Search queries, not pins: MSpeed has not published map coordinates. */
  googleMapsUrl: string;
  wazeUrl: string;
  /** The name MSpeed tells customers to search for in Waze. */
  wazeSearchName: string;
  intro: string;
}

const mapsSearch = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const wazeSearch = (query: string) => `https://waze.com/ul?q=${encodeURIComponent(query)}&navigate=yes`;

export const branches: Branch[] = [
  {
    slug: "san-fernando",
    name: "MSpeed San Fernando",
    city: "City of San Fernando",
    address: ["Lazatin Boulevard, Dolores", "City of San Fernando, Pampanga"],
    phone: site.phone,
    facebook: "https://www.facebook.com/mspeedph/",
    messenger: "https://m.me/mspeedph",
    googleMapsUrl: mapsSearch("M Speed, Lazatin Boulevard, Dolores, San Fernando, Pampanga"),
    wazeUrl: wazeSearch("M Speed San Fernando Pampanga"),
    wazeSearchName: "M Speed",
    intro:
      "The main studio, on Lazatin Boulevard in Dolores, City of San Fernando.",
  },
  {
    slug: "angeles",
    name: "MSpeed Angeles",
    city: "Angeles City",
    address: ["McArthur Highway, Pulungbulu", "Angeles City, Pampanga"],
    phone: site.phone,
    facebook: "https://www.facebook.com/mspeedph2/",
    messenger: "https://m.me/mspeedph2",
    googleMapsUrl: mapsSearch("M Speed Angeles Branch, McArthur Highway, Pulungbulu, Angeles City"),
    wazeUrl: wazeSearch("M Speed Angeles Branch"),
    wazeSearchName: "M Speed Angeles Branch",
    intro:
      "The Angeles branch, on McArthur Highway in Pulungbulu, Angeles City.",
  },
];

export const getBranch = (slug: string) => branches.find((branch) => branch.slug === slug);
