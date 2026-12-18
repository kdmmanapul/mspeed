"use client";

import { Bvh, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useStudio } from "../store/studio-store";
import type { GlassZone, VehicleDefinition } from "../types";
import { displayFontFamily } from "../lib/device";
import { DecalLibrary } from "./decalTextures";
import { PaintRig } from "./PaintRig";

interface VehicleProps {
  vehicle: VehicleDefinition;
  /** Pointer interaction (panel picking, decal dragging). Off for rendered stills. */
  interactive: boolean;
}

interface PartData {
  role?: "panel" | "accent" | "glass" | "light" | "plate";
  panel?: string;
  zone?: GlassZone;
}

/** Trim colours brought in line with the studio's palette. */
const RECOLOUR: Record<string, string> = {
  Brake: "#2f63d6",
  "Interior 3 Carmine": "#16264d",
};

/** Points every configurable mesh at the rig's materials. Safe to run more than once. */
function bindMaterials(scene: THREE.Object3D, materials: Record<string, THREE.Material>, rig: PaintRig) {
  for (const [name, color] of Object.entries(RECOLOUR)) {
    const material = materials[name] as THREE.MeshStandardMaterial | undefined;
    material?.color.set(color);
  }

  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    // Fog belongs to the room: it fades the floor into the backdrop, never the car.
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if ("fog" in material) (material as THREE.MeshStandardMaterial).fog = false;
    }
    const data = mesh.userData as PartData;
    if (data.role === "panel" && data.panel) {
      mesh.material = rig.panelMaterial(data.panel) ?? rig.accent;
    } else if (data.role === "accent") {
      mesh.material = rig.accent;
    } else if (data.role === "glass" && data.zone) {
      mesh.material = rig.glassMaterial(data.zone) ?? mesh.material;
      mesh.renderOrder = 2;
    }
  });
}

const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const plane = new THREE.Plane();
const hit = new THREE.Vector3();
const v = { anchor: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), normal: new THREE.Vector3() };

/** The configurable car: loads the model, binds its materials and handles picking. */
export function Vehicle({ vehicle, interactive }: VehicleProps) {
  const gltf = useGLTF(vehicle.modelUrl, false, true);
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const controls = useThree((state) => state.controls);
  const controlsRef = useRef(controls);
  useEffect(() => {
    controlsRef.current = controls;
  }, [controls]);

  // The flake texture ships inside the model, on the placeholder paint material.
  const flakeMap = (gltf.materials.BodyPaint as THREE.MeshStandardMaterial | undefined)?.normalMap ?? null;
  const rig = useMemo(() => new PaintRig(vehicle, flakeMap), [vehicle, flakeMap]);
  useLayoutEffect(() => {
    bindMaterials(gltf.scene, gltf.materials, rig);
  }, [gltf, rig]);
  const [artVersion, setArtVersion] = useState(0);
  const library = useMemo(() => new DecalLibrary(() => setArtVersion((version) => version + 1)), []);

  const config = useStudio((state) => state.config);
  const viewMode = useStudio((state) => state.viewMode);
  const hovered = useStudio((state) => state.hoveredPanel);
  const tab = useStudio((state) => state.tab);
  const uploads = useStudio((state) => state.uploads);
  const pickable = interactive && (tab === "ppf" || tab === "wrap");

  /* Materials follow the configuration. The first pass is applied without easing. */
  const first = useRef(true);
  useEffect(() => {
    rig.apply({ config, coverage: viewMode === "coverage", hovered: pickable ? hovered : null }, first.current);
    first.current = false;
    invalidate();
  }, [rig, config, viewMode, hovered, pickable, invalidate]);

  useEffect(() => {
    library.syncUploads(uploads);
    rig.setDecals(config.decals, library.get);
    invalidate();
  }, [rig, library, config.decals, uploads, artVersion, invalidate]);

  useEffect(() => {
    let cancelled = false;
    const family = displayFontFamily();
    document.fonts
      .load(`italic 800 64px ${family}`)
      .then(() => {
        if (!cancelled) library.setFont(family);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [library]);

  useEffect(() => {
    useStudio.getState().setSceneReady(true);
    return () => {
      useStudio.getState().setSceneReady(false);
      useStudio.getState().setHoveredPanel(null);
    };
  }, []);

  useEffect(
    () => () => {
      rig.dispose();
      library.dispose();
    },
    [rig, library],
  );

  useFrame((state, delta) => {
    if (rig.update(Math.min(delta, 0.05))) state.invalidate();
  });

  /* ---------------------------------------------------- panel picking */

  useEffect(() => {
    // The canvas element belongs to the renderer; its cursor is set directly, as with any DOM node.
    // eslint-disable-next-line react-hooks/immutability
    gl.domElement.style.cursor = pickable && hovered ? "pointer" : "";
    return () => {
      gl.domElement.style.cursor = "";
    };
  }, [gl, pickable, hovered]);

  /**
   * The panel under the pointer. Panels meet at fine seams, and a ray can slip
   * through one to the structure just behind, so a panel within a few
   * centimetres of the nearest surface still counts.
   */
  const panelOf = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const nearest = event.intersections[0]?.distance ?? event.distance;
    for (const intersection of event.intersections) {
      if (intersection.distance - nearest > 0.035) break;
      const data = intersection.object.userData as PartData;
      if (data.role === "panel" && data.panel) return data.panel;
    }
    return null;
  };

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!pickable) return;
    // The nearest surface decides: glass or trim in front of a panel blocks it.
    event.stopPropagation();
    if (event.pointerType === "touch") return;
    useStudio.getState().setHoveredPanel(panelOf(event));
  };

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    if (!pickable) return;
    event.stopPropagation();
    // A drag that happened to end over the car is an orbit, not a selection.
    if (event.delta > 6) return;
    const panel = panelOf(event);
    if (!panel) return;
    const store = useStudio.getState();
    if (store.tab === "ppf") store.togglePpfPanel(panel);
    else store.toggleWrapPanel(panel);
  };

  /* --------------------------------------------------- decal dragging */

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    const store = useStudio.getState();
    if (store.tab !== "graphics" || !store.selectedDecal) return;
    const decal = store.config.decals.find((item) => item.id === store.selectedDecal);
    const art = decal ? library.get(decal) : null;
    if (!decal || !art) return;

    const zone = vehicle.decalZones[decal.zone];
    v.anchor.fromArray(zone.anchor);
    v.right.fromArray(zone.right);
    v.up.fromArray(zone.up);
    v.normal.fromArray(zone.normal);
    hit.copy(event.point).sub(v.anchor);
    const x = hit.dot(v.right);
    const y = hit.dot(v.up);
    const reachX = decal.size * 0.6 + 0.06;
    const reachY = (decal.size / art.aspect) * 0.6 + 0.06;
    // Only a press that lands on the artwork starts a drag; anywhere else still orbits.
    if (Math.abs(x - decal.x) > reachX || Math.abs(y - decal.y) > reachY || Math.abs(hit.dot(v.normal)) > zone.depth / 2) return;

    event.stopPropagation();
    const orbit = controlsRef.current as { enabled: boolean } | null;
    if (orbit) orbit.enabled = false;
    const offsetX = x - decal.x;
    const offsetY = y - decal.y;
    const element = gl.domElement;
    plane.setFromNormalAndCoplanarPoint(v.normal, event.point);
    const dragPlane = plane.clone();
    const anchor = v.anchor.clone();
    const right = v.right.clone();
    const up = v.up.clone();
    const id = decal.id;

    const move = (dom: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.set(((dom.clientX - rect.left) / rect.width) * 2 - 1, -((dom.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      if (!raycaster.ray.intersectPlane(dragPlane, hit)) return;
      hit.sub(anchor);
      useStudio.getState().updateDecal(id, { x: hit.dot(right) - offsetX, y: hit.dot(up) - offsetY });
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      element.style.cursor = "";
      if (orbit) orbit.enabled = true;
    };
    // eslint-disable-next-line react-hooks/immutability -- same canvas element as above
    element.style.cursor = "grabbing";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return (
    <Bvh firstHitOnly enabled={interactive}>
      <primitive
        object={gltf.scene}
        onPointerMove={interactive ? onPointerMove : undefined}
        onPointerOut={interactive ? () => useStudio.getState().setHoveredPanel(null) : undefined}
        onClick={interactive ? onClick : undefined}
        onPointerDown={interactive ? onPointerDown : undefined}
      />
    </Bvh>
  );
}
