import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const DURATION = 6;

const cameraPath = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(12, 6, 10),
    new THREE.Vector3(8, 4.8, 7),
    new THREE.Vector3(4.5, 3.2, 5),
    new THREE.Vector3(1.8, 2.6, 3.5),
    new THREE.Vector3(-0.8, 2.5, 3.2),
    new THREE.Vector3(-3, 3.2, 5),
    new THREE.Vector3(-4, 4.2, 8),
  ],
  false,
  "centripetal"
);

const targetPath = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-2, 1.8, 0),
    new THREE.Vector3(-1.2, 1.9, 0),
    new THREE.Vector3(0, 2, 0),
    new THREE.Vector3(0, 1.9, 0),
    new THREE.Vector3(0.4, 1.9, 0),
    new THREE.Vector3(0, 2.1, 0),
    new THREE.Vector3(0, 2.3, 0),
  ],
  false,
  "centripetal"
);

export default function CameraAnimation() {
  const startTime = useRef<number | null>(null);
  const initialized = useRef(false);

  const dummy = useRef(new THREE.Object3D());
  const position = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());

  useFrame(({ camera, clock }, delta) => {
    if (startTime.current === null) {
      startTime.current = clock.elapsedTime;
    }

    const elapsed =
      clock.elapsedTime - startTime.current;

    const progress = THREE.MathUtils.clamp(
      elapsed / DURATION,
      0,
      1
    );

    const eased =
      (1 - Math.cos(Math.PI * progress)) / 2;

    cameraPath.getPointAt(eased, position.current);
    targetPath.getPoint(eased, target.current);

    dummy.current.position.copy(position.current);
    dummy.current.lookAt(target.current);

    // Object3D looks along +Z, while cameras look along -Z.
    dummy.current.rotateY(Math.PI);

    const damping = 1 - Math.exp(-8 * delta);

    if (!initialized.current) {
      camera.position.copy(position.current);
      camera.quaternion.copy(dummy.current.quaternion);
      initialized.current = true;
    } else {
      camera.position.lerp(position.current, damping);

      camera.quaternion.slerp(
        dummy.current.quaternion,
        damping
      );
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const desiredFov =
        45 - Math.sin(progress * Math.PI) * 10;

      camera.fov = THREE.MathUtils.lerp(
        camera.fov,
        desiredFov,
        damping
      );

      camera.updateProjectionMatrix();
    }
  });

  return null;
}