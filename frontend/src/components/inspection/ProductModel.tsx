import { useMemo, useRef } from "react";

import { Canvas, useFrame } from "@react-three/fiber";

import {
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";

import { useReducedMotion } from "motion/react";

import * as THREE from "three";

import type { ProductType } from "@/types/inspection";

interface ModelProps {
  product: ProductType;
  selected: boolean;
  reducedMotion: boolean;
}

/* =========================
   BOTTLE MODEL
========================= */

function Bottle() {
  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.38, 0),
      new THREE.Vector2(0.44, 0.08),
      new THREE.Vector2(0.44, 1.15),
      new THREE.Vector2(0.40, 1.30),
      new THREE.Vector2(0.24, 1.48),
      new THREE.Vector2(0.19, 1.55),
      new THREE.Vector2(0.19, 1.76),
    ];

    return new THREE.LatheGeometry(points, 64);
  }, []);

  return (
    <group position={[0, -0.95, 0]}>

      {/* Bottle body */}
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color="#8de5f5"
          metalness={0.1}
          roughness={0.18}
          transparent
          opacity={0.65}
          clearcoat={1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Bottle cap */}
      <mesh position={[0, 1.82, 0]}>
        <cylinderGeometry
          args={[0.23, 0.23, 0.22, 48]}
        />
        <meshStandardMaterial
          color="#0284c7"
          metalness={0.3}
          roughness={0.3}
        />
      </mesh>

      {/* Cap ridges */}
      {Array.from({ length: 24 }, (_, index) => {
        const angle = (index / 24) * Math.PI * 2;

        return (
          <mesh
            key={index}
            position={[
              Math.cos(angle) * 0.23,
              1.82,
              Math.sin(angle) * 0.23,
            ]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.025, 0.17, 0.018]} />

            <meshStandardMaterial color="#0369a1" />
          </mesh>
        );
      })}

      {/* Bottle reinforcement rings */}
      {[0.2, 0.35, 1.05].map((height) => (
        <mesh
          key={height}
          position={[0, height, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.44, 0.012, 8, 48]} />

          <meshStandardMaterial
            color="#b9f4ff"
            transparent
            opacity={0.5}
          />
        </mesh>
      ))}

    </group>
  );
}

/* =========================
   METAL NUT MODEL
========================= */

function MetalNut() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();

    const radius = 0.83;

    for (let index = 0; index < 6; index++) {
      const angle = (index / 6) * Math.PI * 2;

      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      if (index === 0) {
        shape.moveTo(x, y);
      } else {
        shape.lineTo(x, y);
      }
    }

    shape.closePath();

    // Central hole
    const hole = new THREE.Path();

    hole.absarc(
      0,
      0,
      0.39,
      0,
      Math.PI * 2,
      true
    );

    shape.holes.push(hole);

    const result = new THREE.ExtrudeGeometry(shape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.055,
      bevelSegments: 3,
      steps: 1,
      curveSegments: 48,
    });

    result.center();

    return result;
  }, []);

  return (
    <group rotation={[-0.65, 0.15, 0]}>

      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#aeb9c8"
          metalness={0.8}
          roughness={0.27}
        />
      </mesh>

      {/* Illustrative inner grooves */}
      {[-0.16, -0.05, 0.06, 0.17].map((height) => (
        <mesh
          key={height}
          position={[0, 0, height]}
        >
          <torusGeometry
            args={[0.39, 0.018, 8, 48]}
          />

          <meshStandardMaterial
            color="#657384"
            metalness={0.85}
            roughness={0.3}
          />
        </mesh>
      ))}

    </group>
  );
}

/* =========================
   CERAMIC TILE MODEL
========================= */

function CeramicTile() {
  return (
    <group rotation={[-0.7, 0.15, 0]}>

      {/* Ceramic base */}
      <RoundedBox
        args={[1.65, 1.65, 0.16]}
        radius={0.035}
        smoothness={4}
      >
        <meshStandardMaterial
          color="#aaa79e"
          roughness={0.75}
        />
      </RoundedBox>

      {/* Polished ceramic surface */}
      <RoundedBox
        args={[1.61, 1.61, 0.045]}
        position={[0, 0, 0.095]}
        radius={0.018}
        smoothness={4}
      >
        <meshPhysicalMaterial
          color="#e0ded5"
          roughness={0.25}
          metalness={0.05}
          clearcoat={0.8}
          clearcoatRoughness={0.2}
        />
      </RoundedBox>

      {/* Decorative surface pattern */}
      {Array.from({ length: 7 }, (_, index) => (
        <mesh
          key={index}
          position={[
            -0.65 + index * 0.21,
            0,
            0.12,
          ]}
          rotation={[0, 0, 0.1]}
        >
          <planeGeometry args={[0.012, 1.3]} />

          <meshStandardMaterial
            color="#9ca3af"
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
      ))}

    </group>
  );
}

/* =========================
   ANIMATED PRODUCT SCENE
========================= */

function ProductScene({
  product,
  selected,
  reducedMotion,
}: ModelProps) {
  const modelRef = useRef<THREE.Group>(null);

  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const time = state.clock.elapsedTime;

    if (modelRef.current) {
      modelRef.current.rotation.y +=
        delta * (selected ? 0.65 : 0.3);

      modelRef.current.position.y =
        Math.sin(time * 1.5) * 0.07;

      const targetScale = selected ? 1.08 : 1;

      const scale = THREE.MathUtils.damp(
        modelRef.current.scale.x,
        targetScale,
        5,
        delta
      );

      modelRef.current.scale.setScalar(scale);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.5;
    }
  });

  return (
    <>

      <ambientLight intensity={1.4} />

      <directionalLight
        position={[3, 5, 4]}
        intensity={3}
        color="#e0f2fe"
      />

      <directionalLight
        position={[-4, 2, -3]}
        intensity={2}
        color="#22d3ee"
      />

      <pointLight
        position={[0, -1, 3]}
        intensity={2}
        color="#2563eb"
      />

      {/* Product */}
      <group ref={modelRef}>

        {product === "bottle" && <Bottle />}

        {product === "metal_nut" && <MetalNut />}

        {product === "tile" && <CeramicTile />}

      </group>

      {/* Platform ring */}
      <mesh
        position={[0, -1.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[1.05, 0.012, 8, 64]} />

        <meshBasicMaterial
          color={selected ? "#22d3ee" : "#334155"}
          transparent
          opacity={selected ? 0.9 : 0.5}
        />
      </mesh>

      {/* Rotating outer selection ring */}
      <mesh
        ref={ringRef}
        position={[0, -1.17, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <torusGeometry
          args={[1.22, 0.018, 8, 64, Math.PI * 1.4]}
        />

        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={selected ? 0.8 : 0.15}
        />
      </mesh>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.5}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.8}
      />

    </>
  );
}

/* =========================
   EXPORTED COMPONENT
========================= */

interface Props {
  product: ProductType;
  selected?: boolean;
}

export default function ProductModel({
  product,
  selected = false,
}: Props) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative h-[220px] w-full">

      <Canvas
        dpr={[1, 1.25]}
        camera={{
          position: [3, 2, 4.5],
          fov: 35,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        }}
        fallback={
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            3D preview unavailable
          </div>
        }
      >

        <ProductScene
          product={product}
          selected={selected}
          reducedMotion={Boolean(reducedMotion)}
        />

      </Canvas>

      <span className="pointer-events-none absolute bottom-2 left-0 right-0 text-center font-mono text-[9px] tracking-widest text-slate-500">
        DRAG TO ROTATE
      </span>

    </div>
  );
}