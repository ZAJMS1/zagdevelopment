"use client";

import { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { MARK_PIECES, type MarkTone } from "@/lib/mark";

const SCALE = 1 / 190;
const CENTER = { x: 369, y: 253 };
const DEPTH = 0.34;

// Sample long studio lights in reflection space. The bevels catch narrow
// highlights while the faces reflect broader bands of sky and midnight blue.
function metal(tint: string, pointer: THREE.Vector3) {
  return new THREE.ShaderMaterial({
    uniforms: { tint: { value: new THREE.Color(tint) }, pointer: { value: pointer } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vEye;
      varying vec2 vFace;
      void main() {
        vFace = position.xy;
        vec4 view = modelViewMatrix * vec4(position, 1.);
        vEye = -view.xyz;
        vNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      uniform vec3 pointer;
      varying vec2 vFace;
      varying vec3 vNormal;
      varying vec3 vEye;
      float stripe(float x, float width) {
        return exp(-abs(x) / width);
      }
      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vEye);
        vec3 r = reflect(-eye, n);
        float u = r.y + 0.65*r.x + 0.66;
        float edge = pow(1.0 - max(dot(n, eye), 0.0), 2.);
        float softbox = 0.035 + 0.85 * smoothstep(0.035, 0.28, u)
          + 0.98 * stripe(u + 0.24, 0.115)
          + 0.13 * stripe(r.x + 0.68, 0.06);
        vec3 light = tint * (0.35 + 0.65 * softbox);
        light += vec3(0.72,0.88,1.) * (stripe(u - 0.22, 0.045)
          + 1.4 * stripe(r.y - 0.72, 0.08) + stripe(r.x - 0.8, 0.04));
        light += vec3(.12,.46,1.) * (edge * 1.5 + stripe(r.y + 0.85, .065));
        // A narrow reflection follows the cursor across the seven faces.
        vec2 d = vFace - pointer.xy;
        float glint = stripe(d.x + d.y * .65, .085);
        light += vec3(.58,.85,1.) * pointer.z * exp(-dot(d,d) * .85) * (.38 + glint);
        gl_FragColor = vec4(light,1.);
        #include <colorspace_fragment>
      }
    `,
  });
}

interface MarkProps {
  progress: MotionValue<number>;
  x: MotionValue<number>;
  y: MotionValue<number>;
  proximity: MotionValue<number>;
}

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
          bevelThickness: 0.025,
          bevelSize: 0.012,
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
        return { geometry, tone: piece.tone, dir, start, spin, delay: i * 0.055 };
      }),
    [],
  );
}

function Mark({ progress, x, y, proximity }: MarkProps) {
  const pieces = usePieces();
  const group = useRef<THREE.Group>(null);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const pointer = useMemo(() => new THREE.Vector3(), []);
  const canvas = useThree(state => state.gl.domElement);
  const materials = useMemo(() => {
    const colors = getComputedStyle(canvas);
    const material = (tone: MarkTone) => metal(colors.getPropertyValue(`--mark-${tone}`).trim(), pointer);
    return {
      navy: material("navy"),
      silver: material("silver"),
      graphite: material("graphite"),
    };
  }, [canvas, pointer]);
  const born = useRef<number | null>(null);

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime;
    if (born.current === null) born.current = now;
    const t = now - born.current;
    const scroll = progress.get();
    pointer.set(
      THREE.MathUtils.damp(pointer.x, x.get() * 2.25, 12, delta),
      THREE.MathUtils.damp(pointer.y, -y.get() * 1.85, 12, delta),
      THREE.MathUtils.damp(pointer.z, proximity.get() * (1 - scroll), 7, delta),
    );

    pieces.forEach((p, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const k = easeOutQuart(THREE.MathUtils.clamp((t - p.delay) / 1.25, 0, 1));
      const inv = 1 - k;
      // Assemble from scattered, then drift apart again as the hero scrolls away.
      const spread = 0.034 + pointer.z * 0.09 + scroll * (0.9 + rand(i + 21) * 0.9);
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
      const px = x.get();
      const py = y.get();
      const idle = Math.sin(t * 0.55) * 0.08;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.31 + px * 0.29 + idle + scroll * 0.6, 3, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.15 + py * 0.2 + scroll * 0.35, 3, delta);
      group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, -0.09 - px * 0.06, 4, delta);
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

export default function MarkScene({ active, ...props }: MarkProps & { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.8]}
      camera={{ position: [0, 0, 7.4], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <Mark {...props} />
    </Canvas>
  );
}
