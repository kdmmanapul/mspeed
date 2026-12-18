# MSpeed website

The website for MSpeed, a professional auto detailing and paint protection studio in Pampanga, Philippines. It has two parts:

- **The site**: home, services, projects, about, locations, contact and credits.
- **The Design Studio** at `/studio`: a 3D configurator for paint, paint protection film (PPF), wraps, graphics and window tint. A visitor can send a design to MSpeed as a quotation request.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Three.js with React Three Fiber and Drei, GSAP with ScrollTrigger, Lenis and Zustand.

## Run it

You need Node.js 20.9 or later (developed on Node 26) and npm. No Docker, database or other service is involved.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a production run:

```bash
npm run build
npm run start
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm run build:vehicle` | Rebuilds `public/models/concept-gt.glb` from the source model |
| `npm run build:images` | Rebuilds the photo crops in `src/assets/images` from `assets-src/photos`, then runs `build:sizes` |
| `npm run build:stills` | Renders the 3D still images used around the site (needs a running site and Chrome), then runs `build:sizes` |
| `npm run build:sizes` | Writes every picture in every width to `public/img` (see "Pictures and server memory") |
| `npm run build:og` | Renders the social sharing card (needs Chrome and access to Google Fonts) |

The `build:*` scripts produce files that are already checked in. Run one only after changing its inputs, and commit what it writes.

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you need. The site runs without either variable.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site, for example `https://www.example.com`. Used for canonical links, the sitemap, `robots.txt`, structured data and social cards. It is read at build time, so set it before `npm run build`. Without it, those links point at `http://localhost:3000`. |
| `QUOTE_WEBHOOK_URL` | Optional. Where quotation requests are delivered. See "Quotation requests" below. |

## Where things are

```
src/
  app/
    (site)/            Pages that share the header and footer
    studio/            The Design Studio page
    api/quote/         Optional delivery of quotation requests
    sitemap.ts, robots.ts, manifest.ts, icon.svg, opengraph-image.jpg
  content/             All business content: edit text and facts here
  components/
    home/              Homepage sections
    layout/            Header, footer, smooth scrolling, page shell
    motion/            Scroll reveals, split text, parallax
    quote/             The quotation form
    ui/                Buttons, picture frame, comparison slider, filmstrip
  features/studio/     The configurator (see below)
  lib/                 Message building, structured data, GSAP setup
  proxy.ts             Returns a real 404 for unknown service and location addresses
assets-src/            Source photographs and the source 3D model, with its licence
public/                The optimised model, the lighting environment and the prepared pictures (img/)
scripts/               Asset pipelines; scripts/dev holds test and inspection aids
docs/                  CONTENT-SOURCES.md
```

### Editing content

Everything a visitor reads comes from `src/content`:

- `site.ts`: name, taglines, phone number, social links.
- `services.ts`: the six services, their text, steps and questions.
- `locations.ts`: the two branches.
- `projects.ts`: the project log. Each entry links to the post it came from.
- `media.ts`: every picture, its alt text and its credit.

Service and location pages are generated from these files, so adding an entry adds a page, a sitemap entry and its structured data.

Before changing a fact, read [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md). It records where each fact came from and what the owner still has to confirm.

## The Design Studio

Code lives in `src/features/studio`:

- `vehicles/`: one file per vehicle, plus the registry.
- `config/`: paint colours, films, tints, graphics and lighting presets.
- `store/`: the Zustand store holding the design. It is saved in the browser and can be encoded into a share link.
- `scene/`: the Three.js scene (vehicle, materials, camera, lighting, capture).
- `ui/`: the control panel, dialogs, loading and fallback screens.
- `lib/`: layer resolution, the text summary of a design, device checks.

Paint, wrap, film and graphics are separate layers. Each panel's look is resolved from the configuration every time, as base paint, then wrap, then film (`lib/surface.ts`), so removing a layer never changes the ones beneath it. Graphics are projected onto the body independently. Clear film keeps the paint colour. Coverage mode tints protected panels for display only.

The 3D scene is loaded only on `/studio`. The homepage shows still images rendered from the same scene. If WebGL is not available, the studio switches to a specification mode where the controls and the quotation request still work.

### Adding a vehicle

1. Put the source model and its licence in `assets-src/vehicles/<id>/`.
2. Build an optimised GLB into `public/models/`. Each mesh needs a role in its `extras`, as `scripts/build-vehicle.mjs` writes them: `panel` (with a panel id), `accent`, `glass` (with a zone), `light` or `plate`. The studio reads roles, never mesh names.
3. Describe the vehicle in `src/features/studio/vehicles/<id>.ts`: panels, coverage presets, camera views and decal zones. `concept-gt.ts` is the template. Vehicle space is +Z nose, +X the vehicle's left, +Y up, in metres.
4. Register it in `src/features/studio/vehicles/index.ts`.

Nothing else in the studio is specific to one vehicle.

## Pictures and server memory

The server never resizes a picture. The Next.js image optimiser does that work at the first request for each size, and on this site it took the server from about 110 MB to 439 MB with eight visitors. A 512 MB host, such as a small Render instance, runs out of memory and restarts.

So every picture is prepared beforehand:

- `npm run build:sizes` reads `src/assets/images` and writes each picture as WebP in every width a browser may ask for, to `public/img`. It also writes `src/lib/image-manifest.json`.
- `src/lib/image-loader.ts` points `next/image` at those files. `next.config.ts` switches the optimiser off by naming that loader.

After adding or changing a picture, run `npm run build:sizes` and commit the files. A picture that has not been prepared still shows, at its original size. Do not remove the loader from `next.config.ts`.

With the prepared files the server stays between 180 and 225 MB under the same eight visitors, measured on a Windows PC with `scripts/dev/memory-check.mjs`. Linux figures will differ somewhat.

## Quotation requests

The form builds a plain-text message from the visitor's details and, if they came from the studio, their design.

- **Without `QUOTE_WEBHOOK_URL`** (the default): the visitor reviews the message and sends it themselves on Facebook Messenger to the branch they chose. Copy, SMS and call are offered as alternatives. The website sends nothing.
- **With `QUOTE_WEBHOOK_URL`**: the form posts to `/api/quote`, which forwards this JSON to the URL:

  ```json
  {
    "text": "The full message",
    "content": "The same message",
    "source": "mspeed-website",
    "details": { "name": "", "phone": "", "vehicle": "", "services": [], "branch": "", "notes": "", "design": { "lines": [], "url": "" } }
  }
  ```

  `text` and `content` hold the same message because chat and automation tools expect one or the other. If delivery fails, the form falls back to the Messenger step. Nothing is stored on the server.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

`scripts/dev/site-check.mjs` is an end-to-end smoke test for a running production build. It needs Chrome installed.

```bash
npm run start -- -p 3200
node scripts/dev/site-check.mjs http://localhost:3200
```

It covers every route, 404s, the sitemap, navigation, the studio (share link, download, saved designs), the quotation form, the menu button on phones, reduced motion, no JavaScript and no WebGL. It also fails if the server resizes a picture.

`scripts/dev/memory-check.mjs` starts the production server itself, sends eight visitors through the main pages at once and reports the server's memory:

```bash
node scripts/dev/memory-check.mjs
```

## Deployment

The site is a standard Next.js application and runs on any host that supports Node.js. Set `NEXT_PUBLIC_SITE_URL` in the build environment. Set `QUOTE_WEBHOOK_URL` in the runtime environment if you use it.

## Credits and licences

The site shows two kinds of picture and labels each one: MSpeed's own published photographs, and renders from the Design Studio. It uses no stock or generated imagery.

Third-party assets are listed on the `/credits` page. The 3D vehicle is the Khronos "Car Concept" model by Eric Chadwick, Darmstadt Graphics Group GmbH, under CC BY 4.0. That licence requires the attribution to stay visible; see `assets-src/vehicles/concept-gt/LICENSE.md`.
