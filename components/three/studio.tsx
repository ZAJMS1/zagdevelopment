"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * A studio lighting rig built from light panels, so metal surfaces have
 * something to reflect. Generated on the GPU: no HDR file is downloaded.
 */
export function Studio({ rim = "#70bcff" }: { rim?: string }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-6, -2, -4]} intensity={0.5} color={rim} />
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 4, -0.3, 0]}>
          <Lightformer form="rect" intensity={3.2} position={[0, 5, -6]} scale={[12, 2.2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={2} position={[-6, 1, 2]} scale={[2.2, 9, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.4} position={[6, -1, 2]} scale={[2, 7, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="ring" color={rim} intensity={5} position={[3, 3, -8]} scale={5} />
          <Lightformer form="circle" intensity={1.2} position={[0, -6, 3]} scale={6} rotation-x={-Math.PI / 2} />
        </group>
      </Environment>
    </>
  );
}
