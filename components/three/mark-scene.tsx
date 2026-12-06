"use client";

import { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { MARK_PIECES, type MarkTone } from "@/lib/mark";
import { Studio } from "./studio";

const SCALE = 1 / 190;
const CENTER = { x: 369, y: 253 };
const DEPTH = 0.34;

/* The logo's own colors (see --color-logo-* in globals.css). Finishes stay
   low in metalness so the pieces keep their true color on paper instead of
   mirroring the dark studio around them. */
const MATERIALS: Record<MarkTone, THREE.MeshPhysicalMaterialParameters> = {
  navy: { color: "#0d3960", metalness: 0.05, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.35 },
  silver: { color: "#a5a5a5", metalness: 0.2, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.45 },
  graphite: { color: "#353533", metalness: 0.05, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.35 },
};

/** Deterministic pseudo random so server and client agree and reloads look the same. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function easeOutQuart(t: number) {
  return 1 - Math.pow(1 - t, 4);
}

interface PieceData {
  geometry: THREE.ExtrudeGeometry;
  tone: MarkTone;
  dir: THREE.Vector3;
  start: THREE.Vector3;
  spin: THREE.Euler;
  delay: number;
}

function usePieces(): PieceData[] {
  return useMemo(
    () =>
      MARK_PIECES.map((piece, i) => {
        const pts = piece.points.map(([x, y]) => new THREE.Vector2((x - CENTER.x) * SCALE, -(y - CENTER.y) * SCALE));
        const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(pts), {
          depth: DEPTH,
          bevelEnabled: true,
          bevelThickness: 0.035,
          bevelSize: 0.022,
          bevelSegments: 4,
          curveSegments: 1,
        });
        geometry.translate(0, 0, -DEPTH / 2);
        geometry.computeBoundingBox();
        const c = new THREE.Vector3();
        geometry.boundingBox!.getCenter(c);
        const dir = new THREE.Vector3(c.x, c.y, 0).normalize();
        const start = dir
          .clone()
          .multiplyScalar(3.2 + rand(i) * 1.6)
          .add(new THREE.Vector3(0, 0, (rand(i + 11) - 0.5) * 6));
        const spin = new THREE.Euler((rand(i + 3) - 0.5) * 3, (rand(i + 5) - 0.5) * 3, (rand(i + 7) - 0.5) * 2);
        return { geometry, tone: piece.tone, dir, start, spin, delay: 0.25 + i * 0.09 };
      }),
    [],
  );
}

function Mark({ progress, pointer }: { progress?: MotionValue<number>; pointer: React.RefObject<{ x: number; y: number }> }) {
  const pieces = usePieces();
  const group = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const materials = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(MATERIALS).map(([k, v]) => [k, new THREE.MeshPhysicalMaterial(v)]),
      ) as Record<MarkTone, THREE.MeshPhysicalMaterial>,
    [],
  );
  const born = useRef<number | null>(null);

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime;
    if (born.current === null) born.current = now;
    const t = now - born.current;
    const scroll = progress?.get() ?? 0;

    pieces.forEach((p, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const k = easeOutQuart(THREE.MathUtils.clamp((t - p.delay) / 1.9, 0, 1));
      const inv = 1 - k;
      // Assemble from scattered, then drift apart again as the hero scrolls away.
      const spread = scroll * (0.9 + rand(i + 21) * 0.9);
      mesh.position.set(
        p.start.x * inv + p.dir.x * spread,
        p.start.y * inv + p.dir.y * spread,
        p.start.z * inv + (rand(i + 31) - 0.5) * 2.4 * scroll,
      );
      mesh.rotation.set(
        p.spin.x * inv + (rand(i + 41) - 0.5) * scroll * 1.4,
        p.spin.y * inv + (rand(i + 43) - 0.5) * scroll * 1.4,
        p.spin.z * inv,
      );
    });

    if (group.current) {
      const px = pointer.current?.x ?? 0;
      const py = pointer.current?.y ?? 0;
      const idle = Math.sin(t * 0.55) * 0.08;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, px * 0.38 + idle + scroll * 0.6, 3, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -py * 0.22 + scroll * 0.35, 3, delta);
      group.current.position.y = Math.sin(t * 0.8) * 0.05 + scroll * 0.6;
    }
  });

  useEffect(
    () => () => {
      pieces.forEach((p) => p.geometry.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    },
    [pieces, materials],
  );

  return (
    <group ref={group}>
      {pieces.map((p, i) => (
        <mesh
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          geometry={p.geometry}
          material={materials[p.tone]}
          position={p.start}
        />
      ))}
    </group>
  );
}

export default function MarkScene({ progress, active = true }: { progress?: MotionValue<number>; active?: boolean }) {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.8]}
      camera={{ position: [0, 0, 7.4], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <Studio />
      {/* Extra fill so each piece reads close to its flat logo color. */}
      <ambientLight intensity={0.9} />
      <Mark progress={progress} pointer={pointer} />
    </Canvas>
  );
}
