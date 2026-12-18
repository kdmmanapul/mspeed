# Concept GT: source model and licence

**Source file:** `CarConcept.glb`

**Title:** Car Concept
**Author:** Eric Chadwick, Darmstadt Graphics Group GmbH (2024)
**Published in:** Khronos Group glTF Sample Assets
**Source:** https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept
**Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/

The copyright statement embedded in the file reads:

> © 2015, Khronos Group, Khronos logo. © 2017, Khronos Group, 3D Commerce logo.
> Asset is CC BY 4.0 International, created by Eric Chadwick of Darmstadt
> Graphics Group GmbH, 2024

## What the licence requires

CC BY 4.0 allows commercial use and modification provided the author is
credited, the licence is linked, and changes are indicated. This site does that
in two places: the `/credits` page and the "Scene" tab of the Design Studio.
Keep both if the model stays.

The Khronos and 3D Commerce logos are **not** covered by CC BY. They appear in
the source file on the number plate and tyre sidewalls and are removed by
`scripts/build-vehicle.mjs` before the model is published.

## Changes made (scripts/build-vehicle.mjs)

- Front and rear body shells divided into individually selectable panels.
- Every mesh tagged with a role (panel, accent, glass, light, plate).
- Khronos and 3D Commerce logo textures removed; plate replaced with a neutral one.
- Body, accent and glass materials replaced at runtime by the studio's own.
- Geometry welded, pruned and Meshopt-compressed; textures converted to WebP.

Output: `public/models/concept-gt.glb`.

## Why a concept car

The model is brand-neutral. It does not reproduce a production vehicle, so it
carries no manufacturer's design or trademark. To add a real model, obtain a
GLB with a licence that permits commercial web use, then follow
"Adding a vehicle" in the README.
