export interface NavItem {
  label: string;
  href: string;
  /** Short line shown beside the item in the full-screen menu. */
  note: string;
}

export const primaryNav: NavItem[] = [
  { label: "Services", href: "/services", note: "Film, coatings, detailing, tint" },
  { label: "Design Studio", href: "/studio", note: "Configure a car in 3D" },
  { label: "Projects", href: "/projects", note: "Recent work from the bay" },
  { label: "About", href: "/about", note: "The standard we work to" },
  { label: "Locations", href: "/locations", note: "San Fernando and Angeles" },
  { label: "Contact", href: "/contact", note: "Request a quotation" },
];
