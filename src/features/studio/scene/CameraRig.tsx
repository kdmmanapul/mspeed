"use client";

import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { useStudio } from "../store/studio-store";
import type { VehicleDefinition } from "../types";

interface CameraRigProps {
  vehicle: VehicleDefinition;
  /** Glide in from a wider angle once the car is ready. */
  intro: boolean;
  /** Fixed view for rendered stills; disables interaction. */
  locked?: string;
}

const BOUNDS = new THREE.Box3(new THREE.Vector3(-1.4, 0.25, -2.2), new THREE.Vector3(1.4, 1.15, 2.4));
const GLIDE = 0.34;

/**
 * Orbit, zoom and preset views. Preset positions are authored for a landscape
 * frame; on narrower canvases the camera backs away so the whole car still fits.
 */
export function CameraRig({ vehicle, intro, locked }: CameraRigProps) {
  const controls = useRef<CameraControlsImpl>(null);
  const size = useThree((state) => state.size);
  const camera = useStudio((state) => state.camera);
  const nudge = useStudio((state) => state.nudge);
  const ready = useStudio((state) => state.sceneReady);

  const fit = Math.round(Math.max(1, 1.5 / (size.width / Math.max(1, size.height))) * 20) / 20;

  const go = useCallback(
    (viewId: string, animate: boolean) => {
      const view = vehicle.views.find((item) => item.id === viewId) ?? vehicle.views[0];
      const [tx, ty, tz] = view.target;
      const [px, py, pz] = view.position;
      return controls.current?.setLookAt(tx + (px - tx) * fit, ty + (py - ty) * fit, tz + (pz - tz) * fit, tx, ty, tz, animate);
    },
    [vehicle, fit],
  );

  /* Place the camera whenever the frame's proportions change. */
  useEffect(() => {
    const current = controls.current;
    if (!current) return;
    current.setBoundary(BOUNDS);
    go(locked ?? useStudio.getState().camera.view, false);
  }, [go, locked]);

  /* Preset views. */
  const seen = useRef(camera.nonce);
  useEffect(() => {
    if (camera.nonce === seen.current) return;
    seen.current = camera.nonce;
    go(camera.view, true);
  }, [camera, go]);

  /* Button-driven nudges. */
  const nudged = useRef(nudge.nonce);
  useEffect(() => {
    const current = controls.current;
    if (!current || nudge.nonce === nudged.current) return;
    nudged.current = nudge.nonce;
    if (nudge.action === "left") current.rotate(-Math.PI / 8, 0, true);
    else if (nudge.action === "right") current.rotate(Math.PI / 8, 0, true);
    else if (nudge.action === "in") current.dolly(1.1, true);
    else current.dolly(-1.1, true);
  }, [nudge]);

  /* Opening move: start wide and a little off-axis, then settle. */
  const played = useRef(false);
  useEffect(() => {
    const current = controls.current;
    if (!current || !ready || !intro || played.current || locked) return;
    played.current = true;
    go(useStudio.getState().camera.view, false);
    current.rotate(-0.55, 0.1, false);
    current.dolly(-1.6, false);
    current.smoothTime = 1.05;
    const settle = () => {
      current.smoothTime = GLIDE;
      current.removeEventListener("rest", settle);
    };
    current.addEventListener("rest", settle);
    go(useStudio.getState().camera.view, true);
    return () => current.removeEventListener("rest", settle);
  }, [ready, intro, locked, go]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      enabled={!locked}
      minDistance={2.4}
      maxDistance={11.5 * fit}
      minPolarAngle={0.1}
      maxPolarAngle={Math.PI / 2 - 0.035}
      smoothTime={GLIDE}
      draggingSmoothTime={0.14}
      dollySpeed={0.6}
      truckSpeed={1.2}
    />
  );
}
