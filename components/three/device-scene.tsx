"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { Laptop, roundedShape } from "./laptop";
import { Studio } from "./studio";

/* A sample site for a placeholder business, never a client's site. The laptop
   starts on the wireframe and switches to the finished design at launch. */
const SCREENS = {
  laptopA: "/showcase/sunpeel-design.jpg",
  laptopB: "/showcase/sunpeel-desktop.jpg",
  phoneA: "/showcase/sunpeel-phone.jpg",
  phoneB: "/showcase/sunpeel-phone-menu.jpg",
};

const { clamp, lerp, damp, smootherstep } = THREE.MathUtils;
const range = (p: number, a: number, b: number) => smootherstep(clamp((p - a) / (b - a), 0, 1), 0, 1);

/** A flat rounded rectangle whose UVs span 0..1, for screens with rounded corners. */
function roundedRect(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 12);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return g;
}

function Screen({
  a,
  b,
  w,
  h,
  r,
  power,
  swap,
}: {
  a: THREE.Texture;
  b: THREE.Texture;
  w: number;
  h: number;
  r: number;
  power: React.RefObject<number>;
  swap: React.RefObject<number>;
}) {
  const geometry = useMemo(() => roundedRect(w, h, r), [w, h, r]);
  const matA = useRef<THREE.MeshBasicMaterial>(null);
  const matB = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const on = power.current ?? 1;
    const s = swap.current ?? 0;
    if (matA.current) matA.current.color.setScalar(on);
    if (matB.current) {
      matB.current.color.setScalar(on);
      matB.current.opacity = s;
    }
  });
  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial ref={matA} map={a} toneMapped={false} />
      </mesh>
      <mesh geometry={geometry} position-z={0.0008}>
        <meshBasicMaterial ref={matB} map={b} toneMapped={false} transparent opacity={0} />
      </mesh>
    </group>
  );
}

function Rig({ progress }: { progress: MotionValue<number> }) {
  const tex = useTexture(SCREENS);
  Object.values(tex).forEach((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });

  const size = useThree((st) => st.size);
  // Fit the pair to its band between the heading and the steps.
  const fit = size.width < 640 ? 0.78 : size.width < 1024 ? 0.92 : 1.02;
  const narrow = size.width < 640;
  const laptop = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const power = useRef(0);
  const swap = useRef(0);
  const smooth = useRef(0);

  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#05070b", metalness: 0.2, roughness: 0.15, clearcoat: 1 }),
    [],
  );
  const graphite = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#2a2f39", metalness: 0.9, roughness: 0.28, clearcoat: 0.8 }),
    [],
  );

  useFrame((state, delta) => {
    // Ease the scroll value so the motion feels weighted rather than locked to the wheel.
    smooth.current = damp(smooth.current, progress.get(), 11, delta);
    const p = smooth.current;
    const t = state.clock.elapsedTime;

    const open = range(p, 0.04, 0.36);
    const enter = range(p, 0.4, 0.68);
    const settle = range(p, 0.7, 1);
    power.current = range(p, 0.2, 0.36);
    swap.current = range(p, 0.76, 0.9);

    if (lid.current) lid.current.rotation.x = lerp(Math.PI / 2 - 0.002, -0.3, open);

    if (laptop.current) {
      laptop.current.rotation.y = lerp(-0.75, -0.14, range(p, 0, 0.42)) - settle * 0.1;
      laptop.current.rotation.x = lerp(0.62, 0.16, range(p, 0, 0.42));
      laptop.current.position.x = lerp(0, narrow ? -0.35 : -0.55, enter);
      laptop.current.position.y = lerp(-0.25, -0.55, open) + Math.sin(t * 0.7) * 0.025;
    }

    if (phone.current) {
      phone.current.position.set(lerp(4.6, narrow ? 1.05 : 1.95, enter), lerp(-3.2, narrow ? -0.55 : -0.25, enter) + Math.sin(t * 0.9 + 1) * 0.03, lerp(2.4, 1.05, enter));
      phone.current.rotation.set(lerp(0.5, 0.06, enter), lerp(-1.4, -0.32, enter) + settle * 0.12, lerp(0.6, 0.02, enter));
      phone.current.visible = enter > 0.001;
    }

    state.camera.position.z = lerp(7.6, 6.6, range(p, 0, 0.5)) + settle * 0.35;
    state.camera.lookAt(0, -0.1, 0);
  });

  return (
    <group scale={fit} position={[0, size.width < 640 ? 0.15 : 0.05, 0]}>
      <group ref={laptop}>
        <Laptop
          lidRef={lid}
          screen={<Screen a={tex.laptopA} b={tex.laptopB} w={2.86} h={1.7875} r={0.012} power={power} swap={swap} />}
        />
      </group>

      {/* Phone */}
      <group ref={phone} visible={false}>
        <RoundedBox args={[0.8, 1.66, 0.085]} radius={0.12} smoothness={6} material={graphite} />
        <mesh position-z={0.0431}>
          <planeGeometry args={[0.76, 1.62]} />
          <primitive object={glass} attach="material" />
        </mesh>
        <group position-z={0.0442}>
          <Screen a={tex.phoneA} b={tex.phoneB} w={0.735} h={1.59} r={0.095} power={{ current: 1 }} swap={swap} />
        </group>
        {/* camera island */}
        <mesh position={[0, 0.72, 0.0446]} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.028, 0.12, 4, 12]} />
          <meshBasicMaterial color="#000" />
        </mesh>
      </group>
    </group>
  );
}

export default function DeviceScene({ progress, active = true }: { progress: MotionValue<number>; active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.8]}
      camera={{ position: [0, 0.4, 7.6], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <Studio rim="#f0661e" />
      <Suspense fallback={null}>
        <Rig progress={progress} />
      </Suspense>
    </Canvas>
  );
}
