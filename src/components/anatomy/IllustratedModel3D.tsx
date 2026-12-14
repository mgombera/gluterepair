"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HOTSPOTS, MODEL_URL } from "./illustrated";
import type { Hotspot } from "./illustrated";
import type { PartId, Stage } from "./parts";

// The illustrated 3D models (12/13/2026): Higgsfield image-to-3D (Meshy 7)
// made from Dr. Gombera's approved torn and repaired drawings. Each model is
// one textured mesh, so the parts are marked with numbered buttons over the
// canvas: a point on the drawing (u, v) is projected straight back onto the
// model's front, and each frame the button follows that point on screen. A
// button hides while its point is turned away from the viewer.

const SIZE = 10; // the model's height in scene units after fitting

type Spot = Hotspot & { at: THREE.Vector3; normal: THREE.Vector3 };

function Model({ stage, spots }: { stage: Stage; spots: React.RefObject<Spot[]> }) {
  const { scene } = useGLTF(MODEL_URL[stage]);
  const model = useMemo(() => scene.clone(true), [scene]);

  const { scale, offset } = useMemo(() => {
    model.position.set(0, 0, 0);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = SIZE / size.y;
    const ray = new THREE.Raycaster();
    spots.current = HOTSPOTS[stage].map((h) => {
      const x = box.min.x + h.u * size.x;
      const y = box.max.y - h.v * size.y;
      ray.set(new THREE.Vector3(x, y, box.max.z + size.z), new THREE.Vector3(0, 0, -1));
      const hit = ray.intersectObject(model, true)[0];
      const p = hit ? hit.point.clone() : new THREE.Vector3(x, y, box.max.z);
      const n = hit?.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 0, 1);
      return { ...h, at: p.sub(center).multiplyScalar(scale), normal: n };
    });
    return { scale, offset: center.clone().negate() };
  }, [model, stage, spots]);

  return (
    <group scale={scale}>
      <primitive object={model} position={offset} />
    </group>
  );
}

/** Puts the camera back in front of the model whenever the stage changes. */
function FrontView({ stage }: { stage: Stage }) {
  const { camera, controls } = useThree();
  useEffect(() => {
    camera.position.set(0, 0, 16);
    camera.lookAt(0, 0, 0);
    const c = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    c?.target.set(0, 0, 0);
    c?.update();
  }, [stage, camera, controls]);
  return null;
}

/** Moves each marker button to its point on screen, every frame. */
function Follow({ spots, buttons }: { spots: React.RefObject<Spot[]>; buttons: React.RefObject<(HTMLButtonElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    spots.current.forEach((s, i) => {
      const el = buttons.current[i];
      if (!el) return;
      toCam.copy(camera.position).sub(s.at);
      v.copy(s.at).project(camera);
      const facing = s.normal.dot(toCam) > 0;
      el.style.display = facing && v.z < 1 ? "flex" : "none";
      el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}

export default function IllustratedModel3D({ stage, selected, onSelect }: { stage: Stage; selected: PartId | null; onSelect: (id: PartId) => void }) {
  const spots = useRef<Spot[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="relative h-full w-full">
      <Canvas camera={{ position: [0, 0, 16], fov: 38, near: 0.1, far: 200 }} dpr={[1, 2]} gl={{ antialias: true }} aria-hidden="true">
        <color attach="background" args={["#1d2440"]} />
        <hemisphereLight args={["#ffffff", "#3a4366", 1.1]} />
        <directionalLight position={[4, 6, 10]} intensity={1.4} />
        <directionalLight position={[-6, -2, -8]} intensity={0.4} />
        <Suspense fallback={null}>
          <Model key={stage} stage={stage} spots={spots} />
        </Suspense>
        <Follow spots={spots} buttons={buttons} />
        <FrontView stage={stage} />
        <OrbitControls makeDefault enablePan={false} minDistance={8} maxDistance={30} />
      </Canvas>
      {HOTSPOTS[stage].map((h, i) => (
        <button
          key={`${stage}-${h.part}`}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          type="button"
          onClick={() => onSelect(h.part)}
          aria-pressed={selected === h.part}
          aria-label={`${i + 1}: ${h.label}`}
          style={{ display: "none" }}
          className="group absolute top-0 left-0 h-12 w-12 items-center justify-center rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white"
        >
          {/* A small, see-through dot so the anatomy shows; the whole 48 px circle is the tap area. */}
          <span
            aria-hidden="true"
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 text-[13px] leading-none font-bold transition-colors ${
              selected === h.part
                ? "border-white bg-[#8fd8c8] text-[#0b1020]"
                : "border-white/90 bg-[#0b1020]/35 text-white group-hover:bg-[#0b1020]/60"
            }`}
          >
            {i + 1}
          </span>
        </button>
      ))}
    </div>
  );
}

useGLTF.preload(MODEL_URL.before);
useGLTF.preload(MODEL_URL.after);
