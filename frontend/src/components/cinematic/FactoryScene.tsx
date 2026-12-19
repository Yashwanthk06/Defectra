import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Grid,
  RoundedBox,
  Environment,
  Lightformer,
} from "@react-three/drei";
import * as THREE from "three";

const CYAN = "#00e5ff";
const STEEL = "#8595a8";
const DARK = "#172332";

const BELT_LENGTH = 11.6;
const BELT_SPEED = 1.4;

// ==========================================
// REALISTIC INDUSTRIAL BOTTLE
// ==========================================

function Bottle({
  defective = false,
}: {
  defective?: boolean;
}) {
  const profile = useMemo(
    () =>
      [
        [0, 0.02],
        [0.18, 0.02],
        [0.23, 0.04],
        [0.25, 0.08],
        [0.25, 0.15],
        [0.245, 0.25],
        [0.245, 0.65],
        [0.24, 0.72],
        [0.22, 0.78],
        [0.18, 0.84],
        [0.13, 0.89],
        [0.105, 0.93],
        [0.105, 1.02],
        [0.08, 1.02],
        [0.08, 0.98],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    []
  );

  return (
    <group>
      {/* Curved bottle body */}
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 48]} />

        <meshPhysicalMaterial
          color="#b6d9e5"
          metalness={0.12}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.12}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Bottom reinforcement */}
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.245, 0.22, 0.08, 48]} />

        <meshStandardMaterial
          color="#8caab8"
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      {/* Bottle label */}
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry
          args={[0.248, 0.248, 0.3, 48, 1, true]}
        />

        <meshStandardMaterial
          color="#12364b"
          roughness={0.4}
          metalness={0.15}
        />
      </mesh>

      {/* Label accent */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry
          args={[0.249, 0.249, 0.025, 48, 1, true]}
        />

        <meshStandardMaterial
          color={CYAN}
          metalness={0.3}
          roughness={0.3}
        />
      </mesh>

      {/* Detailed cap */}
      <mesh position={[0, 1.045, 0]}>
        <cylinderGeometry args={[0.125, 0.125, 0.15, 32]} />

        <meshStandardMaterial
          color="#172b40"
          metalness={0.35}
          roughness={0.3}
        />
      </mesh>

      {/* Cap grooves */}
      {Array.from({ length: 20 }, (_, i) => {
        const angle = (i / 20) * Math.PI * 2;

        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * 0.125,
              1.045,
              Math.sin(angle) * 0.125,
            ]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.012, 0.12, 0.014]} />

            <meshStandardMaterial color="#34475c" />
          </mesh>
        );
      })}

      {/* Simulated surface anomaly */}
      {defective && (
        <group position={[0.03, 0.68, 0.247]}>
          <mesh rotation={[0, 0, 0.4]}>
            <planeGeometry args={[0.025, 0.15]} />

            <meshStandardMaterial
              color="#58292d"
              roughness={0.9}
              side={THREE.DoubleSide}
            />
          </mesh>

          <mesh
            position={[0.035, -0.04, 0.001]}
            rotation={[0, 0, -0.65]}
          >
            <planeGeometry args={[0.018, 0.09]} />

            <meshStandardMaterial
              color="#58292d"
              roughness={0.9}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==========================================
// CONTINUOUS PRODUCT MOVEMENT
// ==========================================

function MovingProducts() {
  const products = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!products.current) return;

    const distance = clock.elapsedTime * BELT_SPEED;

    products.current.children.forEach((product, i) => {
      const offset = i * (BELT_LENGTH / 8);

      product.position.x =
        ((offset + distance) % BELT_LENGTH) -
        BELT_LENGTH / 2;
    });
  });

  return (
    <group ref={products}>
      {Array.from({ length: 8 }, (_, i) => (
        <group
          key={i}
          position={[-5.8 + i * 1.45, 1.34, 0]}
        >
          <Bottle defective={i === 4} />
        </group>
      ))}
    </group>
  );
}

// ==========================================
// ANIMATED CONVEYOR ROLLERS
// ==========================================

function ConveyorRollers() {
  const rollers = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    rollers.current?.children.forEach((roller) => {
      roller.rotation.z =
        (-clock.elapsedTime * BELT_SPEED) / 0.13;
    });
  });

  return (
    <group ref={rollers}>
      {Array.from({ length: 35 }, (_, i) => (
        <group
          key={i}
          position={[-5.8 + i * 0.34, 1.2, 0]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 1.8, 20]} />

            <meshStandardMaterial
              color={STEEL}
              metalness={0.9}
              roughness={0.25}
              envMapIntensity={1.4}
            />
          </mesh>

          {/* Visible roller rotation indicator */}
          <mesh position={[0, 0.13, 0]}>
            <boxGeometry args={[0.025, 0.008, 1.78]} />

            <meshStandardMaterial color="#35465b" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ==========================================
// INDUSTRIAL CONVEYOR SYSTEM
// ==========================================

function ConveyorBelt() {
  return (
    <group>
      <RoundedBox
        args={[12, 0.35, 2]}
        radius={0.05}
        position={[0, 1, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={DARK}
          metalness={0.8}
          roughness={0.3}
        />
      </RoundedBox>

      <ConveyorRollers />

      {/* Side rails */}
      {[-1, 1].map((z) => (
        <group key={z}>
          <RoundedBox
            args={[12, 0.17, 0.12]}
            radius={0.025}
            position={[0, 1.2, z]}
          >
            <meshStandardMaterial
              color={STEEL}
              metalness={0.9}
              roughness={0.25}
            />
          </RoundedBox>

          <mesh position={[0, 1.1, z * 1.07]}>
            <boxGeometry args={[12, 0.025, 0.025]} />

            <meshStandardMaterial
              color={CYAN}
              emissive={CYAN}
              emissiveIntensity={2}
            />
          </mesh>
        </group>
      ))}

      {/* Supporting legs */}
      {[-5, -2.5, 0, 2.5, 5].map((x) => (
        <group key={x}>
          {[-0.75, 0.75].map((z) => (
            <group key={z}>
              <mesh position={[x, 0.45, z]}>
                <boxGeometry args={[0.18, 0.9, 0.18]} />

                <meshStandardMaterial
                  color={STEEL}
                  metalness={0.8}
                  roughness={0.35}
                />
              </mesh>

              <mesh position={[x, 0.035, z]}>
                <boxGeometry args={[0.38, 0.07, 0.38]} />

                <meshStandardMaterial color="#334155" />
              </mesh>
            </group>
          ))}

          <mesh position={[x, 0.35, 0]}>
            <boxGeometry args={[0.12, 0.12, 1.5]} />

            <meshStandardMaterial
              color={STEEL}
              metalness={0.7}
            />
          </mesh>
        </group>
      ))}

      <MovingProducts />
    </group>
  );
}

// ==========================================
// INTELLIGENT INSPECTION STATION
// ==========================================

function InspectionScanner() {
  const scan = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (scan.current) {
      scan.current.position.y =
        1.4 +
        (Math.sin(clock.elapsedTime * 3) + 1) * 0.48;
    }
  });

  return (
    <group>
      {/* Structural supports */}
      {[-1.3, 1.3].map((z) => (
        <RoundedBox
          key={z}
          args={[0.25, 4.2, 0.25]}
          radius={0.025}
          position={[0, 2.1, z]}
          castShadow
        >
          <meshStandardMaterial
            color={STEEL}
            metalness={0.85}
            roughness={0.25}
          />
        </RoundedBox>
      ))}

      {/* Overhead crossbar */}
      <RoundedBox
        args={[0.65, 0.35, 2.9]}
        radius={0.05}
        position={[0, 4.2, 0]}
      >
        <meshStandardMaterial
          color={DARK}
          metalness={0.8}
          roughness={0.3}
        />
      </RoundedBox>

      {/* Vision camera housing */}
      <RoundedBox
        args={[0.95, 0.55, 0.85]}
        radius={0.09}
        position={[0, 3.75, 0]}
      >
        <meshStandardMaterial
          color="#26384c"
          metalness={0.75}
          roughness={0.25}
        />
      </RoundedBox>

      {/* Lens assembly */}
      <mesh position={[0, 3.39, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.2, 40]} />

        <meshStandardMaterial
          color="#101827"
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      <mesh position={[0, 3.28, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.035, 40]} />

        <meshPhysicalMaterial
          color="#00b8d9"
          metalness={0.4}
          roughness={0.08}
          clearcoat={1}
          emissive="#00b8d9"
          emissiveIntensity={0.7}
        />
      </mesh>

      {/* Lens illumination ring */}
      <mesh
        position={[0, 3.26, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.24, 0.018, 12, 48]} />

        <meshBasicMaterial color={CYAN} />
      </mesh>

      {/* Illustrative scanning beam */}
      <mesh position={[0, 2.4, 0]}>
        <coneGeometry args={[0.8, 1.8, 40, 1, true]} />

        <meshBasicMaterial
          color={CYAN}
          transparent
          opacity={0.055}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Moving scan plane */}
      <mesh
        ref={scan}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[0.9, 1.65]} />

        <meshBasicMaterial
          color={CYAN}
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <spotLight
        position={[0, 3.25, 0]}
        angle={0.35}
        penumbra={0.8}
        color={CYAN}
        intensity={25}
        distance={5}
      />
    </group>
  );
}

// ==========================================
// ANIMATED INDUSTRIAL ROBOT
// ==========================================

function RobotArm({
  position,
  phase = 0,
}: {
  position: [number, number, number];
  phase?: number;
}) {
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;

    if (shoulder.current) {
      shoulder.current.rotation.z =
        -0.45 + Math.sin(t * 0.65) * 0.25;
    }

    if (elbow.current) {
      elbow.current.rotation.z =
        -0.95 + Math.sin(t * 0.65 + 1) * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.65, 0.75, 0.24, 32]} />

        <meshStandardMaterial
          color="#263649"
          metalness={0.85}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.35, 0.45, 0.5, 32]} />

        <meshStandardMaterial
          color="#d97706"
          metalness={0.45}
          roughness={0.25}
        />
      </mesh>

      <group ref={shoulder} position={[0, 0.75, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.45, 32]} />

          <meshStandardMaterial
            color={STEEL}
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>

        <RoundedBox
          args={[0.45, 1.65, 0.42]}
          radius={0.1}
          position={[0, 0.82, 0]}
        >
          <meshStandardMaterial
            color="#f59e0b"
            metalness={0.35}
            roughness={0.25}
          />
        </RoundedBox>

        <group ref={elbow} position={[0, 1.65, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.27, 0.4, 32]} />

            <meshStandardMaterial
              color={STEEL}
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>

          <RoundedBox
            args={[0.35, 1.35, 0.35]}
            radius={0.08}
            position={[0, 0.67, 0]}
          >
            <meshStandardMaterial
              color="#e78b08"
              metalness={0.4}
              roughness={0.25}
            />
          </RoundedBox>

          <RoundedBox
            args={[0.48, 0.3, 0.45]}
            radius={0.05}
            position={[0, 1.45, 0]}
          >
            <meshStandardMaterial
              color="#172332"
              metalness={0.8}
              roughness={0.25}
            />
          </RoundedBox>

          {[-0.15, 0.15].map((x) => (
            <mesh key={x} position={[x, 1.7, 0]}>
              <boxGeometry args={[0.08, 0.35, 0.15]} />

              <meshStandardMaterial
                color={STEEL}
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}

          <mesh position={[0, 1.45, 0.23]}>
            <circleGeometry args={[0.1, 24]} />

            <meshBasicMaterial color={CYAN} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ==========================================
// FACTORY BACKGROUND
// ==========================================

function FactoryEnvironment() {
  return (
    <group>
      {/* Industrial floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[80, 80]} />

        <meshStandardMaterial
          color="#182431"
          metalness={0.25}
          roughness={0.55}
          envMapIntensity={0.6}
        />
      </mesh>

      <Grid
        position={[0, 0.015, 0]}
        args={[40, 40]}
        cellSize={1}
        cellThickness={0.35}
        cellColor="#293b4e"
        sectionSize={5}
        sectionColor="#37586c"
        sectionThickness={0.7}
        fadeDistance={30}
        infiniteGrid
      />

      {/* Factory back wall */}
      <mesh position={[0, 4, -7]}>
        <boxGeometry args={[40, 8, 0.25]} />

        <meshStandardMaterial
          color="#233141"
          roughness={0.65}
          metalness={0.35}
        />
      </mesh>

      {/* Structural columns */}
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[-20 + i * 5, 0, -6.5]}>
          <mesh position={[0, 4, 0]}>
            <boxGeometry args={[0.4, 8, 0.4]} />

            <meshStandardMaterial
              color="#526275"
              metalness={0.8}
              roughness={0.35}
            />
          </mesh>

          <mesh position={[0, 7.5, 0]}>
            <boxGeometry args={[4.5, 0.08, 0.18]} />

            <meshBasicMaterial color="#c4eaff" />
          </mesh>
        </group>
      ))}

      {/* Industrial equipment cabinets */}
      {[-7, -3.5, 3.5, 7].map((x) => (
        <group key={x} position={[x, 0, -4.5]}>
          <RoundedBox
            args={[2.2, 3, 1.8]}
            radius={0.06}
            position={[0, 1.5, 0]}
          >
            <meshStandardMaterial
              color="#35485b"
              metalness={0.65}
              roughness={0.35}
            />
          </RoundedBox>

          <mesh position={[0, 2.1, 0.92]}>
            <boxGeometry args={[1.25, 0.7, 0.05]} />

            <meshStandardMaterial color="#091624" />
          </mesh>

          <mesh position={[0, 2.1, 0.955]}>
            <planeGeometry args={[1.05, 0.48]} />

            <meshBasicMaterial color="#087f9c" />
          </mesh>

          {/* Ventilation grilles */}
          {Array.from({ length: 7 }, (_, i) => (
            <mesh
              key={i}
              position={[0, 0.5 + i * 0.13, 0.92]}
            >
              <boxGeometry args={[1.5, 0.045, 0.05]} />

              <meshStandardMaterial color="#111c28" />
            </mesh>
          ))}

          {/* Equipment status lights */}
          {["#22c55e", "#f59e0b", CYAN].map(
            (color, i) => (
              <mesh
                key={color}
                position={[-0.35 + i * 0.35, 2.7, 0.94]}
              >
                <sphereGeometry args={[0.06, 12, 12]} />

                <meshBasicMaterial color={color} />
              </mesh>
            )
          )}
        </group>
      ))}

      {/* Overhead pipes */}
      {[4.8, 5.2, 5.6].map((y) => (
        <mesh
          key={y}
          position={[0, y, -5]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.13, 0.13, 30, 20]} />

          <meshStandardMaterial
            color={STEEL}
            metalness={0.9}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

// ==========================================
// PROCEDURAL REFLECTION ENVIRONMENT
// ==========================================

function StudioLighting() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer
        intensity={3}
        color="#ffffff"
        position={[0, 7, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[12, 5, 1]}
      />

      <Lightformer
        intensity={2}
        color="#78dfff"
        position={[0, 3, 6]}
        rotation={[0, Math.PI, 0]}
        scale={[10, 3, 1]}
      />

      <Lightformer
        intensity={2}
        color="#ffffff"
        position={[-6, 3, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[5, 4, 1]}
      />

      <Lightformer
        intensity={1.5}
        color="#ffb45e"
        position={[6, 3, -2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[5, 4, 1]}
      />
    </Environment>
  );
}

// ==========================================
// COMPLETE FACTORY SCENE
// ==========================================

export default function FactoryScene() {
  return (
    <>
      <color attach="background" args={["#101c2a"]} />

      <fog attach="fog" args={["#101c2a", 18, 50]} />

      <StudioLighting />

      <ambientLight intensity={0.7} />

      <hemisphereLight
        args={["#d8edff", "#344155", 1.5]}
      />

      <directionalLight
        position={[5, 10, 6]}
        intensity={3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      <pointLight
        position={[-5, 4, 3]}
        color="#009dff"
        intensity={35}
        distance={15}
      />

      <pointLight
        position={[5, 4, -3]}
        color={CYAN}
        intensity={30}
        distance={15}
      />

      <pointLight
        position={[-4, 3, -2]}
        color="#ffb45e"
        intensity={20}
        distance={10}
      />

      <FactoryEnvironment />

      <ConveyorBelt />

      <InspectionScanner />

      <RobotArm
        position={[-3.2, 0, -2.1]}
        phase={0}
      />

      <RobotArm
        position={[3.2, 0, -2.1]}
        phase={2}
      />
    </>
  );
}