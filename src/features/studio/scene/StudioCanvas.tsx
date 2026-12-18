"use client";

import { useProgress } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { getEnvironment } from "../config/environments";
import { useStudio, useVehicle } from "../store/studio-store";
import { CameraRig } from "./CameraRig";
import { Capture } from "./Capture";
import { Governor } from "./Governor";
import { Stage } from "./Stage";
import { Vehicle } from "./Vehicle";

export interface StillOptions {
  /** Camera view to hold. */
  view?: string;
  /** Car only, on a transparent canvas. */
  bare?: boolean;
}

interface StudioCanvasProps {
  /** Present when the scene is being rendered to a still rather than used live. */
  still?: StillOptions;
  reducedMotion: boolean;
  onContextLost: () => void;
}

const DPR_CAP = { high: 2, medium: 1.5, low: 1.15 } as const;

declare global {
  interface Window {
    /** Set once a still has finished rendering; read by the render script. */
    __done?: boolean;
  }
}

/** Keeps rendering until the scene has settled, then signals the render script. */
function StillSignal() {
  const ready = useStudio((state) => state.sceneReady);
  const frames = useRef(0);
  useFrame((state) => {
    if (!ready || window.__done) return;
    frames.current += 1;
    if (frames.current > 24) window.__done = true;
    else state.invalidate();
  });
  return null;
}

/** Mirrors asset download progress into the store, for the loading screen outside the canvas. */
function LoadProgress() {
  useEffect(
    () =>
      // Loaders report progress while other components are rendering, so the hand-off is deferred.
      useProgress.subscribe((state) => {
        const progress = Math.round(state.progress);
        queueMicrotask(() => {
          if (useStudio.getState().progress !== progress) useStudio.setState({ progress });
        });
      }),
    [],
  );
  return null;
}

/**
 * The WebGL scene. This module (and with it three.js) is only ever loaded on
 * /studio, after the page shell has rendered.
 */
export default function StudioCanvas({ still, reducedMotion, onContextLost }: StudioCanvasProps) {
  const vehicle = useVehicle();
  const environment = getEnvironment(useStudio((state) => state.config.environment));
  const quality = useStudio((state) => state.quality);
  const ready = useStudio((state) => state.sceneReady);
  const start = vehicle.views.find((view) => view.id === vehicle.defaultView) ?? vehicle.views[0];

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, still ? 2 : DPR_CAP[quality]]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 160, position: start.position }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onContextLost();
        });
      }}
      aria-hidden="true"
    >
      <Stage environment={environment} quality={still ? "high" : quality} bare={still?.bare} vehicleReady={ready} />
      <Suspense fallback={null}>
        <Vehicle vehicle={vehicle} interactive={!still} />
      </Suspense>
      <CameraRig vehicle={vehicle} intro={!reducedMotion && !still} locked={still ? (still.view ?? vehicle.defaultView) : undefined} />
      {still ? <StillSignal /> : <Capture />}
      {still ? null : <Governor />}
      <LoadProgress />
    </Canvas>
  );
}
