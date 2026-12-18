"use client";

import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { EnvironmentDefinition } from "../config/environments";
import type { Quality } from "../store/studio-store";
import { HexCeiling } from "./HexCeiling";

interface StageProps {
  environment: EnvironmentDefinition;
  quality: Quality;
  /** Render the car alone on a transparent canvas (used for cut-out stills). */
  bare?: boolean;
  /** The car is in the scene, so its ground shadow can be baked. */
  vehicleReady: boolean;
}

const envResolution = (quality: Quality) => (quality === "high" ? 1024 : quality === "medium" ? 512 : 256);

/** Solid surround for a light rig: what the paint reflects where there is no lamp. */
function Surround({ color }: { color: string }) {
  return (
    <mesh scale={60}>
      <sphereGeometry args={[1, 32, 16]} />
      <meshBasicMaterial color={color} side={THREE.BackSide} toneMapped={false} />
    </mesh>
  );
}

/** Coloured bounce from the floor, so the lower body picks up the room. */
function FloorBounce({ color, intensity }: { color: string; intensity: number }) {
  const tone = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.02} scale={60}>
      <planeGeometry />
      <meshBasicMaterial color={tone} toneMapped={false} />
    </mesh>
  );
}

function Floor({ color, quality, reflective, roughness = 0.5 }: { color: string; quality: Quality; reflective: boolean; roughness?: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.012}>
      <circleGeometry args={[40, 72]} />
      {reflective && quality === "high" ? (
        <MeshReflectorMaterial
          color={color}
          resolution={1024}
          blur={[420, 140]}
          mixBlur={1}
          mixStrength={0.9}
          mirror={0.45}
          roughness={roughness}
          metalness={0}
          depthScale={0.6}
          minDepthThreshold={0.6}
          maxDepthThreshold={1.4}
        />
      ) : (
        <meshStandardMaterial color={color} roughness={reflective ? 0.3 : 0.85} metalness={reflective ? 0.15 : 0} />
      )}
    </mesh>
  );
}

/* ------------------------------------------------------------------ rigs */

function BayRig() {
  return (
    <>
      <Surround color="#0b1222" />
      <FloorBounce color="#12307a" intensity={0.5} />
      <HexCeiling intensity={9} tube={0.1} />
      {/* A lightbox above the tubes: the broad, soft highlight across the hood and roof. */}
      <Lightformer form="rect" intensity={0.55} color="#dbe6ff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[13, 18, 1]} />
      {/* Wall strips: the long horizontal highlights down each flank. */}
      <Lightformer form="rect" intensity={3.2} color="#eef3ff" position={[7.5, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[16, 0.5, 1]} />
      <Lightformer form="rect" intensity={3.2} color="#eef3ff" position={[-7.5, 1.5, 0]} rotation-y={Math.PI / 2} scale={[16, 0.5, 1]} />
      {/* Pale walls, so the sides of the car are never reflecting pure darkness. */}
      <Lightformer form="rect" intensity={0.34} color="#c9d6f2" position={[8, 2.2, 0]} rotation-y={-Math.PI / 2} scale={[20, 4.4, 1]} />
      <Lightformer form="rect" intensity={0.34} color="#c9d6f2" position={[-8, 2.2, 0]} rotation-y={Math.PI / 2} scale={[20, 4.4, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#eef3ff" position={[0, 1.7, 9.5]} rotation-y={Math.PI} scale={[10, 0.55, 1]} />
      <Lightformer form="rect" intensity={0.3} color="#c9d6f2" position={[0, 2.2, 10]} rotation-y={Math.PI} scale={[16, 4.4, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#e4ecff" position={[0, 1.7, -9.5]} scale={[10, 0.55, 1]} />
    </>
  );
}

function SoftboxRig() {
  return (
    <>
      <Surround color="#030405" />
      <FloorBounce color="#1a1d24" intensity={0.5} />
      <Lightformer form="rect" intensity={3.4} color="#ffffff" position={[0, 4.6, 0.2]} rotation-x={Math.PI / 2} scale={[6.5, 10.5, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#dfe8ff" position={[8, 1.1, 0]} rotation-y={-Math.PI / 2} scale={[12, 1.2, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#dfe8ff" position={[-8, 1.1, 0]} rotation-y={Math.PI / 2} scale={[12, 1.2, 1]} />
      <Lightformer form="rect" intensity={0.5} color="#ffffff" position={[0, 1.4, 10]} rotation-y={Math.PI} scale={[8, 1.6, 1]} />
    </>
  );
}

function ShowroomRig() {
  return (
    <>
      <Surround color="#7f8a9b" />
      <FloorBounce color="#dfe5ee" intensity={0.8} />
      <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[12, 16, 1]} />
      <Lightformer form="rect" intensity={4} color="#ffffff" position={[2.4, 4.2, 0]} rotation-x={Math.PI / 2} scale={[0.5, 14, 1]} />
      <Lightformer form="rect" intensity={4} color="#ffffff" position={[-2.4, 4.2, 0]} rotation-x={Math.PI / 2} scale={[0.5, 14, 1]} />
      <Lightformer form="rect" intensity={1.3} color="#ffffff" position={[9, 2.4, 0]} rotation-y={-Math.PI / 2} scale={[18, 2.2, 1]} />
      <Lightformer form="rect" intensity={1.3} color="#ffffff" position={[-9, 2.4, 0]} rotation-y={Math.PI / 2} scale={[18, 2.2, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#ffffff" position={[0, 2.4, 11]} rotation-y={Math.PI} scale={[18, 2.2, 1]} />
    </>
  );
}

/** Soft disc that grounds the car where the backdrop is a photograph. */
function GroundDisc({ color }: { color: string }) {
  const alpha = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(128, 128, 30, 128, 128, 128);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.55, "rgba(255,255,255,0.85)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => alpha.dispose(), [alpha]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.012}>
      <circleGeometry args={[11, 64]} />
      <meshStandardMaterial color={color} roughness={0.92} metalness={0} alphaMap={alpha} transparent depthWrite={false} />
    </mesh>
  );
}

/* ----------------------------------------------------------------- stage */

/** Lighting, reflections, floor and backdrop for the selected environment. */
export function Stage({ environment, quality, bare = false, vehicleReady }: StageProps) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const resolution = envResolution(quality);
  const id = environment.id;

  useEffect(() => {
    // The three.js renderer is an imperative object: exposure is one of its settings, not React state.
    // eslint-disable-next-line react-hooks/immutability
    gl.toneMappingExposure = environment.exposure;
    invalidate();
  }, [gl, environment.exposure, invalidate]);

  return (
    <>
      {!bare && id !== "open-air" ? <color attach="background" args={[environment.background]} /> : null}
      {!bare && id !== "open-air" ? <fog attach="fog" args={[environment.background, 6.5, 24]} /> : null}

      {id === "bay" ? (
        <Environment key="bay" resolution={resolution} frames={1}>
          <BayRig />
        </Environment>
      ) : null}
      {id === "softbox" ? (
        <Environment key="softbox" resolution={Math.min(resolution, 512)} frames={1}>
          <SoftboxRig />
        </Environment>
      ) : null}
      {id === "showroom" ? (
        <Environment key="showroom" resolution={Math.min(resolution, 512)} frames={1}>
          <ShowroomRig />
        </Environment>
      ) : null}
      {id === "open-air" ? (
        <Environment key="open-air" files="/hdri/kloppenheim_06_1k.hdr" background={!bare} backgroundBlurriness={0.6} backgroundIntensity={0.9} />
      ) : null}

      {bare ? null : (
        <>
          {id === "bay" ? (
            <>
              <Floor color={environment.floor} quality={quality} reflective roughness={0.55} />
              <HexCeiling intensity={1.5} />
            </>
          ) : null}
          {id === "softbox" ? <Floor color={environment.floor} quality={quality} reflective roughness={0.7} /> : null}
          {id === "showroom" ? <Floor color={environment.floor} quality={quality} reflective={false} /> : null}
          {id === "open-air" ? <GroundDisc color={environment.floor} /> : null}
        </>
      )}

      {/* Kept just below y = 0: the shadow is blurred on a plane at the origin, which must be in front of its upward-looking camera. */}
      {vehicleReady ? (
      <ContactShadows
        key={`${id}-${quality}`}
        position={[0, -0.004, 0]}
        scale={9}
        far={1.5}
        blur={quality === "low" ? 2.6 : 2.1}
        opacity={environment.chrome === "light" ? 0.62 : 0.8}
        resolution={quality === "low" ? 256 : 512}
        frames={1}
        color="#02040a"
      />
      ) : null}
    </>
  );
}
