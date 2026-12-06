"use client";

import { useMemo, type ReactNode, type RefObject } from "react";
import { Instance, Instances } from "@react-three/drei";
import * as THREE from "three";

/** Outline of a rounded rectangle centered on the origin. */
export function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A rounded slab with beveled edges, lying in XY and extruded along Z, centered on the origin. */
function slab(w: number, h: number, depth: number, r: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 10,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  g.computeVertexNormals();
  return g;
}

/** A flat rounded rectangle facing +Z. */
function plate(w: number, h: number, r: number) {
  return new THREE.ShapeGeometry(roundedShape(w, h, r), 10);
}

type Key = { x: number; z: number; w: number; d: number };

/**
 * A laptop keyboard in rows, measured in key units: a short function row, four
 * full rows, then the space bar row with inverted-T arrow keys.
 */
function keyLayout(width: number, top: number): { keys: Key[]; depth: number } {
  const units = 14.5;
  const u = width / units;
  const gap = u * 0.14;
  const rows: { h: number; keys: number[] }[] = [
    { h: 0.55, keys: Array(14).fill(units / 14) },
    { h: 1, keys: [...Array(13).fill(1), 1.5] },
    { h: 1, keys: [1.5, ...Array(13).fill(1)] },
    { h: 1, keys: [1.8, ...Array(11).fill(1), 1.7] },
    { h: 1, keys: [2.3, ...Array(10).fill(1), 2.2] },
  ];
  const keys: Key[] = [];
  let z = top;
  for (const row of rows) {
    let x = -width / 2;
    for (const k of row.keys) {
      keys.push({ x: x + (k * u) / 2, z: z + (row.h * u) / 2, w: k * u - gap, d: row.h * u - gap });
      x += k * u;
    }
    z += row.h * u;
  }
  // Bottom row: fn, control, option, command, space, command, option, arrows.
  let x = -width / 2;
  for (const k of [1, 1, 1, 1.25, 5, 1.25, 1]) {
    keys.push({ x: x + (k * u) / 2, z: z + u / 2, w: k * u - gap, d: u - gap });
    x += k * u;
  }
  const half = u / 2;
  keys.push({ x: x + u / 2, z: z + u * 0.75, w: u - gap, d: half - gap }); // left
  keys.push({ x: x + u * 1.5, z: z + u * 0.25, w: u - gap, d: half - gap }); // up
  keys.push({ x: x + u * 1.5, z: z + u * 0.75, w: u - gap, d: half - gap }); // down
  keys.push({ x: x + u * 2.5, z: z + u * 0.75, w: u - gap, d: half - gap }); // right
  z += u;
  return { keys, depth: z - top };
}

/** Speaker grille holes in a column beside the keyboard. */
function grille(cx: number, top: number, depth: number, w: number) {
  const pitch = 0.024;
  const dots: [number, number][] = [];
  const cols = Math.floor(w / pitch);
  const rows = Math.floor(depth / pitch);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) dots.push([cx - w / 2 + (c + 0.5) * pitch, top + (r + 0.5) * pitch]);
  }
  return dots;
}

export const LAPTOP = { W: 3.1, D: 2.1, BASE_H: 0.08, LID_H: 2.02, LID_T: 0.045 };

/**
 * A thin aluminum laptop: beveled base and lid, a real key layout, speaker
 * grilles, trackpad, hinge, and a camera in the top bezel. The lid is left plain. `screen` is drawn
 * on the display; the lid rotates on `lidRef` around the hinge.
 */
export function Laptop({ lidRef, screen }: { lidRef: RefObject<THREE.Group | null>; screen: ReactNode }) {
  const { W, D, BASE_H, LID_H, LID_T } = LAPTOP;

  const geo = useMemo(() => {
    const kbWidth = W * 0.8;
    const kbTop = -D / 2 + 0.16;
    const { keys, depth } = keyLayout(kbWidth, kbTop);
    const grilleW = 0.17;
    const grilleX = kbWidth / 2 + (W / 2 - kbWidth / 2) / 2;
    return {
      base: slab(W, D, BASE_H, 0.15, 0.022),
      lid: slab(W, LID_H, LID_T, 0.15, 0.016),
      bezel: plate(W - 0.05, LID_H - 0.05, 0.13),
      well: plate(kbWidth + 0.03, depth + 0.03, 0.02),
      wellZ: kbTop + depth / 2,
      keys,
      dots: [...grille(-grilleX, kbTop, depth, grilleW), ...grille(grilleX, kbTop, depth, grilleW)],
      padRim: plate(W * 0.43 + 0.012, 0.66 + 0.012, 0.055),
      pad: plate(W * 0.43, 0.66, 0.05),
      padZ: kbTop + depth + 0.12 + 0.33,
    };
  }, [W, D, BASE_H, LID_H, LID_T]);

  const mats = useMemo(
    () => ({
      aluminum: new THREE.MeshPhysicalMaterial({ color: "#e4e8ee", metalness: 0.62, roughness: 0.34, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
            well: new THREE.MeshStandardMaterial({ color: "#3a404b", metalness: 0.3, roughness: 0.7 }),
      key: new THREE.MeshStandardMaterial({ color: "#121419", metalness: 0, roughness: 0.75 }),
      hole: new THREE.MeshBasicMaterial({ color: "#3a3f48" }),
      pad: new THREE.MeshPhysicalMaterial({ color: "#e6e9ee", metalness: 0.45, roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      padRim: new THREE.MeshStandardMaterial({ color: "#8d949e", metalness: 0.9, roughness: 0.3 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#05070b", metalness: 0.2, roughness: 0.12, clearcoat: 1 }),
      hinge: new THREE.MeshStandardMaterial({ color: "#2c3038", metalness: 0.8, roughness: 0.35 }),
      lens: new THREE.MeshPhysicalMaterial({ color: "#0c1a33", metalness: 0.5, roughness: 0.1, clearcoat: 1 }),
    }),
    [],
  );

  const top = BASE_H / 2;

  return (
    <group>
      {/* Base, lying flat */}
      <mesh geometry={geo.base} material={mats.aluminum} rotation-x={-Math.PI / 2} />

      {/* Keyboard: a dark well with the keys set into it */}
      <mesh geometry={geo.well} material={mats.well} position={[0, top + 0.0006, geo.wellZ]} rotation-x={-Math.PI / 2} />
      <Instances limit={geo.keys.length} material={mats.key}>
        <boxGeometry args={[1, 1, 1]} />
        {geo.keys.map((k, i) => (
          <Instance key={i} position={[k.x, top + 0.004, k.z]} scale={[k.w, 0.006, k.d]} />
        ))}
      </Instances>

      {/* Speaker grilles */}
      <Instances limit={geo.dots.length} material={mats.hole}>
        <circleGeometry args={[0.0055, 8]} />
        {geo.dots.map(([x, z], i) => (
          <Instance key={i} position={[x, top + 0.0007, z]} rotation-x={-Math.PI / 2} />
        ))}
      </Instances>

      {/* Trackpad with a thin chamfered rim */}
      <mesh geometry={geo.padRim} material={mats.padRim} position={[0, top + 0.0006, geo.padZ]} rotation-x={-Math.PI / 2} />
      <mesh geometry={geo.pad} material={mats.pad} position={[0, top + 0.0012, geo.padZ]} rotation-x={-Math.PI / 2} />

      {/* Hinge barrel along the back edge */}
      <mesh material={mats.hinge} position={[0, top - 0.012, -D / 2 + 0.03]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.038, 0.038, W * 0.8, 24]} />
      </mesh>

      {/* Lid, hinged at the back edge of the base */}
      <group ref={lidRef} position={[0, top + LID_T / 2, -D / 2 + 0.03]} rotation-x={Math.PI / 2}>
        <mesh geometry={geo.lid} material={mats.aluminum} position={[0, LID_H / 2, 0]} />
        {/* Glass bezel, camera, and the display */}
        <mesh geometry={geo.bezel} material={mats.glass} position={[0, LID_H / 2, LID_T / 2 + 0.0008]} />
        <mesh material={mats.lens} position={[0, LID_H - 0.06, LID_T / 2 + 0.0014]}>
          <circleGeometry args={[0.014, 20]} />
        </mesh>
        <group position={[0, LID_H / 2 + 0.03, LID_T / 2 + 0.0018]}>{screen}</group>
      </group>
    </group>
  );
}
