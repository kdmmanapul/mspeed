"use client";

import { useMemo } from "react";
import * as THREE from "three";

interface HexGridOptions {
  /** Corner radius of one cell, in metres. */
  radius: number;
  /** Width of the light tube. */
  tube: number;
  cols: number;
  rows: number;
}

/** Builds a honeycomb of light tubes lying flat in the XZ plane, centred on the origin. */
function buildHexGrid({ radius, tube, cols, rows }: HexGridOptions): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const seen = new Set<string>();
  const stepX = radius * 1.5;
  const stepZ = radius * Math.sqrt(3);
  const offsetX = ((cols - 1) * stepX) / 2;
  const offsetZ = ((rows - 1) * stepZ) / 2;
  const half = tube / 2;

  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const cx = col * stepX - offsetX;
      const cz = row * stepZ + (col % 2 ? stepZ / 2 : 0) - offsetZ;
      for (let i = 0; i < 6; i++) {
        const a0 = (Math.PI / 3) * i;
        const a1 = (Math.PI / 3) * (i + 1);
        const ax = cx + radius * Math.cos(a0);
        const az = cz + radius * Math.sin(a0);
        const bx = cx + radius * Math.cos(a1);
        const bz = cz + radius * Math.sin(a1);
        // Neighbouring cells share edges: emit each one once.
        const key = `${Math.round((ax + bx) * 500)}:${Math.round((az + bz) * 500)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const length = Math.hypot(bx - ax, bz - az);
        const dx = (bx - ax) / length;
        const dz = (bz - az) / length;
        const px = -dz * half;
        const pz = dx * half;
        // Extended by half a tube at each end so the corners close cleanly.
        const sx = ax - dx * half;
        const sz = az - dz * half;
        const ex = bx + dx * half;
        const ez = bz + dz * half;
        const base = positions.length / 3;
        positions.push(sx + px, 0, sz + pz, sx - px, 0, sz - pz, ex - px, 0, ez - pz, ex + px, 0, ez + pz);
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

interface HexCeilingProps {
  height?: number;
  intensity?: number;
  color?: string;
  radius?: number;
  tube?: number;
  cols?: number;
  rows?: number;
}

/**
 * The hexagonal LED ceiling of a detailing bay. Rendered once into the
 * environment map (where it becomes the reflections on the paint) and once
 * into the visible scene.
 */
export function HexCeiling({ height = 3.3, intensity = 1, color = "#eef3ff", radius = 0.66, tube = 0.055, cols = 7, rows = 9 }: HexCeilingProps) {
  const geometry = useMemo(() => buildHexGrid({ radius, tube, cols, rows }), [radius, tube, cols, rows]);
  const tone = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity]);
  return (
    <mesh geometry={geometry} position={[0, height, 0.2]} frustumCulled={false}>
      <meshBasicMaterial color={tone} toneMapped={false} side={THREE.DoubleSide} fog={false} />
    </mesh>
  );
}
