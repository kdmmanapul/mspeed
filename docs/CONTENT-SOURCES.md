# Content sources

This file records where each fact on the website came from, what was written for the site, and what the owner of MSpeed still needs to confirm. Research was done in December 2026 using only pages MSpeed publishes itself.

The rule followed throughout: if MSpeed has not published it, the site does not state it. There are no testimonials, customer counts, awards, prices, warranty periods or opening hours on the site, because none could be verified.

## Sources

| Source | Address |
| --- | --- |
| Facebook, main page ("M Speed") | https://www.facebook.com/mspeedph/ |
| Facebook, Angeles branch ("M Speed Angeles Branch") | https://www.facebook.com/mspeedph2/ |
| Instagram | https://www.instagram.com/mspeedph/ |

## Facts taken from MSpeed's own pages

| Fact | Where it is used | File |
| --- | --- | --- |
| Name "M Speed", descriptor "Professional Auto Detailing" | Logo lock-up, about page | `src/content/site.ts` |
| "Trusted since 2016" | Tagline, about page, homepage figures | `src/content/site.ts` |
| "Quality speaks louder than price." | About sections | `src/content/site.ts` |
| "Your car. Your investment. Our standard." | Homepage statement | `src/components/home/Manifesto.tsx` |
| Mobile number 0917 583 0942 | Header, footer, contact, branch cards | `src/content/site.ts` |
| San Fernando: Lazatin Boulevard, Dolores, City of San Fernando | Locations | `src/content/locations.ts` |
| Angeles: McArthur Highway, Pulungbulu, Angeles City | Locations | `src/content/locations.ts` |
| The six services, as listed in the project brief | Services pages | `src/content/services.ts` |
| Avery Dennison Xtreme, Ultima and Ultima Plus films | PPF page, about page | `src/content/services.ts` |
| M Speed 8.5 mil and 10 mil Polycarbonate Hybrid PPF | PPF page, about page | `src/content/services.ts` |
| "Avery Dennison approved installers" | PPF page, about sections | `src/content/services.ts` |
| Merck Durazane graphene coating | Graphene page, about page | `src/content/services.ts` |
| Dust-free coating room | Coating pages, about sections | `src/content/services.ts` |
| Twelve projects: vehicle, product and date of each | Projects page, homepage showcase | `src/content/projects.ts` |

The description of the bays on the about page (blue epoxy floor, lane markings, hexagonal LED ceiling) is what MSpeed's own photographs show.

Each project entry links to the Instagram post it came from. Vehicle and product names follow the post's caption. One exception: the graphene coating post names the coating but not the car, and the model (Toyota Land Cruiser Prado) was read from the photograph.

## Text written for the site

These parts were written for the website. They are not quotes from MSpeed.

- The headline "Protection. Perfected." and the Design Studio heading "Your car. Your vision." come from the project brief.
- The explanations of how each kind of product works (what PPF is, how a coating bonds, why ceramic tint does not block phone signals). They describe the product category in general terms and avoid durations, hardness ratings and guarantees.
- The four-step process on each service page, the "at a glance" rows that are not in the table above, and the answers under "Questions".
- Page titles and descriptions for search engines. Several say "in Pampanga" or name both cities.

## To confirm with the owner

Until these are confirmed, the site either leaves them out or says "confirm with MSpeed".

1. **Phone number for Angeles.** The site shows 0917 583 0942 for both branches. It is confirmed for MSpeed, but not specifically for the Angeles branch.
2. **Opening hours.** Not shown. Only third-party listings give hours.
3. **Email address.** Not shown. One appeared in a search snippet only.
4. **Map pins.** The "Google Maps" and "Waze" links are searches for the branch name and street, because MSpeed has not published pins. Replace them with exact links in `src/content/locations.ts`.
5. **Logo artwork.** No logo file was available. The header uses a typeset "M Speed" lock-up as a stand-in (`src/components/ui/Logo.tsx`). Replace it with the official artwork.
6. **Storefront photograph.** The brief refers to an attached storefront image as the main branding reference. No image reached the project, so the colours come from the brief and from MSpeed's published photographs.
7. **Which services each branch offers.** The site does not say that both branches offer everything.
8. **Process, aftercare and FAQ text.** See "Text written for the site". Someone at MSpeed should read each service page and correct anything that differs from how the studio works.
9. **Warranty terms, prices and durations.** Not shown. The PPF page says MSpeed will confirm warranty terms with the quotation.
10. **Design Studio options.** MSpeed's pages show clear PPF, coatings and tint. Coloured PPF, vinyl wraps, stripes and graphics, repaint colours and the tint shades offered are in the studio as visual exploration only, and the studio says so. Remove or relabel anything MSpeed does not offer.
11. **Photographs.** See below.

## Photographs

- `assets-src/photos/official/mspeed-studio-lineup.jpg` is a photograph published by MSpeed. The hero, lineup and detail pictures are crops of it (`npm run build:images`).
- The twelve project pictures are the public previews of MSpeed's Instagram posts, 640 pixels wide, with MSpeed's logo already on them. Some show number plates and members of staff.

Both were collected from MSpeed's public pages for a website made for MSpeed. Before launch, the owner should approve their use and supply the original files. Originals will look far better than the previews at large sizes, and the owner can choose pictures without plates or people.

Before and after comparisons: MSpeed has not published matched before and after pairs, so the project pages have none. An entry in `src/content/projects.ts` shows a comparison slider when it has both a `before` and an `after` picture.

Every other picture of a car on the site is a render from the Design Studio and is labelled "Design Studio render". The car in those is a concept model, not a customer's vehicle. The site uses no stock photography and no generated imagery.

## Third-party assets

| Asset | Licence | Notes |
| --- | --- | --- |
| "Car Concept" 3D model, Eric Chadwick, Darmstadt Graphics Group GmbH (Khronos glTF Sample Assets) | CC BY 4.0 | Attribution is shown in the studio and on `/credits`. Third-party logos on the model were removed. Details in `assets-src/vehicles/concept-gt/LICENSE.md`. |
| "Kloppenheim 06" lighting environment, Poly Haven | CC0 | Used for one lighting preset. |
| Archivo and Geist Mono typefaces | SIL Open Font License 1.1 | Loaded through `next/font`. |

Avery Dennison and Merck Durazane are named as products MSpeed says it uses. Their names belong to their owners, and the site does not use their logos.
